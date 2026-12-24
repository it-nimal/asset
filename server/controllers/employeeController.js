import {
  Asset,
  User,
  Employee,
  Department,
  Location,
  Maintenance,
} from '../models/Asset.js';
import { recordAuditLog, calculateDiff, sanitizeData } from '../utils/auditService.js';
import { normalizeRole } from '../middleware/auth.js';
import { escapeRegex, normalizeDepartmentName } from '../utils/textHelpers.js';

const findEmployeeByIdentifier = async (id, { includeName = true } = {}) => {
  if (!id) return null;
  const byId = await Employee.findById(id);
  if (byId) return byId;
  const conditions = [{ employeeId: id }, { email: id.toLowerCase() }];
  if (includeName) conditions.push({ name: id });
  return Employee.findOne({ $or: conditions });
};

// Normalize optional email/phone without fabricating placeholder values:
// blank/dash/null -> '', explicit N/A -> 'N/A', otherwise trimmed value.
const normalizeOptionalContact = (val, { lowercase = false } = {}) => {
  if (val === undefined || val === null) return '';
  const s = String(val).trim();
  const lower = s.toLowerCase();
  if (!lower || ['-', '--', 'null', 'none', 'nil'].includes(lower)) return '';
  if (['n/a', 'na', 'n\\a'].includes(lower)) return 'N/A';
  return lowercase ? lower : s;
};

const extractOptionalField = (item, normalizedKeyNames, options) => {
  const matchedKeys = Object.keys(item).filter((k) => {
    const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    return normalizedKeyNames.includes(cleanK);
  });
  const hasColumn = matchedKeys.length > 0;
  const rawVal = matchedKeys.map((k) => item[k]).find((v) => v !== undefined && v !== null && String(v).trim() !== '');
  return { hasColumn, value: normalizeOptionalContact(rawVal, options) };
};

// ==========================================
// EMPLOYEECONTROLLER
// ==========================================

export const getEmployees = async (req, res) => {
  try {
    let query = {};
    if (req.user && normalizeRole(req.user.role) === 'User') {
      const userConditions = [];
      if (req.user.email) userConditions.push({ email: req.user.email.toLowerCase() });
      if (req.user.name) userConditions.push({ name: req.user.name });
      if (req.user.employeeId) userConditions.push({ employeeId: req.user.employeeId });
      query = userConditions.length > 0 ? { $or: userConditions } : { name: req.user.name };
    }
    let employees = await Employee.find(query).sort({ name: 1 });
    if (!employees || employees.length === 0) {
      const assetsWithUsers = await Asset.find({ userName: { $nin: ['Unassigned', '', null] } });
      const seen = new Set();
      const newEmps = [];
      let idx = 1001;
      for (const a of assetsWithUsers) {
        const u = a.userName?.trim();
        if (u && !seen.has(u.toLowerCase())) {
          seen.add(u.toLowerCase());
          newEmps.push({
            employeeId: a.empCode || `VIT-${idx++}`,
            name: u.charAt(0).toUpperCase() + u.slice(1),
            email: normalizeOptionalContact(a.mailId, { lowercase: true }),
            department: a.department || 'General',
            location: a.plant || '22Godam',
            designation: `${a.department || 'Operations'} Staff`,
            phone: normalizeOptionalContact(a.officialNumber),
            status: 'Active',
          });
        }
      }
      if (newEmps.length > 0) {
        try {
          await Employee.insertMany(newEmps, { ordered: false });
        } catch {}
        employees = await Employee.find().sort({ name: 1 });
      }
    }
    res.status(200).json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createEmployee = async (req, res) => {
  try {
    let { employeeId, sapId, name, email, department, location, designation, phone, status, actorName } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'Employee name is required' });
    }

    // Normalize empty or dummy N/A employee IDs
    const isBlankOrNA = !employeeId?.trim() || ['n/a', 'na', 'none', '-', 'null'].includes(employeeId.trim().toLowerCase());
    if (isBlankOrNA) {
      const highestEmp = await Employee.findOne({ employeeId: /^VIT-\d+$/ }).sort({ employeeId: -1 });
      let nextNum = 1001;
      if (highestEmp && highestEmp.employeeId) {
        const num = parseInt(highestEmp.employeeId.replace('VIT-', ''), 10);
        if (!isNaN(num)) nextNum = num + 1;
      }
      employeeId = `VIT-${nextNum}`;
    }

    const existingId = await Employee.findOne({ employeeId: employeeId.trim() });
    if (existingId) {
      return res.status(400).json({ success: false, message: `Employee ID "${employeeId}" is already assigned to ${existingId.name}` });
    }

    email = normalizeOptionalContact(email, { lowercase: true });
    phone = normalizeOptionalContact(phone);

    const employee = await Employee.create({
      employeeId: employeeId.trim(),
      sapId: sapId?.trim() || '',
      name: name.trim(),
      email,
      department: normalizeDepartmentName(department) || 'General',
      location: location?.trim() || '22Godam',
      designation: designation?.trim() || 'Associate',
      phone,
      status: status || 'Active',
    });

    await recordAuditLog({
      req,
      action: 'CREATE',
      module: 'Employees',
      recordId: employee._id,
      recordIdentifier: employee.employeeId,
      newValues: sanitizeData(employee),
      details: `Registered new employee "${employee.name}" with ID "${employee.employeeId}"`,
    });

    res.status(201).json({ success: true, data: employee, message: `Employee "${employee.name}" created with ID ${employee.employeeId}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const bulkImportEmployees = async (req, res) => {
  try {
    const { employees: rawEmployees, actorName, updateExisting = false } = req.body;

    if (!Array.isArray(rawEmployees) || rawEmployees.length === 0) {
      return res.status(400).json({ success: false, message: 'No employee records provided for bulk import' });
    }

    const existingEmployees = await Employee.find({}, { employeeId: 1, email: 1, name: 1, department: 1, location: 1, designation: 1, phone: 1, status: 1 });
    let nextNum = 1001;
    existingEmployees.forEach((e) => {
      const m = String(e.employeeId || '').trim().match(/^VIT-(\d+)$/i);
      if (m) {
        const num = parseInt(m[1], 10);
        if (!isNaN(num) && num >= nextNum) nextNum = num + 1;
      }
    });
    const existingIdMap = new Map();
    const existingNameMap = new Map();
    const existingNameListMap = new Map();
    const existingNameDeptMap = new Map();
    const usedIds = new Set();

    existingEmployees.forEach((e) => {
      const idKey = (e.employeeId || '').trim().toLowerCase();
      const nameKey = (e.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const deptKey = (e.department || '').trim().toLowerCase().replace(/\s+/g, ' ');

      if (idKey) {
        existingIdMap.set(idKey, e);
        usedIds.add(idKey);
      }
      if (nameKey) {
        existingNameMap.set(nameKey, e);
        if (!existingNameListMap.has(nameKey)) existingNameListMap.set(nameKey, []);
        existingNameListMap.get(nameKey).push(e);
        if (deptKey) {
          existingNameDeptMap.set(`${nameKey}|${deptKey}`, e);
        }
      }
    });

    const isBlankOrNA = (val) => {
      if (!val || typeof val !== 'string') return true;
      const s = val.trim().toLowerCase();
      return !s || ['n/a', 'na', 'n\\a', '-', '--', 'null', 'none', 'nil'].includes(s);
    };

    const normalizeStatus = (val) => {
      if (!val || typeof val !== 'string') return 'Active';
      const s = val.trim().toLowerCase();
      if (s.includes('left') || s.includes('exit') || s.includes('inactive') || s.includes('terminated')) return 'Exited';
      if (s.includes('resign')) return 'Resigned';
      if (s.includes('leave')) return 'On Leave';
      if (s.includes('notice')) return 'Notice Period';
      return 'Active';
    };

    const getEmpVal = (item, ...possibleKeys) => {
      for (const key of possibleKeys) {
        if (item[key] !== undefined && item[key] !== null) {
          const s = String(item[key]).trim();
          if (s !== '') return s;
        }
      }
      const itemKeys = Object.keys(item);
      for (const targetKey of possibleKeys) {
        const normTarget = targetKey.toLowerCase().replace(/[^a-z0-9]/g, '');
        const matched = itemKeys.find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === normTarget);
        if (matched && item[matched] !== undefined && item[matched] !== null) {
          const s = String(item[matched]).trim();
          if (s !== '') return s;
        }
      }
      return '';
    };

    const results = { created: [], updated: [], skipped: [], errors: [] };
    const toInsert = [];

    for (let i = 0; i < rawEmployees.length; i++) {
      const item = rawEmployees[i];
      const rowNum = i + 1;
      if (!item || typeof item !== 'object') {
        results.errors.push({ row: rowNum, message: 'Invalid row object' });
        continue;
      }

      const name = getEmpVal(item, 'name', 'Full Name', 'Employee Name', 'Staff Name', 'Emp Name', 'Name');
      if (!name || isBlankOrNA(name)) {
        results.errors.push({ row: rowNum, message: 'Missing employee name' });
        continue;
      }

      let rawId = getEmpVal(item, 'employeeId', 'Employee ID', 'Emp ID', 'Emp. Code', 'Emp Code', 'Employee Code', 'empCode', 'Staff ID', 'Badge');
      let sapId = getEmpVal(item, 'sapId', 'SAP ID', 'SAP User ID', 'SAP Code', 'SAP');
      if (isBlankOrNA(sapId)) sapId = '';

      const { hasColumn: hasEmailColumn, value: email } = extractOptionalField(
        item,
        ['email', 'emailaddress', 'emailid', 'corporateemail', 'mail', 'mailid', 'mailids'],
        { lowercase: true }
      );

      const department = normalizeDepartmentName(getEmpVal(item, 'department', 'Department', 'Dept', 'Division', 'Unit')) || 'General';
      const location = getEmpVal(item, 'location', 'Plant Location', 'Plant', 'Location', 'Site', 'Facility', 'Branch') || 'Vitromed';
      const designation = getEmpVal(item, 'designation', 'Designation', 'Job Title', 'Title', 'Role', 'Position') || 'Staff Associate';
      const { hasColumn: hasPhoneColumn, value: phone } = extractOptionalField(
        item,
        ['phone', 'phonenumber', 'mobile', 'mobileno', 'mobilenumber', 'mobno', 'mob', 'officialnumber', 'contact', 'contactno', 'contactnumber', 'cell']
      );
      const status = normalizeStatus(getEmpVal(item, 'status', 'Status', 'Emp Status', 'State'));

      const normName = name.toLowerCase().replace(/\s+/g, ' ');
      const normDept = department.toLowerCase().replace(/\s+/g, ' ');
      const normId = !isBlankOrNA(rawId) ? rawId.toLowerCase() : '';

      // Match existing record:
      // 1. If valid ID provided, match only if candidate in DB has the same name
      let existingRecord = null;
      if (normId && existingIdMap.has(normId)) {
        const candidate = existingIdMap.get(normId);
        const candName = (candidate.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (candName === normName) {
          existingRecord = candidate;
        }
      }

      // 2. If not matched by ID, match by Name + Department or unique Name
      if (!existingRecord) {
        if (existingNameDeptMap.has(`${normName}|${normDept}`)) {
          existingRecord = existingNameDeptMap.get(`${normName}|${normDept}`);
        } else if (existingNameMap.has(normName)) {
          const list = existingNameListMap.get(normName) || [];
          if (list.length === 1) {
            existingRecord = list[0];
          }
        }
      }

      if (existingRecord) {
        // If this record was queued earlier in the same batch (not yet persisted to DB), update in-place or skip
        if (!existingRecord._id) {
          if (updateExisting) {
            existingRecord.sapId = sapId || existingRecord.sapId || '';
            if (hasEmailColumn) existingRecord.email = email;
            existingRecord.department = department || existingRecord.department;
            existingRecord.location = location || existingRecord.location;
            existingRecord.plant = location || existingRecord.plant;
            existingRecord.designation = designation || existingRecord.designation;
            if (hasPhoneColumn) existingRecord.phone = phone;
            existingRecord.status = status;
          } else {
            results.skipped.push({
              row: rowNum,
              name,
              employeeId: existingRecord.employeeId,
              reason: `Duplicate employee "${name}" in import file`,
            });
          }
          continue;
        }

        if (updateExisting) {
          try {
            let updatedEmpId = existingRecord.employeeId;
            if (normId && !isBlankOrNA(rawId)) {
              const candidateId = rawId.toUpperCase();
              const owner = existingIdMap.get(candidateId.toLowerCase());
              const isAutoVit = /^VIT-\d+$/i.test(candidateId) && /^VIT-\d+$/i.test(existingRecord.employeeId || '');
              const isOwnedByOther = owner && String(owner._id) !== String(existingRecord._id);
              if (!isOwnedByOther && !isAutoVit) {
                updatedEmpId = candidateId;
              }
            }

            const updated = await Employee.findByIdAndUpdate(
              existingRecord._id,
              {
                employeeId: updatedEmpId,
                empCode: updatedEmpId,
                name,
                sapId: sapId || existingRecord.sapId || '',
                email: hasEmailColumn ? email : existingRecord.email,
                department: department || existingRecord.department || 'General',
                location: location || existingRecord.location || 'Vitromed',
                plant: location || existingRecord.plant || 'Vitromed',
                designation: designation || existingRecord.designation || 'Staff Associate',
                phone: hasPhoneColumn ? phone : existingRecord.phone || '',
                status,
              },
              { new: true }
            );
            results.updated.push(updated);
            existingIdMap.set(updatedEmpId.toLowerCase(), updated);
            existingNameMap.set(normName, updated);
            existingNameDeptMap.set(`${normName}|${normDept}`, updated);
          } catch (updateErr) {
            results.errors.push({ row: rowNum, message: `Failed to update ${name}: ${updateErr.message}` });
          }
        } else {
          results.skipped.push({
            row: rowNum,
            name,
            employeeId: existingRecord.employeeId,
            reason: `Employee "${name}" already exists with ID "${existingRecord.employeeId}"`,
          });
        }
        continue;
      }

      // Record does not exist: create new employee with guaranteed unique ID
      let finalId = '';
      if (!isBlankOrNA(rawId)) {
        const upperId = rawId.toUpperCase();
        if (usedIds.has(upperId.toLowerCase())) {
          let suffix = 2;
          while (usedIds.has(`${upperId.toLowerCase()}-${suffix}`)) {
            suffix++;
          }
          finalId = `${upperId}-${suffix}`;
        } else {
          finalId = upperId;
        }
      } else {
        while (usedIds.has(`vit-${nextNum}`.toLowerCase())) {
          nextNum++;
        }
        finalId = `VIT-${nextNum++}`;
      }
      usedIds.add(finalId.toLowerCase());

      const newDoc = {
        _batchRow: rowNum,
        employeeId: finalId,
        empCode: finalId,
        sapId,
        name,
        email,
        department,
        location,
        plant: location,
        designation,
        phone,
        status,
      };

      existingIdMap.set(finalId.toLowerCase(), newDoc);
      existingNameMap.set(normName, newDoc);
      if (!existingNameListMap.has(normName)) existingNameListMap.set(normName, []);
      existingNameListMap.get(normName).push(newDoc);
      existingNameDeptMap.set(`${normName}|${normDept}`, newDoc);
      toInsert.push(newDoc);
    }

    if (toInsert.length > 0) {
      for (const doc of toInsert) {
        const { _batchRow, ...payload } = doc;
        try {
          const created = await Employee.create(payload);
          results.created.push(created);
        } catch (insertErr) {
          results.errors.push({
            row: _batchRow || 0,
            message: `Failed to create ${payload.name} (${payload.employeeId}): ${insertErr.message}`,
          });
        }
      }
    }

    await recordAuditLog({
      req,
      action: 'BULK_IMPORT',
      module: 'Employees',
      details: `Bulk imported ${results.created.length} employees (${results.updated.length} updated, ${results.skipped.length} skipped, ${results.errors.length} errors)`,
    });

    res.status(201).json({
      success: true,
      message: `Successfully processed ${rawEmployees.length} records: ${results.created.length} created, ${results.updated.length} updated, ${results.skipped.length} skipped`,
      data: results,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const oldEmp = await Employee.findById(id);
    if (!oldEmp) {
      return res.status(404).json({ success: false, message: 'Employee record not found' });
    }

    const { employeeId, sapId, name, email, department, location, designation, phone, status, actorName } = req.body;
    const previousId = oldEmp.employeeId;
    const previousName = oldEmp.name;

    if (employeeId && employeeId.trim() !== oldEmp.employeeId) {
      const isNA = ['n/a', 'na', 'none', '-', 'null'].includes(employeeId.trim().toLowerCase());
      if (!isNA) {
        const existing = await Employee.findOne({ employeeId: employeeId.trim(), _id: { $ne: id } });
        if (existing) {
          return res.status(400).json({ success: false, message: `Employee ID "${employeeId}" is already assigned to ${existing.name}` });
        }
      }
    }

    // Allow shared group/department mailboxes across distinct staff members
    const updated = await Employee.findByIdAndUpdate(
      id,
      {
        employeeId: employeeId?.trim() || oldEmp.employeeId,
        sapId: sapId !== undefined ? (sapId?.trim() || '') : (oldEmp.sapId || ''),
        name: name?.trim() || oldEmp.name,
        email: email ? email.trim().toLowerCase() : oldEmp.email,
        department: department !== undefined ? (normalizeDepartmentName(department) || oldEmp.department) : oldEmp.department,
        location: location?.trim() || oldEmp.location,
        designation: designation?.trim() || oldEmp.designation,
        phone: phone?.trim() || oldEmp.phone,
        status: status || oldEmp.status,
      },
      { new: true, runValidators: true }
    );

    if ((employeeId && employeeId.trim() !== previousId) || (name && name.trim() !== previousName)) {
      const escapedPrevName = escapeRegex(previousName);
      const escapedPrevId = escapeRegex(previousId);
      await Asset.updateMany(
        {
          $or: [
            { userName: { $regex: new RegExp(`^${escapedPrevName}$`, 'i') } },
            { empCode: { $regex: new RegExp(`^${escapedPrevId}$`, 'i') } },
          ],
        },
        {
          $set: {
            userName: updated.name,
            empCode: updated.employeeId,
            mailId: updated.email,
            department: updated.department,
            plant: updated.location,
          },
        }
      );
    }

    const diff = calculateDiff(oldEmp.toObject(), updated.toObject());

    await recordAuditLog({
      req,
      action: 'UPDATE',
      module: 'Employees',
      recordId: updated._id,
      recordIdentifier: updated.employeeId,
      oldValues: diff.oldValues,
      newValues: diff.newValues,
      details: `Updated Employee "${updated.name}" (ID: "${updated.employeeId}", Dept: "${updated.department}")`,
    });

    res.status(200).json({ success: true, data: updated, message: `Employee ID & profile for ${updated.name} updated successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const emp = await Employee.findById(id);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee record not found' });
    }

    if (emp.isHodAccount) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete "${emp.name}" because it is a fixed Department HOD common-asset account. Manage it from the Departments Directory.`,
      });
    }

    const assignedCount = await Asset.countDocuments({
      $or: [{ userName: emp.name }, { empCode: emp.employeeId }],
    });

    if (assignedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete employee "${emp.name}" because they have ${assignedCount} active hardware asset(s) assigned. Please return or transfer the assets first.`,
      });
    }

    await Employee.findByIdAndDelete(id);

    // Clear any HOD assignments pointing to this deleted employee
    const headedDepts = await Department.find({ hodEmployeeId: String(emp._id || emp.id) });
    for (const d of headedDepts) {
      await Department.findByIdAndUpdate(d._id || d.id, {
        hodEmployeeId: null,
        manager: 'Head of Department',
      });
    }

    await recordAuditLog({
      req,
      action: 'DELETE',
      module: 'Employees',
      recordId: emp._id,
      recordIdentifier: emp.employeeId,
      oldValues: sanitizeData(emp),
      details: `Deleted employee record "${emp.name}" (ID: ${emp.employeeId})`,
    });

    res.status(200).json({ success: true, message: `Employee "${emp.name}" deleted successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getEmployeeAssets = async (req, res) => {
  try {
    const { id } = req.params;
    const emp = await findEmployeeByIdentifier(id);

    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // RBAC: If caller is regular 'User', verify they are accessing their own employee profile
    if (req.user && normalizeRole(req.user.role) === 'User') {
      const isOwner =
        (emp.email && emp.email.toLowerCase() === req.user.email?.toLowerCase()) ||
        (emp.name && emp.name.toLowerCase() === req.user.name?.toLowerCase()) ||
        (req.user.employeeId && emp.employeeId === req.user.employeeId);
      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You only have permission to view your own assigned employee assets.',
        });
      }
    }

    const escapedName = emp.name ? escapeRegex(emp.name) : '';
    const escapedCode = emp.employeeId ? escapeRegex(emp.employeeId) : '';

    const orConditions = [
      { assignedEmployeeId: emp._id },
    ];
    if (escapedCode) {
      orConditions.push({ assignedEmployeeId: null, empCode: { $regex: new RegExp(`^${escapedCode}$`, 'i') } });
    }
    if (escapedName) {
      orConditions.push({ assignedEmployeeId: null, userName: { $regex: new RegExp(`^${escapedName}$`, 'i') } });
    }

    const assets = await Asset.find({
      status: { $in: ['Assigned', 'Under Maintenance'] },
      $or: orConditions,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assets.length,
      employee: {
        id: emp._id,
        employeeId: emp.employeeId,
        name: emp.name,
        department: emp.department,
        designation: emp.designation,
        location: emp.location,
        status: emp.status,
      },
      data: assets,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getEmployeeHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const emp = await findEmployeeByIdentifier(id);

    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const escapedName = escapeRegex(emp.name);
    const escapedCode = escapeRegex(emp.employeeId);

    const assets = await Asset.find({
      $or: [
        { userName: { $regex: new RegExp(`^${escapedName}$`, 'i') } },
        { empCode: { $regex: new RegExp(`^${escapedCode}$`, 'i') } },
        { 'history.details': { $regex: new RegExp(escapedName, 'i') } },
        { 'history.details': { $regex: new RegExp(escapedCode, 'i') } },
      ],
    });

    const combinedTimeline = [];
    const nameLower = emp.name.toLowerCase();
    const codeLower = emp.employeeId.toLowerCase();

    assets.forEach((asset) => {
      (asset.history || []).forEach((h) => {
        const detailsLower = (h.details || '').toLowerCase();
        const matchesUser =
          detailsLower.includes(nameLower) ||
          detailsLower.includes(codeLower) ||
          (asset.userName && asset.userName.toLowerCase() === nameLower);

        if (matchesUser) {
          combinedTimeline.push({
            assetId: asset._id,
            assetNo: asset.assetNo || 'AST-N/A',
            deviceType: asset.deviceType || 'Hardware',
            make: asset.make || '',
            model: asset.model || '',
            sr: asset.sr || '',
            action: h.action,
            date: h.date,
            user: h.user,
            details: h.details,
          });
        }
      });
    });

    combinedTimeline.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
      success: true,
      count: combinedTimeline.length,
      data: combinedTimeline,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const employeeExit = async (req, res) => {
  try {
    const { id } = req.params;
    const { exitDate, exitRemarks, workingCondition, assetIds, actorName } = req.body;

    const emp = await findEmployeeByIdentifier(id, { includeName: false });

    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    emp.status = 'Resigned';
    await emp.save();

    // Automatically release any Department HOD assignments held by the departing employee
    const headedDepts = await Department.find({ hodEmployeeId: String(emp._id || emp.id) });
    for (const d of headedDepts) {
      await Department.findByIdAndUpdate(d._id || d.id, {
        hodEmployeeId: null,
        manager: 'Head of Department',
      });
    }

    const escapedName = escapeRegex(emp.name);
    const escapedCode = escapeRegex(emp.employeeId);

    const assetQuery = {
      status: { $in: ['Assigned', 'Under Maintenance'] },
      $or: [
        { userName: { $regex: new RegExp(`^${escapedName}$`, 'i') } },
        { empCode: { $regex: new RegExp(`^${escapedCode}$`, 'i') } },
      ],
    };

    if (Array.isArray(assetIds) && assetIds.length > 0) {
      assetQuery._id = { $in: assetIds };
    }

    const assignedAssets = await Asset.find(assetQuery);
    const effectiveDate = exitDate ? new Date(exitDate) : new Date();
    const formattedDate = effectiveDate.toLocaleDateString('en-GB');
    const cond = workingCondition || 'Good';
    const notes = exitRemarks || 'Recovered to central stock on employee exit/resignation';

    for (const asset of assignedAssets) {
      asset.status = 'Available';
      asset.userName = 'Unassigned';
      asset.empCode = '';
      asset.mailId = '';
      asset.workingCondition = cond;
      asset.assignedDate = null;
      asset.expectedReturnDate = null;
      asset.remarks = `Returned on ${formattedDate} (Offboarding): ${notes}`;

      asset.history.unshift({
        action: 'Returned (Employee Exit)',
        date: effectiveDate,
        user: actorName || 'IT Admin',
        details: `Recovered from ${emp.name} (${emp.employeeId}) upon employee exit. Condition: ${cond}. Remarks: ${notes}`,
      });

      await asset.save();
    }

    await recordAuditLog({
      req,
      action: 'OFFBOARD',
      module: 'Employees',
      recordId: emp._id,
      recordIdentifier: emp.employeeId,
      oldValues: { status: 'Active' },
      newValues: { status: 'Exited' },
      details: `Offboarded ${emp.name} (${emp.employeeId}). Recovered ${assignedAssets.length} hardware asset(s) to stock.`,
    });

    res.status(200).json({
      success: true,
      message: `Employee "${emp.name}" offboarded successfully and ${assignedAssets.length} asset(s) recovered to stock`,
      data: {
        employee: emp,
        recoveredAssetsCount: assignedAssets.length,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ==========================================
// 3. DEPARTMENT CONTROLLERS
// ==========================================

