import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Edit3,
  Trash2,
  ShieldCheck,
  UserPlus,
  UserX,
  Search,
  Boxes,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';
import { normalizeDepartmentName } from '../../utils/format';

export default function DepartmentListTab({ departments = [], employees = [], assets = [], onSuccess }) {
  const toast = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [deptToEdit, setDeptToEdit] = useState(null);
  const [deptToDelete, setDeptToDelete] = useState(null);
  const [deptForHod, setDeptForHod] = useState(null);
  const [hodSearch, setHodSearch] = useState('');
  const [selectedHodEmpId, setSelectedHodEmpId] = useState('');
  const [loading, setLoading] = useState(false);
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');

  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [assets]);

  // Real active staff members eligible to hold an HOD position (excludes HOD slots & resigned/inactive staff)
  const eligibleHodEmployees = useMemo(() => {
    return employees.filter(
      (e) =>
        !e.isHodAccount &&
        e.designation !== 'Department HOD Account' &&
        e.status !== 'Resigned' &&
        e.status !== 'Inactive'
    );
  }, [employees]);

  const filteredHodCandidates = useMemo(() => {
    const q = hodSearch.trim().toLowerCase();
    const list = eligibleHodEmployees.filter((e) => {
      if (!q) return true;
      return (
        (e.name || '').toLowerCase().includes(q) ||
        (e.employeeId || '').toLowerCase().includes(q) ||
        (e.email || '').toLowerCase().includes(q) ||
        (e.department || '').toLowerCase().includes(q)
      );
    });
    // Sort employees from the selected department first for convenience
    if (deptForHod) {
      const deptNorm = normalizeDepartmentName(deptForHod.name).toLowerCase();
      return [...list].sort((a, b) => {
        const aSame = normalizeDepartmentName(a.department).toLowerCase() === deptNorm ? 0 : 1;
        const bSame = normalizeDepartmentName(b.department).toLowerCase() === deptNorm ? 0 : 1;
        if (aSame !== bSame) return aSame - bSame;
        return (a.name || '').localeCompare(b.name || '');
      });
    }
    return list;
  }, [eligibleHodEmployees, hodSearch, deptForHod]);

  // Precompute common assets count per HOD slot id / code
  const hodCommonAssetsCountMap = useMemo(() => {
    const map = new Map();
    const slotIds = new Set();
    const slotCodes = new Map();

    employees.forEach((e) => {
      if (e.isHodAccount || e.designation === 'Department HOD Account') {
        const id = String(e._id || e.id || '');
        if (id) slotIds.add(id);
        if (e.employeeId) slotCodes.set(e.employeeId.toLowerCase(), id);
      }
    });

    assets.forEach((a) => {
      if (deviceTypeFilter !== 'All' && (a.deviceType || '').trim() !== deviceTypeFilter) return;
      const aStatus = (a.status || '').toLowerCase();
      if (aStatus === 'available' || aStatus === 'retired' || aStatus === 'disposed') return;

      const assignedId = a.assignedEmployeeId ? String(a.assignedEmployeeId) : '';
      const codeKey = (a.empCode || '').trim().toLowerCase();
      let matchedSlotId = '';
      if (assignedId && slotIds.has(assignedId)) {
        matchedSlotId = assignedId;
      } else if (codeKey && slotCodes.has(codeKey)) {
        matchedSlotId = slotCodes.get(codeKey);
      } else if (a.isDepartmentCommonAsset && a.hodAccountCode && slotCodes.has(a.hodAccountCode.toLowerCase())) {
        matchedSlotId = slotCodes.get(a.hodAccountCode.toLowerCase());
      }

      if (matchedSlotId) {
        map.set(matchedSlotId, (map.get(matchedSlotId) || 0) + 1);
      }
    });
    return map;
  }, [assets, employees, deviceTypeFilter]);

  const [localDepartments, setLocalDepartments] = useState(departments);
  React.useEffect(() => {
    setLocalDepartments(departments);
  }, [departments]);

  const [form, setForm] = useState({
    name: '',
    code: '',
    manager: '',
    location: 'Vitromed',
  });

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Department name and code are required');
      return;
    }
    setLoading(true);
    try {
      if (deptToEdit) {
        const res = await api.updateDepartment(deptToEdit._id, form);
        if (res?.data) {
          const updatedId = String(res.data._id || res.data.id);
          setLocalDepartments((prev) =>
            prev.map((d) => (String(d._id || d.id) === updatedId ? res.data : d))
          );
        }
        toast.success('Department updated successfully');
      } else {
        const res = await api.createDepartment(form);
        if (res?.data) {
          setLocalDepartments((prev) => [...prev, res.data].sort((a, b) => (a.name || '').localeCompare(b.name || '')));
        }
        toast.success('Department & HOD common-asset account created successfully');
      }
      setShowAddModal(false);
      setDeptToEdit(null);
      setForm({ name: '', code: '', manager: '', location: 'Vitromed' });
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message || 'Failed to save department');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await api.deleteDepartment(id);
      setLocalDepartments((prev) => prev.filter((d) => String(d._id || d.id) !== String(id)));
      toast.success('Department removed successfully');
      setDeptToDelete(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message || 'Failed to delete department');
    } finally {
      setLoading(false);
    }
  };

  const openHodModal = (dept) => {
    setDeptForHod(dept);
    setSelectedHodEmpId(dept.hodEmployeeId || dept.hodEmployee?.id || '');
    setHodSearch('');
  };

  const handleSaveHod = async (employeeIdOverride) => {
    if (!deptForHod) return;
    const empIdToSave = employeeIdOverride !== undefined ? employeeIdOverride : selectedHodEmpId;
    setLoading(true);
    try {
      const res = await api.assignDepartmentHod(deptForHod._id || deptForHod.id, empIdToSave || null);
      if (res?.data) {
        const updatedId = String(res.data._id || res.data.id);
        setLocalDepartments((prev) =>
          prev.map((d) => (String(d._id || d.id) === updatedId ? res.data : d))
        );
      }
      toast.success(res?.message || 'Department HOD updated successfully');
      setDeptForHod(null);
      setSelectedHodEmpId('');
      setHodSearch('');
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message || 'Failed to assign HOD');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Departments Directory
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: 0 }}>
            Manage divisions, fixed HOD common-asset accounts, and assign or swap who currently holds each HOD position.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <select
            value={deviceTypeFilter}
            onChange={(e) => setDeviceTypeFilter(e.target.value)}
            className="form-select"
            style={{ height: '36px', fontSize: '0.8rem', width: 'auto' }}
            aria-label="Filter department assets by Device Type"
          >
            <option value="All">All Device Types</option>
            {deviceTypeOptions.map((dt) => (
              <option key={dt} value={dt}>
                {dt}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setDeptToEdit(null);
              setForm({ name: '', code: '', manager: '', location: 'Vitromed' });
              setShowAddModal(true);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <Plus size={16} />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {localDepartments.map((dept) => {
          const targetDept = normalizeDepartmentName(dept.name).toLowerCase();
          const deptEmps = employees.filter(
            (e) =>
              !e.isHodAccount &&
              e.designation !== 'Department HOD Account' &&
              normalizeDepartmentName(e.department).toLowerCase() === targetDept
          );
          const deptAssets = assets.filter(
            (a) =>
              normalizeDepartmentName(a.department).toLowerCase() === targetDept &&
              (deviceTypeFilter === 'All' || (a.deviceType || '').trim() === deviceTypeFilter)
          );
          const hodSlotId = String(dept.hodAccountEmployeeId || dept.hodAccount?.id || '');
          const commonCount = hodSlotId ? (hodCommonAssetsCountMap.get(hodSlotId) || 0) : 0;
          const hodEmp = dept.hodEmployee || null;

          return (
            <div key={dept._id || dept.code} className="card card-hoverable" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6366f1',
                      flexShrink: 0,
                    }}
                  >
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                      {dept.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.15rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Code: {dept.code}</span>
                      {dept.hodAccount?.employeeId && (
                        <span
                          className="font-mono"
                          style={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            padding: '0.1rem 0.4rem',
                            borderRadius: '4px',
                            backgroundColor: 'rgba(139, 92, 246, 0.12)',
                            color: '#7c3aed',
                          }}
                          title={`Assign common department assets to "${dept.hodAccount.name}"`}
                        >
                          {dept.hodAccount.employeeId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-icon btn-ghost"
                    onClick={() => {
                      setDeptToEdit(dept);
                      setForm({
                        name: dept.name,
                        code: dept.code,
                        manager: dept.manager || '',
                        location: dept.location || 'Vitromed',
                      });
                      setShowAddModal(true);
                    }}
                    title="Edit Department"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-ghost"
                    onClick={() => setDeptToDelete(dept)}
                    title="Delete Department"
                    style={{ color: '#ef4444' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
                <div style={{ backgroundColor: 'var(--bg-surface-raised)', padding: '0.6rem', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Staff</div>
                  <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>{deptEmps.length}</div>
                </div>
                <div style={{ backgroundColor: 'var(--bg-surface-raised)', padding: '0.6rem', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>All Assets</div>
                  <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#0284c7' }}>{deptAssets.length}</div>
                </div>
                <div style={{ backgroundColor: 'rgba(139, 92, 246, 0.08)', padding: '0.6rem', borderRadius: '6px', border: '1px solid rgba(139, 92, 246, 0.18)' }}>
                  <div style={{ fontSize: '0.68rem', color: '#7c3aed', fontWeight: 600 }}>Common</div>
                  <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#7c3aed' }}>{commonCount}</div>
                </div>
              </div>

              {/* Current HOD Position Assignment Box */}
              <div
                style={{
                  backgroundColor: 'var(--bg-surface-raised)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '0.7rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <ShieldCheck size={12} color={hodEmp ? '#16a34a' : 'var(--text-faint)'} />
                    <span>Department HOD</span>
                  </div>
                  {hodEmp ? (
                    <div style={{ marginTop: '0.18rem' }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {hodEmp.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {hodEmp.employeeId}{hodEmp.email ? ` • ${hodEmp.email}` : ''}
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-faint)', marginTop: '0.18rem' }}>
                      Not assigned yet
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={() => openHodModal(dept)}
                  style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <UserPlus size={12} />
                  <span>{hodEmp ? 'Change' : 'Assign'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Department Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{deptToEdit ? 'Edit Department' : 'Add New Department'}</h3>
              <button type="button" className="btn btn-ghost btn-icon btn-xs" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateOrUpdate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="form-group">
                  <label className="form-label">Department Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Information Technology"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department Code *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. IT"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department Manager Label</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.manager}
                    onChange={(e) => setForm({ ...form, manager: e.target.value })}
                    placeholder="e.g. Head of Department"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Plant / Location</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Vitromed"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                  {loading ? 'Saving...' : deptToEdit ? 'Update Department' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign / Change HOD Modal */}
      {deptForHod && (
        <div className="modal-overlay" onClick={() => setDeptForHod(null)}>
          <div className="modal-content" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0 }}>Assign HOD — {deptForHod.name}</h3>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Common-asset slot: <span className="font-mono" style={{ fontWeight: 700, color: '#7c3aed' }}>{deptForHod.hodAccount?.employeeId || `HOD-${deptForHod.code}`}</span>
                </div>
              </div>
              <button type="button" className="btn btn-ghost btn-icon btn-xs" onClick={() => setDeptForHod(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--text-secondary)',
                  backgroundColor: 'rgba(139, 92, 246, 0.08)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '8px',
                  padding: '0.65rem 0.85rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                }}
              >
                <Boxes size={16} color="#7c3aed" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Assigning or swapping the HOD switches management access to all <strong>{deptForHod.name}</strong> common assets immediately — hardware stays attached to the fixed HOD slot with no reassignment needed.
                </span>
              </div>

              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '2rem', fontSize: '0.82rem' }}
                  placeholder="Search employee by name, ID, email, or department..."
                  value={hodSearch}
                  onChange={(e) => setHodSearch(e.target.value)}
                />
              </div>

              <div
                style={{
                  maxHeight: '260px',
                  overflowY: 'auto',
                  border: '1px solid var(--border-default)',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {filteredHodCandidates.length === 0 ? (
                  <div style={{ padding: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    No matching active employees found.
                  </div>
                ) : (
                  filteredHodCandidates.slice(0, 60).map((emp) => {
                    const empId = String(emp._id || emp.id);
                    const isSelected = String(selectedHodEmpId) === empId;
                    const isSameDept =
                      normalizeDepartmentName(emp.department).toLowerCase() ===
                      normalizeDepartmentName(deptForHod.name).toLowerCase();
                    return (
                      <button
                        key={empId}
                        type="button"
                        onClick={() => setSelectedHodEmpId(empId)}
                        style={{
                          textAlign: 'left',
                          padding: '0.65rem 0.85rem',
                          border: 'none',
                          borderBottom: '1px solid var(--border-subtle)',
                          backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span>{emp.name}</span>
                            {isSameDept && (
                              <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '0.08rem 0.35rem', borderRadius: '4px', backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                                Same Dept
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {emp.employeeId} • {emp.department || 'General'}{emp.email ? ` • ${emp.email}` : ''}
                          </div>
                        </div>
                        {isSelected && <ShieldCheck size={16} color="#6366f1" style={{ flexShrink: 0 }} />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                {deptForHod.hodEmployee && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#ef4444' }}
                    disabled={loading}
                    onClick={() => handleSaveHod(null)}
                  >
                    <UserX size={14} />
                    <span>Clear HOD</span>
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDeptForHod(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={loading || !selectedHodEmpId}
                  onClick={() => handleSaveHod()}
                >
                  {loading ? 'Saving...' : 'Save HOD Assignment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Department Confirm Modal */}
      {deptToDelete && (
        <div className="modal-overlay" onClick={() => setDeptToDelete(null)}>
          <div className="modal-content" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Department</h3>
              <button type="button" className="btn btn-ghost btn-icon btn-xs" onClick={() => setDeptToDelete(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Are you sure you want to delete <strong>{deptToDelete.name}</strong>?
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDeptToDelete(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ backgroundColor: '#ef4444', borderColor: '#ef4444' }}
                disabled={loading}
                onClick={() => handleDelete(deptToDelete._id || deptToDelete.id)}
              >
                {loading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
