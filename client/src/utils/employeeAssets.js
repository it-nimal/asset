// Robust helper to find all hardware assets currently assigned to an employee
export function getEmployeeAssets(emp, allAssets = []) {
  if (!emp || !allAssets || allAssets.length === 0) return [];
  const empDbId = emp._id ? String(emp._id) : '';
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
        typeof a.assignedEmployeeId === 'object' && a.assignedEmployeeId._id
          ? String(a.assignedEmployeeId._id)
          : String(a.assignedEmployeeId);

      if (empDbId) {
        return aEmpId === empDbId;
      }
    }

    // If asset is linked to another employee, do not assign it here
    if (a.assignedEmployeeId) {
      return false;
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
