import { Employee } from '../models/Asset.js';
import { normalizeRole } from '../middleware/auth.js';
import { escapeRegex, isNAOrDummy } from './textHelpers.js';
import { resolveUserHodDepartments } from './hodHelpers.js';

const cleanMatchValue = (val) => {
  const s = String(val || '').trim();
  if (!s || isNAOrDummy(s)) return '';
  return s.toLowerCase();
};

/**
 * Resolve all Employee IDs linked to a regular User account (excluding HOD slots).
 */
const resolveUserPersonalEmployeeIds = async (user) => {
  if (!user) return [];
  const conds = [];
  const uEmpId = String(user.employeeId || user.empCode || '').trim();
  const uEmail = cleanMatchValue(user.email);
  const uName = String(user.name || '').trim();

  if (uEmpId && !isNAOrDummy(uEmpId)) {
    const rx = new RegExp(`^${escapeRegex(uEmpId)}$`, 'i');
    conds.push({ employeeId: { $regex: rx } });
    conds.push({ empCode: { $regex: rx } });
  }
  if (uEmail) {
    conds.push({ email: { $regex: new RegExp(`^${escapeRegex(uEmail)}$`, 'i') } });
  }
  if (uName && !isNAOrDummy(uName)) {
    conds.push({ name: { $regex: new RegExp(`^${escapeRegex(uName)}$`, 'i') } });
  }

  if (conds.length === 0) return [];

  const emps = await Employee.find({
    isHodAccount: { $ne: true },
    $or: conds,
  });
  return emps.map((e) => String(e._id || e.id));
};

/**
 * Build a Prisma/Mongo-compatible query filter so each user ONLY sees notifications meant for them.
 * - Super Admin / Admin: sees all notifications (including untargeted legacy records & Admin alerts).
 * - Regular User / HOD: sees only notifications targeted to their personal user/employee identity
 *   OR any department HOD common-asset slot they currently hold.
 */
export const buildNotificationAudienceQuery = async (user) => {
  if (!user) return { id: '__NONE__' };

  const role = normalizeRole(user.role);
  if (role === 'Super Admin' || role === 'Admin') {
    return {};
  }

  const [personalEmpIds, hodDepartments] = await Promise.all([
    resolveUserPersonalEmployeeIds(user),
    resolveUserHodDepartments(user),
  ]);

  const orConditions = [];

  if (user.id || user._id) {
    orConditions.push({ recipientUserId: String(user.id || user._id) });
  }

  const uEmail = cleanMatchValue(user.email);
  if (uEmail) {
    orConditions.push({ recipientEmail: { $regex: new RegExp(`^${escapeRegex(uEmail)}$`, 'i') } });
  }

  const uEmpId = String(user.employeeId || user.empCode || '').trim();
  if (uEmpId && !isNAOrDummy(uEmpId)) {
    orConditions.push({ recipientEmpCode: { $regex: new RegExp(`^${escapeRegex(uEmpId)}$`, 'i') } });
  }

  if (personalEmpIds.length > 0) {
    orConditions.push({ recipientEmployeeId: { $in: personalEmpIds } });
  }

  for (const hd of hodDepartments) {
    if (hd.hodAccountEmployeeId) {
      orConditions.push({ recipientEmployeeId: String(hd.hodAccountEmployeeId) });
    }
    if (hd.hodAccountCode) {
      orConditions.push({ recipientEmpCode: { $regex: new RegExp(`^${escapeRegex(hd.hodAccountCode)}$`, 'i') } });
    }
  }

  if (orConditions.length === 0) {
    return { id: '__NONE__' };
  }

  return { $or: orConditions };
};

/**
 * Check whether a single notification document is visible to the given user.
 */
export const canUserAccessNotification = async (notif, user) => {
  if (!notif || !user) return false;
  const role = normalizeRole(user.role);
  if (role === 'Super Admin' || role === 'Admin') return true;

  const [personalEmpIds, hodDepartments] = await Promise.all([
    resolveUserPersonalEmployeeIds(user),
    resolveUserHodDepartments(user),
  ]);

  const userId = String(user.id || user._id || '');
  if (userId && notif.recipientUserId && String(notif.recipientUserId) === userId) return true;

  const uEmail = cleanMatchValue(user.email);
  if (uEmail && cleanMatchValue(notif.recipientEmail) === uEmail) return true;

  const uEmpId = cleanMatchValue(user.employeeId || user.empCode);
  if (uEmpId && cleanMatchValue(notif.recipientEmpCode) === uEmpId) return true;

  const nEmpId = notif.recipientEmployeeId ? String(notif.recipientEmployeeId) : '';
  if (nEmpId && personalEmpIds.includes(nEmpId)) return true;

  for (const hd of hodDepartments) {
    if (nEmpId && hd.hodAccountEmployeeId && nEmpId === String(hd.hodAccountEmployeeId)) return true;
    if (hd.hodAccountCode && cleanMatchValue(notif.recipientEmpCode) === cleanMatchValue(hd.hodAccountCode)) return true;
  }

  return false;
};
