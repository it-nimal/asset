import {
  Asset,
  Vendor,
  Inward,
} from '../models/Asset.js';
import { recordAuditLog, calculateDiff, sanitizeData } from '../utils/auditService.js';
import { generateNextDepartmentAssetTag } from '../utils/assetTag.js';

// ==========================================
// INWARDCONTROLLER
// ==========================================

export const getInwards = async (req, res) => {
  try {
    const { status, vendor, category, search } = req.query;
    const query = {};
    if (status && status !== 'All') query.status = status;
    if (vendor && vendor !== 'All') query.vendor = vendor;
    if (category && category !== 'All') query.category = category;

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { inwardNumber: { $regex: q, $options: 'i' } },
        { vendor: { $regex: q, $options: 'i' } },
        { invoiceNumber: { $regex: q, $options: 'i' } },
        { purchaseOrderNumber: { $regex: q, $options: 'i' } },
        { poNumber: { $regex: q, $options: 'i' } },
        { manufacturer: { $regex: q, $options: 'i' } },
        { model: { $regex: q, $options: 'i' } },
        { remarks: { $regex: q, $options: 'i' } },
      ];
    }

    const inwards = await Inward.find(query).sort({ receivedDate: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: inwards });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInwardById = async (req, res) => {
  try {
    const inward = await Inward.findById(req.params.id).populate('createdAssets');
    if (!inward) return res.status(404).json({ success: false, message: 'Inward entry not found' });
    res.status(200).json({ success: true, data: inward });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createInward = async (req, res) => {
  try {
    let { inwardNumber } = req.body;
    if (!inwardNumber) {
      const year = new Date().getFullYear();
      const count = await Inward.countDocuments();
      inwardNumber = `INW-VIT-${year}-${String(count + 1).padStart(4, '0')}`;
    }
    const inward = await Inward.create({ ...req.body, inwardNumber });

    await recordAuditLog({
      req,
      action: 'CREATE',
      module: 'Inward',
      recordId: inward._id,
      recordIdentifier: inward.inwardNumber,
      newValues: sanitizeData(inward),
      details: `Created Inward procurement record ${inward.inwardNumber} (Vendor: ${inward.vendor})`,
    });

    res.status(201).json({ success: true, data: inward, message: 'Inward procurement entry logged successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateInward = async (req, res) => {
  try {
    const oldInward = await Inward.findById(req.params.id);
    if (!oldInward) return res.status(404).json({ success: false, message: 'Inward entry not found' });

    const inward = await Inward.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const diff = calculateDiff(oldInward.toObject(), inward.toObject());

    await recordAuditLog({
      req,
      action: 'UPDATE',
      module: 'Inward',
      recordId: inward._id,
      recordIdentifier: inward.inwardNumber,
      oldValues: diff.oldValues,
      newValues: diff.newValues,
      details: `Updated Inward entry ${inward.inwardNumber}`,
    });

    res.status(200).json({ success: true, data: inward, message: 'Inward entry updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyInward = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      verifiedBy = 'IT Admin',
      verificationNotes = '',
      items = [],
      hasDiscrepancy = false,
      discrepancyReason = '',
    } = req.body;

    const inward = await Inward.findById(id);
    if (!inward) return res.status(404).json({ success: false, message: 'Inward entry not found' });

    inward.status = hasDiscrepancy ? 'Discrepancy' : 'Verified';
    inward.verificationDetails = {
      verifiedBy,
      verifiedAt: new Date(),
      verificationNotes,
      hasDiscrepancy,
      discrepancyReason,
    };
    if (items && items.length > 0) {
      inward.items = items;
    }
    await inward.save();

    await recordAuditLog({
      req,
      action: 'VERIFY',
      module: 'Inward',
      recordId: inward._id,
      recordIdentifier: inward.inwardNumber,
      newValues: { status: inward.status, verificationDetails: inward.verificationDetails },
      details: `Inward ${inward.inwardNumber} verified as ${inward.status}`,
    });

    res.status(200).json({
      success: true,
      data: inward,
      message: `Inward entry marked as ${inward.status}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAssetsFromInward = async (req, res) => {
  try {
    const { id } = req.params;
    const { assetList = [], actorName = 'IT Admin' } = req.body;

    const inward = await Inward.findById(id);
    if (!inward) return res.status(404).json({ success: false, message: 'Inward entry not found' });

    const createdAssets = [];
    const highestSnDoc = await Asset.findOne().sort({ sn: -1 });
    let nextSn = (highestSnDoc?.sn || 0) + 1;
    const existingAssetsForTags = await Asset.find({}, { assetNo: 1, department: 1 }).lean();
    const usedAssetTags = new Set(
      existingAssetsForTags.map((a) => String(a.assetNo || '').trim().toUpperCase()).filter(Boolean)
    );

    // Extract invoice bill attachment from inward documents/attachments if present
    const invoiceAttachment =
      (inward.attachments || []).find((a) => a.fileType?.toLowerCase() === 'invoice' || a.fileName?.toLowerCase().includes('invoice') || a.fileName?.toLowerCase().includes('bill')) ||
      (inward.documents || []).find((d) => d.docType?.toLowerCase() === 'invoice' || d.fileType?.toLowerCase() === 'invoice' || d.fileName?.toLowerCase().includes('invoice') || d.fileName?.toLowerCase().includes('bill')) ||
      inward.attachments?.[0] ||
      inward.documents?.[0];
    const invoiceImageUrl = invoiceAttachment?.fileUrl || '';

    for (const item of assetList) {
      const serial = (item.serialNumber || item.sr || `SR-${Math.floor(100000 + Math.random() * 900000)}`).trim();
      const existingAsset = await Asset.findOne({ sr: serial });
      if (existingAsset) {
        continue;
      }

      const assetDeviceType = item.deviceType || inward.deviceType || 'Laptop';
      const assetCategory = item.category || inward.category || 'computing';
      const assetDept = item.department || inward.department || 'IT';
      const assetTag =
        item.assetTag ||
        generateNextDepartmentAssetTag({
          deviceType: assetDeviceType,
          category: assetCategory,
          department: assetDept,
          existingAssets: existingAssetsForTags,
          usedTags: usedAssetTags,
        });
      usedAssetTags.add(assetTag.toUpperCase());
      existingAssetsForTags.push({ assetNo: assetTag, department: assetDept });

      const newAsset = await Asset.create({
        sn: nextSn++,
        plant: inward.receivedAt || 'Vitromed',
        assetNo: assetTag,
        deviceType: assetDeviceType,
        category: assetCategory,
        department: assetDept,
        make: item.make || item.manufacturer || inward.manufacturer || 'Dell',
        model: item.model || inward.model || 'Standard',
        sr: serial,
        vendorName: inward.vendor,
        inwardNumber: inward.inwardNumber,
        billNo: inward.invoiceNumber,
        billCopyDate: inward.invoiceDate ? (inward.invoiceDate.toISOString?.().split('T')[0] || String(inward.invoiceDate).slice(0, 10)) : '',
        invoiceImage: invoiceImageUrl,
        po: inward.purchaseOrderNumber || inward.poNumber,
        purchaseDate: inward.invoiceDate || inward.inwardDate || new Date(),
        deliveryDate: inward.receivedDate || new Date(),
        status: 'Available',
        workingCondition: item.condition || 'Good',
        remarks: `Inwarded via ${inward.inwardNumber}`,
        specifications: { ...inward.specifications, ...item.specifications },
        history: [
          {
            action: 'Inward Created',
            date: new Date(),
            user: actorName,
            details: `Asset auto-created from Inward Receipt ${inward.inwardNumber} (Vendor: ${inward.vendor})`,
          },
        ],
      });

      createdAssets.push(newAsset);
      inward.createdAssets.push(newAsset._id);
    }

    inward.status = 'Asset Created';
    await inward.save();

    await recordAuditLog({
      req,
      action: 'INWARD_ASSET_CREATION',
      module: 'Inward',
      recordId: inward._id,
      recordIdentifier: inward.inwardNumber,
      details: `Generated ${createdAssets.length} asset records from inward ${inward.inwardNumber}`,
    });

    res.status(201).json({
      success: true,
      count: createdAssets.length,
      data: createdAssets,
      inward,
      message: `Successfully created ${createdAssets.length} new inventory asset(s)!`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteInward = async (req, res) => {
  try {
    const inward = await Inward.findByIdAndDelete(req.params.id);
    if (!inward) return res.status(404).json({ success: false, message: 'Inward entry not found' });

    await recordAuditLog({
      req,
      action: 'DELETE',
      module: 'Inward',
      recordId: inward._id,
      recordIdentifier: inward.inwardNumber,
      oldValues: sanitizeData(inward),
      details: `Deleted inward procurement entry ${inward.inwardNumber}`,
    });

    res.status(200).json({ success: true, message: `Inward entry ${inward.inwardNumber} deleted` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 10. PURCHASE ORDER CONTROLLERS
// ==========================================

