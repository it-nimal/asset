import { Department, Employee } from '../models/Asset.js';
import { escapeRegex, isNAOrDummy } from './textHelpers.js';

export const HOD_DESIGNATION = 'Department HOD Account';

const cleanMatchValue = (val) => {
  const s = String(val || '').trim();
  if (!s || isNAOrDummy(s)) return '';
  return s.toLowerCase();
};

export const buildHodAccountCode = (dept) => {
  const rawCode = String(dept?.code || dept?.name || 'DEPT')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .trim();
  const base = rawCode || 'DEPT';
  return `HOD-${base}`;
};

export const buildHodAccountName = (dept) => {
  const deptName = String(dept?.name || 'Department').trim();
  return `${deptName} - HOD (Common Assets)`;
};

/**
 * Ensure a Department has a dedicated fixed HOD common-asset Employee slot.
 * Keeps the slot's name/department/location in sync with the Department record.
 */
export const ensureDepartmentHodAccount = async (dept) => {
  if (!dept) return null;
  const deptId = dept._id || dept.id;
  const expectedName = buildHodAccountName(dept);
  const expectedCode = buildHodAccountCode(dept);
  const expectedLocation = dept.location || 'Vitromed';

  let hodAccount = null;

  if (dept.hodAccountEmployeeId) {
    hodAccount = await Employee.findById(dept.hodAccountEmployeeId);
  }

  if (!hodAccount) {
    hodAccount = await Employee.findOne({
      $or: [
        { employeeId: expectedCode },
        { empCode: expectedCode },
        { isHodAccount: true, department: dept.name },
      ],
    });
  }

  if (!hodAccount) {
    // Guarantee unique employeeId if another department somehow shares the normalized code
    let uniqueCode = expectedCode;
    const conflict = await Employee.findOne({ employeeId: uniqueCode });
    if (conflict) {
      uniqueCode = `${expectedCode}-${String(deptId).slice(-4).toUpperCase()}`;
    }

    hodAccount = await Employee.create({
      employeeId: uniqueCode,
      empCode: uniqueCode,
      name: expectedName,
      email: '',
      phone: '',
      department: dept.name,
      designation: HOD_DESIGNATION,
      plant: expectedLocation,
      location: expectedLocation,
      status: 'Active',
      isHodAccount: true,
    });
  } else {
    let changed = false;
    if (!hodAccount.isHodAccount) {
      hodAccount.isHodAccount = true;
      changed = true;
    }
    if (hodAccount.name !== expectedName) {
      hodAccount.name = expectedName;
      changed = true;
    }
    if (hodAccount.department !== dept.name) {
      hodAccount.department = dept.name;
      changed = true;
    }
    if (hodAccount.designation !== HOD_DESIGNATION) {
      hodAccount.designation = HOD_DESIGNATION;
      changed = true;
    }
    if (hodAccount.location !== expectedLocation) {
      hodAccount.location = expectedLocation;
      changed = true;
    }
    if (hodAccount.status !== 'Active') {
      hodAccount.status = 'Active';
      changed = true;
    }
    if (changed) {
      await hodAccount.save();
    }
  }

  const hodAccountId = String(hodAccount._id || hodAccount.id);
  if (String(dept.hodAccountEmployeeId || '') !== hodAccountId) {
    await Department.findByIdAndUpdate(deptId, { hodAccountEmployeeId: hodAccountId });
    dept.hodAccountEmployeeId = hodAccountId;
  }

  return hodAccount;
};

/**
 * Ensure every department in the database has a linked HOD common-asset slot.
 */
export const ensureAllDepartmentHodAccounts = async () => {
  const departments = await Department.find().sort({ name: 1 });
  const result = [];
  for (const dept of departments) {
    const hodAccount = await ensureDepartmentHodAccount(dept);
    result.push({ dept, hodAccount });
  }
  return result;
};

/**
 * Enrich department objects with current HOD person summary and fixed HOD slot summary.
 */
export const enrichDepartmentsWithHod = async (departments = []) => {
  if (!Array.isArray(departments) || departments.length === 0) return [];

  const empIds = new Set();
  for (const d of departments) {
    if (d.hodEmployeeId) empIds.add(String(d.hodEmployeeId));
    if (d.hodAccountEmployeeId) empIds.add(String(d.hodAccountEmployeeId));
  }

  const empMap = new Map();
  if (empIds.size > 0) {
    const emps = await Employee.find({ id: { $in: Array.from(empIds) } });
    for (const e of emps) {
      empMap.set(String(e._id || e.id), e);
    }
  }

  return departments.map((raw) => {
    const d = typeof raw.toObject === 'function' ? raw.toObject() : { ...raw };
    const hodEmp = d.hodEmployeeId ? empMap.get(String(d.hodEmployeeId)) : null;
    const hodAcc = d.hodAccountEmployeeId ? empMap.get(String(d.hodAccountEmployeeId)) : null;

    return {
      ...d,
      hodEmployee: hodEmp
        ? {
            _id: hodEmp._id || hodEmp.id,
            id: String(hodEmp._id || hodEmp.id),
            employeeId: hodEmp.employeeId,
            empCode: hodEmp.empCode || hodEmp.employeeId,
            name: hodEmp.name,
            email: hodEmp.email || '',
            department: hodEmp.department,
            designation: hodEmp.designation || '',
            status: hodEmp.status || 'Active',
          }
        : null,
      hodAccount: hodAcc
        ? {
            _id: hodAcc._id || hodAcc.id,
            id: String(hodAcc._id || hodAcc.id),
            employeeId: hodAcc.employeeId,
            empCode: hodAcc.empCode || hodAcc.employeeId,
            name: hodAcc.name,
            department: hodAcc.department,
            designation: hodAcc.designation || HOD_DESIGNATION,
            isHodAccount: true,
          }
        : null,
    };
  });
};

/**
 * Resolve all departments for which the given User account is currently assigned as HOD.
 * Queries live DB records so swapping an HOD takes effect immediately without re-login.
 */
export const resolveUserHodDepartments = async (user) => {
  if (!user) return [];

  const empConditions = [];
  const uEmpId = String(user.employeeId || user.empCode || '').trim();
  const uEmail = cleanMatchValue(user.email);
  const uName = String(user.name || '').trim();

  if (uEmpId && !isNAOrDummy(uEmpId)) {
    const codeRx = new RegExp(`^${escapeRegex(uEmpId)}$`, 'i');
    empConditions.push({ employeeId: { $regex: codeRx } });
    empConditions.push({ empCode: { $regex: codeRx } });
  }
  if (uEmail) {
    empConditions.push({ email: { $regex: new RegExp(`^${escapeRegex(uEmail)}$`, 'i') } });
  }
  if (uName && !isNAOrDummy(uName)) {
    empConditions.push({ name: { $regex: new RegExp(`^${escapeRegex(uName)}$`, 'i') } });
  }

  if (empConditions.length === 0) return [];

  const matchedEmps = await Employee.find({
    isHodAccount: { $ne: true },
    $or: empConditions,
  });

  if (!matchedEmps || matchedEmps.length === 0) return [];

  const empIds = matchedEmps.map((e) => String(e._id || e.id));
  const depts = await Department.find({ hodEmployeeId: { $in: empIds } }).sort({ name: 1 });
  if (!depts || depts.length === 0) return [];

  const resolved = [];
  for (const dept of depts) {
    const hodAccount = await ensureDepartmentHodAccount(dept);
    if (!hodAccount) continue;
    resolved.push({
      id: String(dept._id || dept.id),
      name: dept.name,
      code: dept.code,
      hodAccountEmployeeId: String(hodAccount._id || hodAccount.id),
      hodAccountCode: hodAccount.employeeId,
      hodAccountName: hodAccount.name,
    });
  }

  return resolved;
};

/**
 * Check if a given asset belongs to one of the user's HOD common-asset slots.
 */
export const classifyAssetForHod = (asset, hodDepartments = []) => {
  if (!asset || !Array.isArray(hodDepartments) || hodDepartments.length === 0) {
    return { isDepartmentCommonAsset: false, commonAssetDepartment: null, hodAccountCode: null };
  }

  const aEmpId = asset.assignedEmployeeId ? String(asset.assignedEmployeeId) : '';
  const aCode = cleanMatchValue(asset.empCode);
  const aName = cleanMatchValue(asset.userName);

  for (const hd of hodDepartments) {
    if (aEmpId && hd.hodAccountEmployeeId && aEmpId === String(hd.hodAccountEmployeeId)) {
      return {
        isDepartmentCommonAsset: true,
        commonAssetDepartment: hd.name,
        hodAccountCode: hd.hodAccountCode,
      };
    }
    if (aCode && hd.hodAccountCode && aCode === cleanMatchValue(hd.hodAccountCode)) {
      return {
        isDepartmentCommonAsset: true,
        commonAssetDepartment: hd.name,
        hodAccountCode: hd.hodAccountCode,
      };
    }
    if (aName && hd.hodAccountName && aName === cleanMatchValue(hd.hodAccountName)) {
      return {
        isDepartmentCommonAsset: true,
        commonAssetDepartment: hd.name,
        hodAccountCode: hd.hodAccountCode,
      };
    }
  }

  return { isDepartmentCommonAsset: false, commonAssetDepartment: null, hodAccountCode: null };
};

/**
 * Build Mongo-style $or conditions matching a user's personal assets AND any HOD common-asset slots.
 */
export const buildAssetOwnerAndHodConditions = (user, hodDepartments = []) => {
  const conditions = [];

  if (user?.email && !isNAOrDummy(user.email)) {
    conditions.push({ mailId: { $regex: new RegExp(`^${escapeRegex(user.email)}$`, 'i') } });
  }
  if (user?.name && !isNAOrDummy(user.name)) {
    conditions.push({ userName: { $regex: new RegExp(`^${escapeRegex(user.name)}$`, 'i') } });
  }
  if (user?.employeeId && !isNAOrDummy(user.employeeId)) {
    conditions.push({ empCode: user.employeeId });
  }

  for (const hd of hodDepartments) {
    if (hd.hodAccountEmployeeId) {
      conditions.push({ assignedEmployeeId: hd.hodAccountEmployeeId });
    }
    if (hd.hodAccountCode) {
      conditions.push({ empCode: { $regex: new RegExp(`^${escapeRegex(hd.hodAccountCode)}$`, 'i') } });
    }
    if (hd.hodAccountName) {
      conditions.push({ userName: { $regex: new RegExp(`^${escapeRegex(hd.hodAccountName)}$`, 'i') } });
    }
  }

  return conditions;
};

/**
 * Check if a user directly owns an asset personally.
 */
export const isPersonalAssetOwner = (asset, user) => {
  if (!asset || !user) return false;
  const uEmail = cleanMatchValue(user.email);
  const uName = cleanMatchValue(user.name);
  const uEmpId = cleanMatchValue(user.employeeId);

  const aMail = cleanMatchValue(asset.mailId);
  const aUser = cleanMatchValue(asset.userName);
  const aCode = cleanMatchValue(asset.empCode);

  if (uEmail && aMail && aMail === uEmail) return true;
  if (uEmpId && aCode && aCode === uEmpId) return true;
  if (uName && aUser && aUser === uName) return true;
  return false;
};

/**
 * Check if a user can view/acknowledge/report issues on an asset (owner OR HOD of its slot).
 */
export const checkAssetUserAccess = (asset, user, hodDepartments = []) => {
  if (isPersonalAssetOwner(asset, user)) {
    return { allowed: true, isCommon: false, departmentName: null };
  }
  const hodInfo = classifyAssetForHod(asset, hodDepartments);
  if (hodInfo.isDepartmentCommonAsset) {
    return { allowed: true, isCommon: true, departmentName: hodInfo.commonAssetDepartment, hodAccountCode: hodInfo.hodAccountCode };
  }
  return { allowed: false, isCommon: false, departmentName: null };
};

/**
 * Check if a transfer's recipient matches any of the user's HOD common-asset slots.
 */
export const classifyTransferForHod = (transfer, hodDepartments = []) => {
  if (!transfer || !Array.isArray(hodDepartments) || hodDepartments.length === 0) {
    return { isDepartmentCommonTransfer: false, commonAssetDepartment: null, hodAccountCode: null };
  }

  const tEmpId = transfer.toEmployeeId ? String(transfer.toEmployeeId) : '';
  const tCode = cleanMatchValue(transfer.toEmpCode);
  const tName = cleanMatchValue(transfer.toEmployeeName);

  for (const hd of hodDepartments) {
    if (tEmpId && hd.hodAccountEmployeeId && tEmpId === String(hd.hodAccountEmployeeId)) {
      return {
        isDepartmentCommonTransfer: true,
        commonAssetDepartment: hd.name,
        hodAccountCode: hd.hodAccountCode,
      };
    }
    if (
      tCode &&
      hd.hodAccountCode &&
      (tCode === cleanMatchValue(hd.hodAccountCode) || cleanMatchValue(tEmpId) === cleanMatchValue(hd.hodAccountCode))
    ) {
      return {
        isDepartmentCommonTransfer: true,
        commonAssetDepartment: hd.name,
        hodAccountCode: hd.hodAccountCode,
      };
    }
    if (tName && hd.hodAccountName && tName === cleanMatchValue(hd.hodAccountName)) {
      return {
        isDepartmentCommonTransfer: true,
        commonAssetDepartment: hd.name,
        hodAccountCode: hd.hodAccountCode,
      };
    }
  }

  return { isDepartmentCommonTransfer: false, commonAssetDepartment: null, hodAccountCode: null };
};

/**
 * Build Mongo-style $or conditions for transfers addressed to user OR their HOD slots.
 */
export const buildTransferRecipientAndHodConditions = (user, hodDepartments = []) => {
  const conditions = [];
  const uEmail = cleanMatchValue(user?.email);
  const uEmpId = cleanMatchValue(user?.employeeId);
  const uName = String(user?.name || '').trim();

  if (uEmail) {
    conditions.push({ toEmail: { $regex: new RegExp(`^${escapeRegex(uEmail)}$`, 'i') } });
  }
  if (uEmpId) {
    const codeRegex = new RegExp(`^${escapeRegex(uEmpId)}$`, 'i');
    conditions.push({ toEmpCode: { $regex: codeRegex } });
    conditions.push({ toEmployeeId: { $regex: codeRegex } });
  }
  if (uName && !isNAOrDummy(uName)) {
    conditions.push({ toEmployeeName: { $regex: new RegExp(`^${escapeRegex(uName)}$`, 'i') } });
  }

  for (const hd of hodDepartments) {
    if (hd.hodAccountEmployeeId) {
      conditions.push({ toEmployeeId: hd.hodAccountEmployeeId });
    }
    if (hd.hodAccountCode) {
      const codeRegex = new RegExp(`^${escapeRegex(hd.hodAccountCode)}$`, 'i');
      conditions.push({ toEmpCode: { $regex: codeRegex } });
      conditions.push({ toEmployeeId: { $regex: codeRegex } });
    }
    if (hd.hodAccountName) {
      conditions.push({ toEmployeeName: { $regex: new RegExp(`^${escapeRegex(hd.hodAccountName)}$`, 'i') } });
    }
  }

  return conditions;
};
