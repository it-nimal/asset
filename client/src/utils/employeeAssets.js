const PLACEHOLDER_VALUES = new Set(['unassigned', 'n/a', 'na', 'n\\a', 'none', 'nil', '-', '--', 'null']);

const isPlaceholderValue = (val) => {
  const s = String(val || '').trim().toLowerCase();
  return !s || PLACEHOLDER_VALUES.has(s);
};

// Resolve a full or partial custodian object to the canonical Employee record
// Priority: DB id -> non-placeholder employeeId/empCode -> non-placeholder name -> valid email (never "N/A")
export function resolveCanonicalEmployee(empOrPartial, allEmployees = []) {
  if (!empOrPartial) return empOrPartial;
  const list = Array.isArray(allEmployees) ? allEmployees : [];
  if (list.length === 0) return empOrPartial;

  const rawId = empOrPartial._id || empOrPartial.id;
  if (rawId) {
    const byId = list.find((e) => e._id === rawId || e.id === rawId);
    if (byId) return byId;
  }

  const rawCode = String(empOrPartial.employeeId || empOrPartial.empCode || '').trim().toLowerCase();
  if (!isPlaceholderValue(rawCode)) {
    const byCode = list.find(
      (e) =>
        (e.employeeId || '').trim().toLowerCase() === rawCode ||
        (e.empCode || '').trim().toLowerCase() === rawCode
    );
    if (byCode) return byCode;
  }

  const rawName = String(empOrPartial.name || '').trim().toLowerCase();
  if (!isPlaceholderValue(rawName)) {
    const byName = list.find((e) => (e.name || '').trim().toLowerCase() === rawName);
    if (byName) return byName;
  }

  const rawEmail = String(empOrPartial.email || '').trim().toLowerCase();
  if (!isPlaceholderValue(rawEmail) && rawEmail.includes('@')) {
    const byEmail = list.find((e) => {
      const eEmail = (e.email || '').trim().toLowerCase();
      return !isPlaceholderValue(eEmail) && eEmail === rawEmail;
    });
    if (byEmail) return byEmail;
  }

  return null;
}

// Robust helper to find all hardware assets currently assigned to an employee
export function getEmployeeAssets(emp, allAssets = []) {
  if (!emp || !allAssets || allAssets.length === 0) return [];
  const empDbId = emp._id ? String(emp._id) : (emp.id ? String(emp.id) : '');
  const empCode = (emp.employeeId || emp.empCode || '').trim().toLowerCase();
  const empName = (emp.name || '').trim().toLowerCase();

  const isNA = (val) => !val || ['unassigned', 'n/a', 'na', 'none', '-', 'null'].includes(val);
  const normEmpCode = empCode && !isNA(empCode) ? empCode.replace(/[^a-z0-9]/g, '') : '';
  const normEmpName = empName && !isNA(empName) ? empName.replace(/[^a-z0-9]/g, '') : '';

  return allAssets.filter((a) => {
    const aStatus = (a.status || '').trim().toLowerCase();
    if (aStatus === 'available' || aStatus === 'retired' || aStatus === 'disposed') {
      return false;
    }

    // 1. Primary Authority: Direct relational link by assignedEmployeeId
    if (a.assignedEmployeeId) {
      const aEmpId =
        typeof a.assignedEmployeeId === 'object' && (a.assignedEmployeeId._id || a.assignedEmployeeId.id)
          ? String(a.assignedEmployeeId._id || a.assignedEmployeeId.id)
          : String(a.assignedEmployeeId);

      if (empDbId) {
        return aEmpId === empDbId;
      }
      // If emp lacks a DB id (partial custodian object from table row), fall through to empCode/name match
    }

    // 2. Fallback for unlinked legacy assets: Exact Employee Code match
    const aCode = (a.empCode || '').trim().toLowerCase();
    if (normEmpCode && aCode && !isNA(aCode)) {
      const normACode = aCode.replace(/[^a-z0-9]/g, '');
      if (normEmpCode === normACode) return true;
    }

    // 3. Fallback for unlinked legacy assets: Exact Full Name match
    const aUser = (a.userName || '').trim().toLowerCase();
    if (normEmpName && aUser && !isNA(aUser)) {
      const normAUser = aUser.replace(/[^a-z0-9]/g, '');
      if (normEmpName === normAUser) return true;
    }

    return false;
  });
}
