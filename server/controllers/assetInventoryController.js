import {
  Asset,
  User,
  Employee,
  Department,
  Location,
  Vendor,
  Software,
  Maintenance,
} from '../models/Asset.js';
import { isDBConnected } from '../config/db.js';
import { recordAuditLog, calculateDiff, sanitizeData } from '../utils/auditService.js';
import { normalizeRole } from '../middleware/auth.js';
import { generateNextDepartmentAssetTag } from '../utils/assetTag.js';

// ==========================================
// ASSETINVENTORYCONTROLLER
// ==========================================

export const isNAOrDummy = (val) => {
  if (!val || typeof val !== 'string') return true;
  const s = val.trim().toLowerCase();
  if (!s) return true;
  if (['-', '--', '---', 'nil', 'null', 'none', 'unknown', 'not applicable', 'not available', 'assembled'].includes(s)) return true;
  const clean = s.replace(/[^a-z0-9]/g, '');
  if (['na', 'none', 'nil', 'null', 'notapplicable', 'notavailable', 'unknown', 'assembled'].includes(clean)) return true;
  return false;
};

export const sanitizeAssetCategoryFields = (assetData) => {
  const type = (assetData.deviceType || assetData.category || '').toLowerCase();
  const isPower = type.includes('ups') || type.includes('inverter') || type.includes('power') || type.includes('battery') || type.includes('pdu') || type.includes('stabilizer') || type.includes('servo') || type.includes('biometric');
  const isNetwork = type.includes('switch') || type.includes('router') || type.includes('firewall') || type.includes('access point') || type.includes('network');
  const isPrinter = type.includes('printer') || type.includes('scanner') || type.includes('copier') || type.includes('mfp');
  const isDisplay = type.includes('monitor') || type.includes('display') || type.includes('screen') || type.includes('projector');
  const isCctv = type.includes('cctv') || type.includes('camera') || type.includes('nvr') || type.includes('dvr') || type.includes('surveillance');

  if (isPower) {
    assetData.ramSize = '';
    assetData.osVersion = '';
    assetData.windowsType = '';
    assetData.windowsKey = '';
    assetData.officeSoftware = '';
    assetData.officeKey = '';
    assetData.mailSoftware = '';
    assetData.loginUserName = '';
    assetData.loginPassword = '';
    assetData.antivirus = '';
    if (assetData.accessories) {
      assetData.accessories = assetData.accessories
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !/laptop bag|bag|mouse|k\/b|keyboard|headphone|headset/i.test(s))
        .join(', ');
    }
  } else if (isNetwork) {
    assetData.ramSize = '';
    assetData.windowsType = '';
    assetData.windowsKey = '';
    assetData.officeSoftware = '';
    assetData.officeKey = '';
    assetData.mailSoftware = '';
    if (assetData.accessories) {
      assetData.accessories = assetData.accessories
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !/laptop bag|bag|mouse|headphone/i.test(s))
        .join(', ');
    }
  } else if (isPrinter) {
    assetData.ramSize = '';
    assetData.osVersion = '';
    assetData.windowsType = '';
    assetData.windowsKey = '';
    assetData.officeSoftware = '';
    assetData.officeKey = '';
    if (assetData.accessories) {
      assetData.accessories = assetData.accessories
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !/laptop bag|bag|mouse|headphone/i.test(s))
        .join(', ');
    }
  } else if (isDisplay) {
    assetData.ramSize = '';
    assetData.osVersion = '';
    assetData.windowsType = '';
    assetData.windowsKey = '';
    assetData.officeSoftware = '';
    assetData.officeKey = '';
    if (assetData.accessories) {
      assetData.accessories = assetData.accessories
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !/laptop bag|bag|mouse|headphone/i.test(s))
        .join(', ');
    }
  } else if (isCctv) {
    assetData.ramSize = '';
    assetData.windowsType = '';
    assetData.windowsKey = '';
    assetData.officeSoftware = '';
    assetData.officeKey = '';
    assetData.mailSoftware = '';
    assetData.loginUserName = '';
    assetData.loginPassword = '';
    assetData.antivirus = '';
    if (assetData.accessories) {
      assetData.accessories = assetData.accessories
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !/laptop bag|bag|mouse|k\/b|keyboard|headphone|headset/i.test(s))
        .join(', ');
    }
  }

  return assetData;
};

// @desc    Get all assets (with multi-field search and filters)
// @route   GET /api/assets
export const getAssets = async (req, res) => {
  try {
    // Auto-heal any legacy assets that have literal dummy serials like N/A or N\A
    try {
      const dummyAssets = await Asset.find({
        $or: [
          { sr: { $in: ['N/A', 'N\\A', 'NA', 'na', 'n/a', 'n\\a', 'None', 'NONE', 'null', 'nil', '-', ''] } },
          { sr: { $regex: /^n[/\\._-]?a$/i } }
        ]
      });
      for (const d of dummyAssets) {
        const fixedSr = d.assetNo ? `SR-${d.assetNo}` : `SR-AST-${d._id.toString().slice(-6)}`;
        await Asset.findByIdAndUpdate(d._id, { $set: { sr: fixedSr } });
      }
    } catch {}
    if (!isDBConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please verify PostgreSQL connection.',
        data: [],
      });
    }

    const { search, status, plant, category, deviceType, department, vendor } = req.query;
    let query = {};

    // RBAC: If caller is regular 'User', restrict data view to their own assigned assets
    if (req.user && normalizeRole(req.user.role) === 'User') {
      const userConditions = [];
      if (req.user.email) {
        userConditions.push({ mailId: { $regex: new RegExp(`^${req.user.email}$`, 'i') } });
      }
      if (req.user.name) {
        userConditions.push({ userName: { $regex: new RegExp(`^${req.user.name}$`, 'i') } });
      }
      if (req.user.employeeId) {
        userConditions.push({ empCode: req.user.employeeId });
      }
      if (userConditions.length > 0) {
        query.$and = [{ $or: userConditions }];
      } else {
        query.userName = req.user.name || 'Unassigned';
      }
    }

    if (search) {
      query.$or = [
        { assetNo: { $regex: search, $options: 'i' } },
        { sr: { $regex: search, $options: 'i' } },
        { make: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { empCode: { $regex: search, $options: 'i' } },
        { mailId: { $regex: search, $options: 'i' } },
        { hostName: { $regex: search, $options: 'i' } },
        { ipAddress: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { plant: { $regex: search, $options: 'i' } },
      ];
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (plant && plant !== 'All') {
      query.plant = plant;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (deviceType && deviceType !== 'All') {
      query.deviceType = deviceType;
    }

    if (department && department !== 'All') {
      query.department = department;
    }

    if (vendor && vendor !== 'All') {
      query.vendorName = vendor;
    }

    const page = parseInt(req.query.page, 10);
    const limit = parseInt(req.query.limit, 10);
    const isPaginated = !isNaN(page) && !isNaN(limit) && page > 0 && limit > 0;

    const total = await Asset.countDocuments(query);
    let assetQuery = Asset.find(query).sort({ sn: 1, createdAt: -1 });

    if (isPaginated) {
      assetQuery = assetQuery.skip((page - 1) * limit).limit(limit);
    }

    const rawAssets = await assetQuery;
    const assets = rawAssets.map((doc) => {
      const obj = doc.toObject();
      return sanitizeAssetCategoryFields(obj);
    });

    res.status(200).json({
      success: true,
      count: assets.length,
      data: assets,
      pagination: isPaginated
        ? {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            hasMore: page * limit < total,
          }
        : {
            total,
            page: 1,
            limit: total,
            totalPages: 1,
            hasMore: false,
          },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single asset by ID
// @route   GET /api/assets/:id
export const getAssetById = async (req, res) => {
  try {
    const rawAsset = await Asset.findById(req.params.id);
    if (!rawAsset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }
    const asset = sanitizeAssetCategoryFields(rawAsset.toObject());

    // RBAC: If caller is regular 'User', verify ownership
    if (req.user && normalizeRole(req.user.role) === 'User') {
      const isOwner =
        (asset.mailId && asset.mailId.toLowerCase() === req.user.email?.toLowerCase()) ||
        (asset.userName && asset.userName.toLowerCase() === req.user.name?.toLowerCase()) ||
        (req.user.employeeId && asset.empCode === req.user.employeeId);
      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You only have permission to view your own assigned assets.',
        });
      }
    }

    res.status(200).json({ success: true, data: asset });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new asset
// @route   POST /api/assets
export const createAsset = async (req, res) => {
  try {
    const assetData = sanitizeAssetCategoryFields({ ...req.body });
    if (!assetData.sn) {
      const highest = await Asset.findOne().sort({ sn: -1 });
      assetData.sn = (highest?.sn || 0) + 1;
    }

    if (!assetData.assetNo || isNAOrDummy(assetData.assetNo)) {
      const existingAssets = await Asset.find({}, { assetNo: 1, department: 1 }).lean();
      assetData.assetNo = generateNextDepartmentAssetTag({
        deviceType: assetData.deviceType,
        category: assetData.category,
        department: assetData.department,
        existingAssets,
      });
    }

    // Auto-generate unique fallback serial number if S/N was entered as N/A, N\A, or empty
    if (isNAOrDummy(assetData.sr)) {
      const cleanPlant = (assetData.plant || 'Vitromed').toUpperCase().replace(/[^A-Z0-9]/g, '');
      assetData.sr = assetData.assetNo
        ? `SR-${cleanPlant}-${assetData.assetNo}`
        : `SR-${cleanPlant}-${Date.now().toString().slice(-6)}`;
    }

    // Treat dummy N/A custodian names as Unassigned so asset is Available in stock
    if (isNAOrDummy(assetData.userName)) {
      assetData.userName = 'Unassigned';
      if (!req.body.status) assetData.status = 'Available';
    }
    if (isNAOrDummy(assetData.empCode)) {
      assetData.empCode = '';
    }

    const actor = req.user?.name || req.body.actorName || 'IT Admin';

    if (!assetData.history || assetData.history.length === 0) {
      assetData.history = [
        {
          action: 'Created',
          date: new Date(),
          user: actor,
          details: `Initial asset inward created in ${assetData.plant || 'Vitromed'}`,
        },
      ];
    }

    const asset = await Asset.create(assetData);

    try {
      await recordAuditLog({
        req,
        action: 'CREATE',
        module: 'Assets',
        recordId: asset._id,
        recordIdentifier: asset.assetNo || asset.sr,
        newValues: sanitizeData(asset),
        details: `Created ${asset.make} ${asset.model} (S/N: ${asset.sr})`,
      });
    } catch {}

    res.status(201).json({ success: true, data: asset, message: 'Asset created successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update asset
// @route   PUT /api/assets/:id
export const updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    const oldState = asset.toObject();
    const payload = sanitizeAssetCategoryFields({ ...req.body });
    const updated = await Asset.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    const diff = calculateDiff(oldState, updated.toObject());

    try {
      await recordAuditLog({
        req,
        action: 'UPDATE',
        module: 'Assets',
        recordId: updated._id,
        recordIdentifier: updated.assetNo || updated.sr,
        oldValues: diff.oldValues,
        newValues: diff.newValues,
        details: `Updated details for ${updated.make} ${updated.model} (${updated.assetNo || updated.sr})`,
      });
    } catch {}

    res.status(200).json({ success: true, data: updated, message: 'Asset updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete asset
// @route   DELETE /api/assets/:id
export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    try {
      await recordAuditLog({
        req,
        action: 'DELETE',
        module: 'Assets',
        recordId: asset._id,
        recordIdentifier: asset.assetNo || asset.sr,
        oldValues: sanitizeData(asset),
        details: `Deleted asset record ${asset.make} ${asset.model} (S/N: ${asset.sr})`,
      });
    } catch {}

    res.status(200).json({ success: true, message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign asset to user/custodian
// @route   POST /api/assets/:id/assign
export const assignAsset = async (req, res) => {
  try {
    const { userName, empCode, mailId, department, plant, assignedDate, expectedReturnDate, remarks, actorName } = req.body;
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const oldState = {
      status: asset.status,
      userName: asset.userName,
      empCode: asset.empCode,
      mailId: asset.mailId,
      department: asset.department,
    };

    const actor = req.user?.name || actorName || 'IT Admin';

    asset.status = 'Assigned';
    asset.userName = userName || asset.userName;
    asset.empCode = empCode || asset.empCode;
    asset.mailId = mailId || asset.mailId;
    asset.department = department || asset.department;
    asset.plant = plant || asset.plant;
    asset.assignedDate = assignedDate ? new Date(assignedDate) : new Date();
    asset.expectedReturnDate = expectedReturnDate ? new Date(expectedReturnDate) : null;
    if (remarks) asset.remarks = remarks;

    asset.history.unshift({
      action: 'Assigned',
      date: new Date(),
      user: actor,
      details: `Assigned to ${asset.userName} (${asset.empCode || 'N/A'}) in ${asset.department}`,
    });

    await asset.save();

    await recordAuditLog({
      req,
      action: 'ALLOCATE',
      module: 'Assets',
      recordId: asset._id,
      recordIdentifier: asset.assetNo || asset.sr,
      oldValues: oldState,
      newValues: {
        status: asset.status,
        userName: asset.userName,
        empCode: asset.empCode,
        mailId: asset.mailId,
        department: asset.department,
      },
      details: `Issued ${asset.assetNo || asset.sr} to ${asset.userName} (${asset.department})`,
    });

    res.status(200).json({ success: true, data: asset, message: `Asset assigned to ${asset.userName}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Return asset to available stock
// @route   POST /api/assets/:id/return
export const returnAsset = async (req, res) => {
  try {
    const { returnDate, returnCondition, remarks, actorName } = req.body;
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const prevUser = asset.userName;
    const actor = req.user?.name || actorName || 'IT Admin';

    asset.status = 'Available';
    asset.userName = 'Unassigned';
    asset.empCode = '';
    asset.mailId = '';
    asset.workingCondition = returnCondition || asset.workingCondition || 'Good';
    asset.assignedDate = null;
    asset.expectedReturnDate = null;
    if (remarks) asset.remarks = remarks;

    asset.history.unshift({
      action: 'Returned',
      date: returnDate ? new Date(returnDate) : new Date(),
      user: actor,
      details: `Returned from ${prevUser} to Available inventory stock. Condition: ${asset.workingCondition}`,
    });

    await asset.save();

    await recordAuditLog({
      req,
      action: 'RETURN',
      module: 'Assets',
      recordId: asset._id,
      recordIdentifier: asset.assetNo || asset.sr,
      oldValues: { status: 'Assigned', userName: prevUser },
      newValues: { status: 'Available', userName: 'Unassigned', workingCondition: asset.workingCondition },
      details: `Returned by ${prevUser} to central stock. Condition: ${asset.workingCondition}`,
    });

    res.status(200).json({ success: true, data: asset, message: 'Asset returned to available inventory' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Transfer asset to new custodian / department
// @route   POST /api/assets/:id/transfer
export const transferAsset = async (req, res) => {
  try {
    const { newUserName, newEmpCode, newMailId, newDepartment, newPlant, remarks, actorName } = req.body;
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const oldUser = asset.userName;
    const oldDept = asset.department;
    const actor = req.user?.name || actorName || 'IT Admin';

    asset.userName = newUserName;
    asset.empCode = newEmpCode || '';
    asset.mailId = newMailId || '';
    asset.department = newDepartment || asset.department;
    asset.plant = newPlant || asset.plant;
    asset.status = 'Assigned';
    asset.assignedDate = new Date();
    if (remarks) asset.remarks = remarks;

    asset.history.unshift({
      action: 'Transferred',
      date: new Date(),
      user: actor,
      details: `Transferred from ${oldUser} (${oldDept}) to ${newUserName} (${asset.department})`,
    });

    await asset.save();

    await recordAuditLog({
      req,
      action: 'TRANSFER',
      module: 'Assets',
      recordId: asset._id,
      recordIdentifier: asset.assetNo || asset.sr,
      oldValues: { userName: oldUser, department: oldDept },
      newValues: { userName: newUserName, department: asset.department },
      details: `Transferred from ${oldUser} to ${newUserName}`,
    });

    res.status(200).json({ success: true, data: asset, message: `Asset transferred to ${newUserName}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Return asset from maintenance (legacy route)
// @route   POST /api/assets/:id/maintenance-return
export const returnFromMaintenance = async (req, res) => {
  try {
    const {
      maintenanceEndDate,
      lastMaintenanceCost,
      lastMaintenanceResolution,
      serviceVendor,
      actorName,
      isOutsideRepair,
      poNumber,
      poAttachment,
    } = req.body;
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const outside = Boolean(isOutsideRepair);
    const cleanPoNumber = (poNumber || '').trim();
    const cleanPoAttachment = poAttachment && poAttachment.fileUrl ? poAttachment : null;

    if (outside) {
      if (!cleanPoNumber) {
        return res.status(400).json({
          success: false,
          message: 'PO Number is required for outside repairs. Please specify the PO number.',
        });
      }
      if (!cleanPoAttachment) {
        return res.status(400).json({
          success: false,
          message: 'Purchase Order (PO) document attachment is required for outside repairs.',
        });
      }
    }

    const actor = req.user?.name || actorName || 'IT Admin';
    const oldStatus = asset.status;
    asset.status = asset.userName && asset.userName !== 'Unassigned' ? 'Assigned' : 'Available';
    asset.maintenanceEndDate = maintenanceEndDate ? new Date(maintenanceEndDate) : new Date();
    if (lastMaintenanceCost !== undefined) asset.lastMaintenanceCost = Number(lastMaintenanceCost) || 0;
    if (lastMaintenanceResolution) asset.lastMaintenanceResolution = lastMaintenanceResolution;
    if (serviceVendor) asset.serviceVendor = serviceVendor;

    if (outside) {
      asset.lastMaintenanceIsOutside = true;
      asset.lastMaintenancePoNumber = cleanPoNumber;
      asset.lastMaintenancePoAttachment = {
        fileName: cleanPoAttachment.fileName,
        fileUrl: cleanPoAttachment.fileUrl,
      };
    } else {
      asset.lastMaintenanceIsOutside = false;
    }

    const outsideNote = outside
      ? ` [Outside Repair | Vendor: ${serviceVendor || 'OEM'} | PO: ${cleanPoNumber}]`
      : ' [Internal IT Repair]';

    asset.history.unshift({
      action: 'Maintenance Returned',
      date: new Date(),
      user: actor,
      details: `Returned from maintenance (${serviceVendor || 'Internal IT'}). Resolution: ${lastMaintenanceResolution || 'Repairs completed'}${outsideNote}`,
    });

    await asset.save();

    // Also update any active maintenance ticket for this asset
    try {
      const activeTicket = await Maintenance.findOne({
        assetId: asset._id,
        status: { $nin: ['Returned', 'Cancelled', 'Resolved', 'Closed'] },
      });
      if (activeTicket) {
        activeTicket.status = 'Returned';
        activeTicket.finalDisposition = asset.status === 'Assigned' ? 'Return to Employee' : 'Return to Stock';
        activeTicket.completedDate = new Date();
        activeTicket.returnedDate = new Date();
        activeTicket.isOutsideRepair = outside;
        if (outside) {
          activeTicket.poNumber = cleanPoNumber;
          activeTicket.poAttachment = cleanPoAttachment;
          if (cleanPoAttachment && !activeTicket.attachments.some((a) => a.fileUrl === cleanPoAttachment.fileUrl)) {
            activeTicket.attachments.push({
              fileName: cleanPoAttachment.fileName,
              fileUrl: cleanPoAttachment.fileUrl,
              fileType: 'Purchase Order',
              uploadedAt: new Date(),
            });
          }
        }
        if (serviceVendor) activeTicket.vendor = serviceVendor;
        if (lastMaintenanceCost !== undefined) activeTicket.repairCost = Number(lastMaintenanceCost) || 0;
        if (lastMaintenanceResolution) activeTicket.serviceNotes = lastMaintenanceResolution;
        activeTicket.history.unshift({
          date: new Date(),
          action: 'Maintenance Finalized',
          performedBy: actor,
          details: `Asset returned from maintenance${outsideNote}`,
        });
        await activeTicket.save();
      }
    } catch (ticketErr) {
      console.warn('Failed to auto-update maintenance ticket upon asset return:', ticketErr.message);
    }

    await recordAuditLog({
      req,
      action: 'MAINTENANCE_RETURN',
      module: 'Assets',
      recordId: asset._id,
      recordIdentifier: asset.assetNo || asset.sr,
      oldValues: { status: oldStatus },
      newValues: { status: asset.status, lastMaintenanceCost: asset.lastMaintenanceCost, serviceVendor: asset.serviceVendor, lastMaintenancePoNumber: asset.lastMaintenancePoNumber },
      details: `Returned from maintenance (${serviceVendor || 'OEM'}). Resolution: ${lastMaintenanceResolution || 'Repairs completed'}${outsideNote}`,
    });

    res.status(200).json({ success: true, data: asset, message: 'Asset returned from maintenance successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Retire / Decommission asset
// @route   POST /api/assets/:id/retire
export const retireAsset = async (req, res) => {
  try {
    const { retireReason, actorName } = req.body;
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const actor = req.user?.name || actorName || 'IT Admin';
    const oldStatus = asset.status;
    asset.status = 'Retired';
    asset.userName = 'Unassigned';
    asset.empCode = '';
    asset.mailId = '';
    asset.remarks = `Retired on ${new Date().toLocaleDateString('en-GB')}: ${retireReason || 'End of Lifecycle'}`;

    asset.history.unshift({
      action: 'Retired',
      date: new Date(),
      user: actor,
      details: `Asset decommissioned/retired: ${retireReason || 'End of useful life'}`,
    });

    await asset.save();

    await recordAuditLog({
      req,
      action: 'RETIRE',
      module: 'Assets',
      recordId: asset._id,
      recordIdentifier: asset.assetNo || asset.sr,
      oldValues: { status: oldStatus },
      newValues: { status: 'Retired', remarks: asset.remarks },
      details: `Asset decommissioned/retired: ${retireReason || 'End of useful life'}`,
    });

    res.status(200).json({ success: true, data: asset, message: 'Asset retired successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get asset stats summary
// @route   GET /api/assets/stats/summary
export const getAssetStats = async (req, res) => {
  try {
    const totalAssets = await Asset.countDocuments();
    const assignedAssets = await Asset.countDocuments({ status: 'Assigned' });
    const availableAssets = await Asset.countDocuments({ status: 'Available' });
    const maintenanceAssets = await Asset.countDocuments({ status: 'Under Maintenance' });
    const retiredAssets = await Asset.countDocuments({ status: 'Retired' });
    const totalEmployees = await Employee.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalAssets,
        assignedAssets,
        availableAssets,
        maintenanceAssets,
        retiredAssets,
        totalEmployees,
        dbConnected: isDBConnected(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk Import Assets
// @route   POST /api/assets/bulk-import
/**
 * Normalizes raw Excel/CSV spreadsheet rows into valid Mongoose Asset documents.
 * Handles exact column names, template header typos ('Assest No.'), variations,
 * and preserves user's exact Asset Numbers and Serial Numbers instead of falling back to preseeded tags.
 */
export const normalizeExcelAssetRecord = (rawItem, fallbackSn = 1) => {
  if (!rawItem || typeof rawItem !== 'object') return null;

  // Flexible lookup helper across raw keys (handles exact match, trimmed, case-insensitive, punctuation stripped)
  const getVal = (...possibleKeys) => {
    for (const key of possibleKeys) {
      if (rawItem[key] !== undefined && rawItem[key] !== null) {
        const strVal = String(rawItem[key]).trim();
        if (strVal !== '') return strVal;
      }
    }
    // Deep fallback: case-insensitive & stripped punctuation match
    const rawKeys = Object.keys(rawItem);
    for (const targetKey of possibleKeys) {
      const normalizedTarget = targetKey.toLowerCase().replace(/[^a-z0-9]/g, '');
      const matchedKey = rawKeys.find(
        (rk) => rk.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedTarget
      );
      if (matchedKey && rawItem[matchedKey] !== undefined && rawItem[matchedKey] !== null) {
        const strVal = String(rawItem[matchedKey]).trim();
        if (strVal !== '') return strVal;
      }
    }
    return '';
  };

  // 1. Asset Number / Tag (Preserve user's exact asset number!)
  const assetNo = getVal(
    'assetNo',
    'Asset No.',
    'Assest No.',
    'Asset No',
    'Asset Tag',
    'Asset Number',
    'AssetId',
    'Asset ID',
    'Tag',
    'Barcode'
  );

  // 2. Serial Number
  const sr = getVal(
    'sr',
    'Serial Number',
    'Serial No.',
    'Serial No',
    'Sr No',
    'Sr. No.',
    'serialNumber',
    'Serial',
    'Service Tag'
  );

  // 3. Make / Brand & Model
  const make = getVal('make', 'System Brand', 'Brand', 'Make', 'Manufacturer', 'SystemBrand') || 'Standard';
  const model = getVal('model', 'Model No.', 'Model No', 'Model', 'Model Number', 'ModelNo') || 'Standard';

  // 4. Sequence Number
  const rawSn = getVal('sn', 'S/N', 'SN', 'Sl No', 'S.No', 'No', 'Seq');
  const parsedSn = Number(rawSn);
  const sn = !isNaN(parsedSn) && parsedSn > 0 ? parsedSn : fallbackSn;

  // 5. Custodian & User Details
  let userName = getVal(
    'userName',
    'User Name',
    'Custodian',
    'Employee Name',
    'Staff Name',
    'Assigned To',
    'Full Name'
  );
  if (!userName || ['vitromed', 'jppl'].includes(userName.trim().toLowerCase())) {
    const altCustodian = getVal('User Name_0', 'Custodian', 'Employee Name', 'Staff Name', 'Full Name');
    if (altCustodian && !['vitromed', 'jppl', 'unassigned', 'n/a', 'none'].includes(altCustodian.trim().toLowerCase())) {
      userName = altCustodian;
    }
  }
  if (!userName) {
    const rawUser = getVal('User');
    if (
      rawUser &&
      !['vitromed', 'jppl', 'biotech', 'sitapura', 'active', 'inactive', 'user left', 'status'].includes(
        rawUser.trim().toLowerCase()
      )
    ) {
      userName = rawUser;
    }
  }

  const DUMMY_USER_VALUES = [
    'n/a', 'na', 'none', '-', '--', 'null', 'nil',
    'unassigned', 'stock', 'spare', 'available',
    'available in stock', 'in stock', 'pool', 'it stock',
    'it spare', 'scrap', 'retired', 'pending', 'vitromed', 'jppl'
  ];
  if (!userName || DUMMY_USER_VALUES.includes(userName.trim().toLowerCase())) {
    userName = 'Unassigned';
  }

  let empCode = getVal('empCode', 'Emp. Code', 'Emp Code', 'Employee Code', 'Emp ID', 'Staff ID');
  if (['n/a', 'na', 'none', '-', 'null'].includes((empCode || '').trim().toLowerCase())) {
    empCode = '';
  }
  const normalizeOptionalField = (val) => {
    const s = String(val || '').trim();
    if (!s || ['-', '--', 'null', 'none', 'nil'].includes(s.toLowerCase())) return '';
    return /^n\/?a$/i.test(s) ? 'N/A' : s;
  };
  const mailId = normalizeOptionalField(getVal('mailId', "Mail Id's", 'Mail Id', 'Email', 'Email ID', 'Mail', 'Mail ID'));
  const userStatus = getVal('userStatus', 'User Status', 'Status (User)') || 'Active';
  let department = getVal('department', 'Department', 'Dept', 'Division') || '';
  if (['n/a', 'na', 'none', '-', 'null'].includes((department || '').trim().toLowerCase())) {
    department = '';
  }
  const plant = getVal('plant', 'Plant', 'Location', 'Facility') || 'Vitromed';
  const officialNumber = normalizeOptionalField(
    getVal('officialNumber', 'Official Number', 'Mobile', 'Mobile No', 'Mob No', 'Phone', 'Contact Number')
  );

  // 6. Device Identity & Hardware Specs
  const deviceType = getVal('deviceType', 'System Type', 'Device Type', 'Category', 'Type') || 'Laptop';
  const hostName = getVal('hostName', 'Host-Name', 'Host Name', 'Hostname');
  const ipAddress = getVal('ipAddress', 'IP Address', 'IP');
  const pcGroup = getVal('pcGroup', 'PC Group', 'Workgroup') || 'Workgroup';
  const escanPolicy = getVal('escanPolicy', 'eScan Policy');
  const processor = getVal('processor', "Processor Full Detail's", 'Processor', 'CPU');
  const ramSize = getVal('ramSize', 'RAM', 'Memory');
  const storage = getVal('storage', 'HDD', 'Hard Disk', 'SSD', 'Storage');
  const monitorDetails = getVal('monitorDetails', 'LCD Screen', 'Monitor', 'Screen');
  const monitorSerialNo = getVal('monitorSerialNo', 'LCD Sr. No', 'Monitor Serial No', 'Monitor Serial');
  const dataBackup = getVal('dataBackup', 'Data Backup');
  const accessories = getVal('accessories', 'Mobiles, Accessories & Other', 'Accessories');
  const remarks = getVal('remarks', 'Remark', 'Remarks', 'Notes');

  // 7. Operating System & Software
  const osVersion = getVal('osVersion', 'Windows', 'OS', 'Operating System');
  const windowsType = getVal('windowsType', 'Windows Type');
  const windowsKey = getVal('windowsKey', 'Windows License Keys', 'Windows Key');
  const officeSoftware = getVal('officeSoftware', "Office Software's", 'Office Software', 'MS Office');
  const officeKey = getVal('officeKey', 'Office License Keys', 'Office Key');
  const mailSoftware = getVal('mailSoftware', 'Mail Software');
  const sapId = getVal('sapId', 'SAP ID');
  const loginUserName = getVal('loginUserName', 'User Name (Login)', 'Windows Login', 'User Name_1');
  const loginPassword = getVal('loginPassword', 'New ID/Login Password', 'Login Password');
  const antivirus = getVal('antivirus', 'Antivirus');
  const otherSoftware = getVal('otherSoftware', 'Other Software');

  // 8. Financial & Procurement
  const billCopyDate = getVal('billCopyDate', 'Bill Copy & Date', 'Bill Date');
  const warrantyDetails = getVal('warrantyDetails', 'Warranty Details', 'Warranty') || '3 Years On-Site';

  // 9. Status Determination & Robust Enum Normalization
  const VALID_STATUSES = [
    'Available',
    'Assigned',
    'In Stock',
    'Reserved',
    'Under Maintenance',
    'Under QC',
    'Damaged',
    'Lost',
    'Stolen',
    'Retired',
    'Disposed',
  ];

  let rawStatus = getVal('status', 'Status', 'Asset Status', 'Device Status', 'Hardware Status');
  let status = 'Available';

  if (rawStatus) {
    const s = rawStatus.toLowerCase().trim();
    if (['active', 'in use', 'in-use', 'assigned', 'allocated', 'issued', 'deployed', 'working', 'in service'].includes(s)) {
      status = (userName && userName !== 'Unassigned') ? 'Assigned' : 'Available';
    } else if (['available', 'in stock', 'instock', 'free', 'spare', 'inventory', 'ready', 'unassigned', 'stock'].includes(s)) {
      status = 'Available';
    } else if (['under maintenance', 'maintenance', 'repair', 'repairing', 'broken'].includes(s)) {
      status = 'Under Maintenance';
    } else if (['under qc', 'qc', 'testing', 'inspecting', 'verification'].includes(s)) {
      status = 'Under QC';
    } else if (['reserved', 'hold', 'on hold'].includes(s)) {
      status = 'Reserved';
    } else if (['damaged', 'faulty'].includes(s)) {
      status = 'Damaged';
    } else if (['lost'].includes(s)) {
      status = 'Lost';
    } else if (['stolen'].includes(s)) {
      status = 'Stolen';
    } else if (['retired', 'scrap', 'scrapped', 'disposed', 'obsolete', 'decommissioned'].includes(s)) {
      status = 'Retired';
    } else {
      const match = VALID_STATUSES.find((vs) => vs.toLowerCase() === s);
      if (match) status = match;
      else status = (userName && userName !== 'Unassigned') ? 'Assigned' : 'Available';
    }
  } else {
    status = (userName && userName !== 'Unassigned') ? 'Assigned' : 'Available';
  }

  // Ensure unique deterministic serial number if Excel row had no serial specified or if it was dummy "N/A"
  const isSrNA = isNAOrDummy(sr);
  const cleanPlant = (plant || 'Vitromed').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const finalSerial = isSrNA
    ? (assetNo && !isNAOrDummy(assetNo)
        ? `SR-${cleanPlant}-${assetNo}`
        : `SR-${cleanPlant}-${String(sn).padStart(4, '0')}`)
    : sr;
  const finalAssetNo = assetNo && !isNAOrDummy(assetNo) ? assetNo : '';

  return {
    sn,
    plant: plant || 'Vitromed',
    assetNo: finalAssetNo,
    sr: finalSerial,
    make,
    model,
    deviceType,
    userName,
    empCode,
    mailId,
    userStatus,
    department: department || 'IT',
    officialNumber,
    pcGroup,
    hostName,
    ipAddress,
    escanPolicy,
    processor,
    ramSize,
    storage,
    monitorDetails,
    monitorSerialNo,
    dataBackup,
    accessories,
    remarks,
    osVersion,
    windowsType,
    windowsKey,
    officeSoftware,
    officeKey,
    mailSoftware,
    sapId,
    loginUserName,
    loginPassword,
    antivirus,
    otherSoftware,
    billCopyDate,
    warrantyDetails,
    status,
    workingCondition: getVal('workingCondition', 'Working Condition', 'Condition') || 'Good',
  };
};

/**
 * Matches an asset's custodian strictly by user name and department only.
 * Never matches solely by empCode to prevent misguided/misassigned asset linking.
 * Supports multi-person slash/comma names and within-department typo tolerance.
 */
function levenshtein(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export const findMatchingEmployee = (userName, department, allEmployees = [], empCode = '') => {
  // 1. Direct Employee Code match if code is valid (excluding shared IT service codes)
  if (empCode && !isNAOrDummy(empCode)) {
    const cleanCode = empCode.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cleanCode && !['os1110', 'admin'].includes(cleanCode)) {
      const matchedByCode = allEmployees.find((e) => {
        const eCode = (e.employeeId || e.empCode || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        return eCode && eCode === cleanCode;
      });
      if (matchedByCode) return matchedByCode;
    }
  }

  if (!userName) return null;
  const userClean = userName.toLowerCase().trim().replace(/\s+/g, ' ');
  const userAlpha = userName.toLowerCase().replace(/[^a-z0-9]/g, '');

  const unassignedKeys = [
    'unassigned', 'na', 'none', '', 'null', 'nil', 'available', 'stock',
    'spare', 'instock', 'availableinstock', 'pool', 'itstock', 'itspare',
    'scrap', 'retired', 'pending', 'vitromed', 'jppl'
  ];
  if (unassignedKeys.includes(userAlpha)) return null;

  const stripHonorifics = (name) => {
    if (!name) return '';
    let n = name.trim();
    n = n.replace(/\s*\([^)]*\)\s*/g, ' ');
    n = n.replace(/^(mr|mrs|ms|sh|dr|er)\.?\s+/i, '');
    return n.trim().replace(/\s+/g, ' ');
  };

  const userCore = stripHonorifics(userName).toLowerCase();
  const userCoreAlpha = userCore.replace(/[^a-z0-9]/g, '');
  const deptAlpha = (department || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  // Split multi-person names e.g. "Name A / Name B"
  const rawSegments = userName.split(/[\/,&]+/).map((s) => s.trim()).filter(Boolean);
  const segments = rawSegments.map((s) => ({
    clean: s.toLowerCase().trim().replace(/\s+/g, ' '),
    alpha: s.toLowerCase().replace(/[^a-z0-9]/g, ''),
    core: stripHonorifics(s).toLowerCase(),
    coreAlpha: stripHonorifics(s).toLowerCase().replace(/[^a-z0-9]/g, ''),
  }));

  const candidates = [];

  for (const emp of allEmployees) {
    if (!emp || !emp.name) continue;
    const empNameClean = emp.name.toLowerCase().trim().replace(/\s+/g, ' ');
    const empNameAlpha = emp.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const empCore = stripHonorifics(emp.name).toLowerCase();
    const empCoreAlpha = empCore.replace(/[^a-z0-9]/g, '');
    const empDeptAlpha = (emp.department || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    let deptMatched = false;
    if (deptAlpha && empDeptAlpha) {
      if (deptAlpha === empDeptAlpha) {
        deptMatched = true;
      } else if (empDeptAlpha.includes(deptAlpha) || deptAlpha.includes(empDeptAlpha)) {
        deptMatched = true;
      }
    }

    let nameMatched = false;
    let nameConfidence = 0; // 3 = exact, 2 = core exact, 1 = segment / fuzzy

    if (empNameClean === userClean || empNameAlpha === userAlpha) {
      nameMatched = true;
      nameConfidence = 3;
    } else if (empCore && userCore && (empCore === userCore || empCoreAlpha === userCoreAlpha)) {
      nameMatched = true;
      nameConfidence = 2;
    } else if (userCore && empCore && (empCore.includes(userCore) || userCore.includes(empCore)) && userCore.length >= 4) {
      nameMatched = true;
      nameConfidence = 2;
    } else {
      // Check multi-person segments (prefer primary user at segment 0)
      for (let sIdx = 0; sIdx < segments.length; sIdx++) {
        const seg = segments[sIdx];
        const primaryBonus = sIdx === 0 ? 1 : 0;
        if (seg.clean === empNameClean || seg.alpha === empNameAlpha) {
          nameMatched = true;
          nameConfidence = 2 + primaryBonus;
          break;
        } else if (seg.core && empCore && (seg.core === empCore || seg.coreAlpha === empCoreAlpha)) {
          nameMatched = true;
          nameConfidence = 2 + primaryBonus;
          break;
        } else if (seg.core && empCore && (empCore.includes(seg.core) || seg.core.includes(empCore)) && seg.core.length >= 4) {
          nameMatched = true;
          nameConfidence = 1 + primaryBonus;
          break;
        } else if (deptMatched && seg.core.length >= 6 && empCore.length >= 6 && levenshtein(seg.core, empCore) <= 2) {
          // Typo within same department
          nameMatched = true;
          nameConfidence = 1 + primaryBonus;
          break;
        }
      }
    }

    if (!nameMatched) continue;

    candidates.push({ emp, nameConfidence, deptMatched });
  }

  if (candidates.length === 0) return null;

  // 1. Prioritize candidate where both Name AND Department match
  const bothMatched = candidates.filter((c) => c.deptMatched);
  if (bothMatched.length === 1) {
    return bothMatched[0].emp;
  }
  if (bothMatched.length > 1) {
    const highest = bothMatched.sort((a, b) => b.nameConfidence - a.nameConfidence);
    return highest[0].emp;
  }

  // 2. If department was omitted/unspecified, match only if user name is strictly unique across the company
  const highConfCandidates = candidates.filter((c) => c.nameConfidence >= 2);
  if (highConfCandidates.length === 1) {
    return highConfCandidates[0].emp;
  }

  // Ambiguous (e.g. duplicate names in different departments) => do not assign blindly
  return null;
};

// @desc    Bulk Import Assets
// @route   POST /api/assets/bulk-import
export const bulkImportAssets = async (req, res) => {
  try {
    const { items = [], overwrite = false, actorName = 'IT Admin' } = req.body;
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    const errors = [];

    const highestSnDoc = await Asset.findOne().sort({ sn: -1 });
    let nextSn = (highestSnDoc?.sn || 0) + 1;

    // Load all employees once to match strictly by userName and department (never by empCode)
    const Employee = (await import('../models/Employee.js')).default;
    const allEmployees = await Employee.find({}).lean();
    const existingAssetsForTags = await Asset.find({}, { assetNo: 1, department: 1, sr: 1 }).lean();
    const usedAssetTags = new Set(
      existingAssetsForTags.map((a) => String(a.assetNo || '').trim().toUpperCase()).filter(Boolean)
    );
    const usedSerials = new Set(
      existingAssetsForTags.map((a) => String(a.sr || '').trim().toUpperCase()).filter(Boolean)
    );

    for (let i = 0; i < items.length; i++) {
      try {
        const normalized = normalizeExcelAssetRecord(items[i], nextSn);
        if (!normalized) continue;

        // Auto-link employee by employee code or primary custodian name
        const matchedEmp = findMatchingEmployee(normalized.userName, normalized.department, allEmployees, normalized.empCode);
        if (matchedEmp) {
          normalized.assignedEmployeeId = matchedEmp._id;
          normalized.departmentId = matchedEmp.departmentId || null;
          normalized.locationId = matchedEmp.locationId || null;
          normalized.userName = matchedEmp.name;
          normalized.empCode = matchedEmp.employeeId || matchedEmp.empCode || '';
          normalized.department = matchedEmp.department || normalized.department;
          normalized.plant = matchedEmp.plant || matchedEmp.location || normalized.plant;
          const empMail = (matchedEmp.email || '').trim();
          const hasValidEmpMail = empMail && !['n/a', 'na', '-', 'none', 'null'].includes(empMail.toLowerCase());
          if (hasValidEmpMail && (!normalized.mailId || normalized.mailId === 'Unassigned')) {
            normalized.mailId = empMail;
          }
          const empPhone = (matchedEmp.phone || '').trim();
          const hasValidEmpPhone = empPhone && !['n/a', 'na', '-', 'none', 'null'].includes(empPhone.toLowerCase());
          if (hasValidEmpPhone && !normalized.officialNumber) {
            normalized.officialNumber = empPhone;
          }
          if (!normalized.status || normalized.status === 'Available') {
            normalized.status = 'Assigned';
          }
        } else {
          normalized.assignedEmployeeId = null;
          if (normalized.userName === 'Unassigned') {
            normalized.empCode = '';
            if (['Assigned', 'allocated', 'in use'].includes((normalized.status || '').toLowerCase())) {
              normalized.status = 'Available';
            }
          }
        }

        // Find existing record:
        // 1. Match by Serial Number (including deterministic SR-<PLANT>-<ID/SN> fallbacks)
        // 2. Fallback: match by Plant + Asset Number
        // 3. Fallback for legacy random-suffixed SR-<PLANT>-<SN>-XXXX records
        let existing = null;
        if (normalized.sr && !isNAOrDummy(normalized.sr)) {
          existing = await Asset.findOne({ sr: normalized.sr });
        }
        if (!existing && normalized.assetNo && !isNAOrDummy(normalized.assetNo)) {
          existing = await Asset.findOne({ plant: normalized.plant, assetNo: normalized.assetNo });
        }
        if (!existing && normalized.sr && normalized.sr.startsWith('SR-')) {
          const cleanPlant = (normalized.plant || 'Vitromed').toUpperCase().replace(/[^A-Z0-9]/g, '');
          const paddedSn = String(normalized.sn).padStart(4, '0');
          existing = await Asset.findOne({
            sn: normalized.sn,
            plant: normalized.plant,
            sr: { $regex: new RegExp(`^SR-${cleanPlant}-${paddedSn}(?:-\\d+)?$`, 'i') },
          });
        }

        const isStructuredTag = (tag) => /^AST-[A-Z0-9]+-[A-Z0-9]+-\d+$/i.test(tag || '');
        const isLegacyNumericOrBlank = (tag) => !tag || /^\d+$/.test(String(tag).trim());

        if (existing) {
          if (overwrite) {
            if (normalized.sr.startsWith('SR-') && existing.sr) {
              normalized.sr = existing.sr;
            }
            if (
              (isStructuredTag(existing.assetNo) && !isStructuredTag(normalized.assetNo)) ||
              !normalized.assetNo
            ) {
              normalized.assetNo = existing.assetNo;
            }
            if (isLegacyNumericOrBlank(normalized.assetNo)) {
              normalized.assetNo = generateNextDepartmentAssetTag({
                deviceType: normalized.deviceType,
                category: normalized.category,
                department: normalized.department,
                existingAssets: existingAssetsForTags,
                usedTags: usedAssetTags,
              });
              usedAssetTags.add(normalized.assetNo.toUpperCase());
              existingAssetsForTags.push({ assetNo: normalized.assetNo, department: normalized.department });
            }
            await Asset.findByIdAndUpdate(existing._id, { $set: normalized }, { new: true });
            updatedCount++;
          } else {
            skippedCount++;
          }
        } else {
          if (usedSerials.has(String(normalized.sr || '').trim().toUpperCase())) {
            const baseSr = normalized.sr;
            let suffix = 2;
            while (usedSerials.has(`${baseSr}-${suffix}`.toUpperCase())) {
              suffix++;
            }
            normalized.sr = `${baseSr}-${suffix}`;
          }
          usedSerials.add(String(normalized.sr || '').trim().toUpperCase());

          if (isLegacyNumericOrBlank(normalized.assetNo)) {
            normalized.assetNo = generateNextDepartmentAssetTag({
              deviceType: normalized.deviceType,
              category: normalized.category,
              department: normalized.department,
              existingAssets: existingAssetsForTags,
              usedTags: usedAssetTags,
            });
          }
          usedAssetTags.add(normalized.assetNo.toUpperCase());
          existingAssetsForTags.push({ assetNo: normalized.assetNo, department: normalized.department });
          await Asset.create(normalized);
          insertedCount++;
          nextSn++;
        }
      } catch (rowErr) {
        errorCount++;
        errors.push(`Row ${i + 1}: ${rowErr.message}`);
      }
    }

    // Re-synchronize allocatedAssetsCount accurately across all employees
    try {
      const counts = await Asset.aggregate([
        { $match: { assignedEmployeeId: { $ne: null } } },
        { $group: { _id: '$assignedEmployeeId', count: { $sum: 1 } } },
      ]);
      const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
      const bulkOps = allEmployees.map((emp) => ({
        updateOne: {
          filter: { _id: emp._id },
          update: { $set: { allocatedAssetsCount: countMap.get(String(emp._id)) || 0 } },
        },
      }));
      if (bulkOps.length > 0) {
        await Employee.bulkWrite(bulkOps);
      }
    } catch (_) {}

    await recordAuditLog({
      req,
      action: 'BULK_IMPORT',
      module: 'Assets',
      details: `Bulk imported ${insertedCount} new assets, updated ${updatedCount}, skipped ${skippedCount} (${errorCount} errors)`,
    });

    res.status(200).json({
      success: true,
      message: `Bulk import completed! Created: ${insertedCount}, Updated: ${updatedCount}, Skipped: ${skippedCount}, Errors: ${errorCount}`,
      summary: {
        total: items.length,
        inserted: insertedCount,
        updated: updatedCount,
        skipped: skippedCount,
        errors: errorCount,
        errorDetails: errors,
      },
      data: {
        createdCount: insertedCount,
        updatedCount: updatedCount,
        skippedCount: skippedCount,
        errorCount: errorCount,
        errors,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// @desc    Export Assets into CSV
// @route   GET /api/assets/export-master-csv
export const exportAssetsCSV = async (req, res) => {
  try {
    const assets = await Asset.find().sort({ sn: 1, createdAt: -1 });
    const headers = ['S/N', 'Plant', 'Asset No', 'User Name', 'Emp Code', 'Dept', 'Make', 'Model', 'Serial No', 'Status'];
    const escapeCSV = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = [headers.join(',')];

    assets.forEach((a, idx) => {
      rows.push([
        escapeCSV(a.sn || idx + 1),
        escapeCSV(a.plant),
        escapeCSV(a.assetNo),
        escapeCSV(a.userName),
        escapeCSV(a.empCode),
        escapeCSV(a.department),
        escapeCSV(a.make),
        escapeCSV(a.model),
        escapeCSV(a.sr),
        escapeCSV(a.status),
      ].join(','));
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="Company_Asset_Master.csv"');
    res.status(200).send(rows.join('\r\n'));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Seed the Exact Master Sample Row
// @route   POST /api/assets/seed/sample-master-row
export const seedSampleMasterRow = async (req, res) => {
  try {
    const sampleRecord = {
      sn: 109,
      plant: 'Vitromed',
      assetNo: '21',
      userStatus: 'Active',
      userName: 'CCTV / Mahendra Yadav / Rajnath Singh',
      empCode: 'OS1130',
      mailId: 'cctvit@vitromed.co.in',
      department: 'IT',
      deviceType: 'Laptop',
      make: 'HP',
      model: 'HP Laptop 15-bs1xx',
      sr: 'CND744D8ZH',
      status: 'Assigned',
      workingCondition: 'Good',
    };

    const saved = await Asset.findOneAndUpdate(
      { sr: sampleRecord.sr },
      { $set: sampleRecord },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: saved, message: 'Sample master row seeded' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get warranty analytics summary
// @route   GET /api/assets/warranty/summary
export const getWarrantySummary = async (req, res) => {
  try {
    const assets = await Asset.find();
    const now = new Date();
    const in90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    let active = 0;
    let expiringSoon = 0;
    let expired = 0;
    let unknown = 0;

    assets.forEach((a) => {
      if (!a.warrantyEndDate) {
        unknown++;
      } else {
        const end = new Date(a.warrantyEndDate);
        if (end < now) {
          expired++;
        } else if (end <= in90Days) {
          expiringSoon++;
          active++;
        } else {
          active++;
        }
      }
    });

    res.status(200).json({
      success: true,
      data: { total: assets.length, active, expiringSoon, expired, unknown },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 2. EMPLOYEE & USER DIRECTORY CONTROLLERS
// ==========================================

export const getAvailableAssets = async (req, res) => {
  try {
    const { search, category, deviceType, location } = req.query;
    const filter = { status: 'Available' };

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${category}$`, 'i');
    }
    if (deviceType && deviceType !== 'All') {
      filter.deviceType = new RegExp(`^${deviceType}$`, 'i');
    }
    if (location && location !== 'All') {
      filter.plant = new RegExp(`^${location}$`, 'i');
    }

    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { assetNo: { $regex: q, $options: 'i' } },
        { sr: { $regex: q, $options: 'i' } },
        { make: { $regex: q, $options: 'i' } },
        { model: { $regex: q, $options: 'i' } },
        { deviceType: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }

    const availableAssets = await Asset.find(filter).sort({ assetNo: 1, createdAt: -1 });
    res.status(200).json({
      success: true,
      count: availableAssets.length,
      data: availableAssets,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const allocateAssets = async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      employeeCode,
      email,
      department,
      location,
      plant,
      assetIds = [],
      assetId,
      allocationDate,
      assignedDate,
      purpose,
      expectedReturnDate,
      remarks,
      actorName,
    } = req.body;

    const targetAssetIds = Array.isArray(assetIds) && assetIds.length > 0 
      ? assetIds 
      : (assetId ? [assetId] : []);

    if (targetAssetIds.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one asset must be selected for allocation' });
    }

    let targetEmployee = null;
    if (employeeId) {
      targetEmployee = await Employee.findOne({
        $or: [
          { _id: employeeId.toString().match(/^[0-9a-fA-F]{24}$/) ? employeeId : null },
          { employeeId: employeeId },
          { email: employeeId }
        ].filter(Boolean)
      });
    }

    if (!targetEmployee && employeeCode) {
      targetEmployee = await Employee.findOne({ employeeId: employeeCode });
    }

    if (!targetEmployee && employeeName) {
      targetEmployee = await Employee.findOne({ name: employeeName });
    }

    const finalName = targetEmployee?.name || employeeName?.trim();
    const finalCode = targetEmployee?.employeeId || employeeCode?.trim() || '';
    const finalEmail = targetEmployee?.email || email?.trim() || '';
    const finalDept = targetEmployee?.department || department?.trim() || 'General';
    const finalLocation = targetEmployee?.location || location?.trim() || plant?.trim() || 'Vitromed';

    if (!finalName) {
      return res.status(400).json({ success: false, message: 'Valid employee name or ID is required' });
    }

    if (targetEmployee && ['Resigned', 'Inactive', 'Terminated'].includes(targetEmployee.status)) {
      return res.status(400).json({
        success: false,
        message: `Employee "${finalName}" is marked as ${targetEmployee.status} and cannot receive new equipment allocations.`,
      });
    }

    const requestedAssets = await Asset.find({ _id: { $in: targetAssetIds } });
    if (requestedAssets.length !== targetAssetIds.length) {
      return res.status(404).json({
        success: false,
        message: 'One or more selected asset records could not be found in inventory.',
      });
    }

    const unavailableAssets = requestedAssets.filter((a) => a.status !== 'Available');
    if (unavailableAssets.length > 0) {
      const busyList = unavailableAssets.map((a) => `${a.assetNo || a.sr} (${a.status})`).join(', ');
      return res.status(400).json({
        success: false,
        message: `The following asset(s) are no longer available for allocation: ${busyList}. Please refresh inventory.`,
      });
    }

    const effectiveDate = allocationDate ? new Date(allocationDate) : (assignedDate ? new Date(assignedDate) : new Date());
    const formattedDate = effectiveDate.toLocaleDateString('en-GB');
    const allocationPurpose = purpose || 'Regular Work';

    const allocationRef = `ALC-VIT-${Math.floor(100000 + Math.random() * 900000)}`;

    const updatedAssets = [];

    for (const asset of requestedAssets) {
      asset.status = 'Assigned';
      asset.userName = finalName;
      asset.empCode = finalCode;
      asset.mailId = finalEmail;
      asset.department = finalDept;
      asset.plant = finalLocation;
      asset.assignedDate = effectiveDate;
      asset.expectedReturnDate = expectedReturnDate ? new Date(expectedReturnDate) : null;
      asset.purpose = allocationPurpose;
      asset.receiptAcknowledged = false;
      asset.receiptAcknowledgedAt = null;
      if (remarks) asset.remarks = remarks;

      const historyEntry = {
        action: 'Assigned',
        date: effectiveDate,
        user: actorName || 'IT Admin',
        details: `Allocated to ${finalName} (${finalCode || 'N/A'}) [${finalDept} - ${finalLocation}] on ${formattedDate}. Purpose: ${allocationPurpose}${remarks ? ` (${remarks})` : ''} [Ref: ${allocationRef}]`,
      };

      asset.history.unshift(historyEntry);
      await asset.save();
      updatedAssets.push(asset);

      await recordAuditLog({
        req,
        action: 'ALLOCATE',
        module: 'Allocation',
        recordId: asset._id,
        recordIdentifier: asset.assetNo || asset.sr,
        newValues: {
          status: asset.status,
          userName: finalName,
          empCode: finalCode,
          department: finalDept,
          plant: finalLocation,
          purpose: allocationPurpose,
        },
        details: `Allocated to ${finalName} (${finalDept}) - Ref: ${allocationRef}`,
      });
    }

    if (!targetEmployee) {
      try {
        targetEmployee = await Employee.create({
          employeeId: finalCode || `VIT-${Math.floor(1000 + Math.random() * 9000)}`,
          name: finalName,
          email: finalEmail || '',
          department: finalDept,
          location: finalLocation,
          status: 'Active',
        });
      } catch {}
    }

    res.status(200).json({
      success: true,
      message: `Successfully allocated ${updatedAssets.length} asset(s) to ${finalName}`,
      allocationId: allocationRef,
      employee: {
        id: targetEmployee?._id,
        name: finalName,
        employeeCode: finalCode,
        department: finalDept,
        location: finalLocation,
      },
      assets: updatedAssets,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const acknowledgeAsset = async (req, res) => {
  try {
    const { id } = req.params;
    const { acknowledgementNotes, notes, actorName } = req.body;

    const asset = await Asset.findById(id);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    asset.receiptAcknowledged = true;
    asset.receiptAcknowledgedAt = new Date();
    asset.acknowledgementNotes = acknowledgementNotes || notes || 'Asset received in good working condition';

    asset.history.unshift({
      action: 'Receipt Acknowledged',
      date: new Date(),
      user: actorName || asset.userName || 'Employee',
      details: `Receipt acknowledged by ${asset.userName} (${asset.empCode || 'Staff'}): "${asset.acknowledgementNotes}"`,
    });

    await asset.save();

    await recordAuditLog({
      req,
      action: 'ACKNOWLEDGE',
      module: 'Assets',
      recordId: asset._id,
      recordIdentifier: asset.assetNo || asset.sr,
      newValues: {
        receiptAcknowledged: true,
        acknowledgementNotes: asset.acknowledgementNotes,
      },
      details: `Custodian ${asset.userName} acknowledged receipt for ${asset.assetNo || asset.sr}`,
    });

    res.status(200).json({
      success: true,
      message: `Receipt acknowledged for asset ${asset.assetNo || asset.sr}`,
      data: asset,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ==========================================
// 17. ASSET TRANSFER & HANDOVER CONTROLLERS
// ==========================================

