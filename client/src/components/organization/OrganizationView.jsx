import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Mail,
  Phone,
  Search,
  Laptop,
  Plus,
  Edit3,
  Trash2,
  X,
  IdCard,
  LayoutGrid,
  List,
  Upload, ArrowUpDown, ArrowUp, ArrowDown,
  Eye,
} from 'lucide-react';
import BulkAddEmployeesModal from './BulkAddEmployeesModal';
import EmployeeProfileModal from './EmployeeProfileModal';
import DepartmentListTab from './DepartmentListTab';
import LocationListTab from './LocationListTab';
import VendorListTab from './VendorListTab';
import { AssignEmployeeIdModal, AddEmployeeModal, DeleteEmployeeModal } from './EmployeeModals';

import { getEmployeeAssets } from '../../utils/employeeAssets';
import { normalizeDepartmentName } from '../../utils/format';
import { compareSortValues } from '../../utils/tableSort';

export default function OrganizationView({
  type = 'employees',
  employees = [],
  departments = [],
  locations = [],
  vendors = [],
  assets = [],
  globalSearch = '',
  onSuccess,
  onViewAsset,
  onAssign,
  onTransfer,
  onReturn,
  initialOpenBulkModal = false,
}) {
  const [searchTerm, setSearchTerm] = useState(globalSearch || '');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fleetFilter, setFleetFilter] = useState('All');
  const [accountTypeFilter, setAccountTypeFilter] = useState('All');
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    if (globalSearch !== undefined) setSearchTerm(globalSearch);
  }, [globalSearch]);

  // Modals state
  const [selectedEmpForId, setSelectedEmpForId] = useState(null);
  const [selectedEmpForAssetList, setSelectedEmpForAssetList] = useState(null);
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [showBulkAddModal, setShowBulkAddModal] = useState(Boolean(initialOpenBulkModal));
  const [empToDelete, setEmpToDelete] = useState(null);

  useEffect(() => {
    if (initialOpenBulkModal) setShowBulkAddModal(true);
  }, [initialOpenBulkModal]);

  // Precompute employee -> assigned assets map once (O(E + A)) instead of scanning per card/filter
  const employeeAssetsMap = useMemo(() => {
    const map = new Map();
    employees.forEach((e) => {
      const key = e._id || e.employeeId || e.name;
      if (key) map.set(key, getEmployeeAssets(e, assets));
    });
    return map;
  }, [employees, assets]);

  // Filtered employees list
  const filteredEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return employees.filter((e) => {
      const empAssets = employeeAssetsMap.get(e._id || e.employeeId || e.name) || [];
      const assignedCount = empAssets.length;

      const matchesSearch =
        !q ||
        (e.name || '').toLowerCase().includes(q) ||
        (e.employeeId || '').toLowerCase().includes(q) ||
        (e.department || '').toLowerCase().includes(q) ||
        (e.email || '').toLowerCase().includes(q) ||
        (e.designation || '').toLowerCase().includes(q) ||
        empAssets.some((a) =>
          (a.assetNo || '').toLowerCase().includes(q) ||
          (a.sr || '').toLowerCase().includes(q) ||
          (a.make || '').toLowerCase().includes(q) ||
          (a.model || '').toLowerCase().includes(q)
        );

      const matchesDept =
        departmentFilter === 'All' ||
        normalizeDepartmentName(e.department).toLowerCase() === normalizeDepartmentName(departmentFilter).toLowerCase();
      const matchesStatus = statusFilter === 'All' || (e.status || 'Active') === statusFilter;
      const matchesFleet =
        fleetFilter === 'All' ||
        (fleetFilter === 'With Hardware' && assignedCount > 0) ||
        (fleetFilter === 'No Hardware' && assignedCount === 0);
      const isHodSlot = Boolean(e.isHodAccount || e.designation === 'Department HOD Account');
      const matchesAccountType =
        accountTypeFilter === 'All' ||
        (accountTypeFilter === 'Staff' && !isHodSlot) ||
        (accountTypeFilter === 'HOD' && isHodSlot);
      const matchesDeviceType =
        deviceTypeFilter === 'All' ||
        empAssets.some((a) => (a.deviceType || '').trim() === deviceTypeFilter);

      return matchesSearch && matchesDept && matchesStatus && matchesFleet && matchesAccountType && matchesDeviceType;
    });
  }, [employees, employeeAssetsMap, searchTerm, departmentFilter, statusFilter, fleetFilter, accountTypeFilter, deviceTypeFilter]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(field === 'hardwareCount' ? 'desc' : 'asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown size={12} color="var(--text-faint)" />;
    return sortOrder === 'asc' ? <ArrowUp size={12} color="#38bdf8" /> : <ArrowDown size={12} color="#38bdf8" />;
  };

  const sortedEmployees = useMemo(() => {
    const getSortValue = (e) => {
      if (sortBy === 'hardwareCount') {
        return (employeeAssetsMap.get(e._id || e.employeeId || e.name) || []).length;
      }
      if (sortBy === 'department') return normalizeDepartmentName(e.department);
      if (sortBy === 'designation') return e.designation || 'Staff';
      if (sortBy === 'status') return e.status || 'Active';
      return e[sortBy] ?? '';
    };
    return [...filteredEmployees].sort((a, b) => compareSortValues(getSortValue(a), getSortValue(b), sortOrder));
  }, [filteredEmployees, employeeAssetsMap, sortBy, sortOrder]);

  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [assets]);

  const totalEmployees = employees.length;
  const withHardwareCount = useMemo(
    () => employees.filter((e) => (employeeAssetsMap.get(e._id || e.employeeId || e.name) || []).length > 0).length,
    [employees, employeeAssetsMap]
  );
  const withIdCount = useMemo(() => employees.filter((e) => Boolean(e.employeeId && e.employeeId.trim())).length, [employees]);

  const deptList = useMemo(() => {
    const fromDepts = departments.map((d) => normalizeDepartmentName(d.name)).filter(Boolean);
    return Array.from(new Set(fromDepts)).sort();
  }, [departments]);

  return (
    <div className="page-container">
      {/* 1. EMPLOYEES DIRECTORY */}
      {type === 'employees' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Employees Directory</h1>
                <span className="badge badge-info">{totalEmployees} Staff Members</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.35rem', marginBottom: 0 }}>
                Manage staff identification IDs, custodian profiles, and hardware assignments.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setShowBulkAddModal(true)} className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Upload size={15} /> <span>+ Bulk Add Users</span>
              </button>
              <button type="button" onClick={() => setShowAddEmpModal(true)} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Plus size={16} /> <span>+ Add Single Employee</span>
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="card" style={{ padding: '0.9rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Staff</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{totalEmployees}</div>
              </div>
            </div>

            <div className="card" style={{ padding: '0.9rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IdCard size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>IDs Assigned</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#38bdf8' }}>{withIdCount} / {totalEmployees}</div>
              </div>
            </div>

            <div className="card" style={{ padding: '0.9rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Laptop size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Hardware Custody</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399' }}>{withHardwareCount} Staff</div>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="card" style={{ padding: '0.85rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
              <input
                type="text"
                placeholder="Search staff by name, employee ID, email, designation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '2rem', height: '36px', fontSize: '0.82rem' }}
              />
              {searchTerm && (
                <button type="button" onClick={() => setSearchTerm('')} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }}>
                  <X size={14} />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className="form-select" style={{ height: '36px', fontSize: '0.8rem' }}>
                <option value="All">All Departments ({deptList.length})</option>
                {deptList.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>

              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select" style={{ height: '36px', fontSize: '0.8rem' }}>
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Resigned">Resigned</option>
              </select>

              <select value={fleetFilter} onChange={(e) => setFleetFilter(e.target.value)} className="form-select" style={{ height: '36px', fontSize: '0.8rem' }}>
                <option value="All">All Hardware</option>
                <option value="With Hardware">With Hardware ({withHardwareCount})</option>
                <option value="No Hardware">No Hardware ({totalEmployees - withHardwareCount})</option>
              </select>

              <select value={accountTypeFilter} onChange={(e) => setAccountTypeFilter(e.target.value)} className="form-select" style={{ height: '36px', fontSize: '0.8rem' }} aria-label="Filter by account type">
                <option value="All">All Accounts</option>
                <option value="Staff">Staff Only</option>
                <option value="HOD">HOD Common Slots</option>
              </select>

              <select
                value={deviceTypeFilter}
                onChange={(e) => setDeviceTypeFilter(e.target.value)}
                className="form-select"
                style={{ height: '36px', fontSize: '0.8rem' }}
                aria-label="Filter by Device Type"
              >
                <option value="All">All Device Types</option>
                {deviceTypeOptions.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>

              {/* <select
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split(':');
                  setSortBy(field);
                  setSortOrder(order);
                }}
                className="form-select"
                style={{ height: '36px', fontSize: '0.8rem' }}
                aria-label="Sort Employees"
              >
                <option value="name:asc">Sort: Name (A–Z)</option>
                <option value="name:desc">Sort: Name (Z–A)</option>
                <option value="employeeId:asc">Sort: Emp ID (Asc)</option>
                <option value="employeeId:desc">Sort: Emp ID (Desc)</option>
                <option value="department:asc">Sort: Department (A–Z)</option>
                <option value="hardwareCount:desc">Sort: Hardware (High–Low)</option>
                <option value="hardwareCount:asc">Sort: Hardware (Low–High)</option>
              </select> */}

              <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-surface-raised)', padding: '2px', borderRadius: '6px', border: '1px solid var(--border-default)' }}>
                <button type="button" onClick={() => setViewMode('grid')} className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '0.35rem 0.65rem' }}>
                  <LayoutGrid size={14} /> Cards
                </button>
                <button type="button" onClick={() => setViewMode('table')} className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '0.35rem 0.65rem' }}>
                  <List size={14} /> Table
                </button>
              </div>
            </div>
          </div>

          {/* Employee Directory Display */}
          {viewMode === 'grid' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
              {sortedEmployees.map((emp) => {
                const assignedAssets = employeeAssetsMap.get(emp._id || emp.employeeId || emp.name) || [];
                const assignedCount = assignedAssets.length;
                const isHodSlot = Boolean(emp.isHodAccount || emp.designation === 'Department HOD Account');
                return (
                  <div key={emp._id || emp.employeeId} className="card card-hoverable" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderColor: isHodSlot ? 'rgba(139, 92, 246, 0.35)' : undefined }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: isHodSlot ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'linear-gradient(135deg, #6366f1, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, flexShrink: 0 }}>
                            {isHodSlot ? 'H' : (emp.name || 'E').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>{emp.name}</h3>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                              <span>{emp.designation || 'Staff'} • {emp.department}</span>
                              {isHodSlot && (
                                <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '0.08rem 0.38rem', borderRadius: '4px', backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#7c3aed' }}>
                                  HOD Common Slot
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className={`badge ${emp.status === 'Active' ? 'badge-available' : 'badge-maintenance'}`}>{emp.status || 'Active'}</span>
                      </div>

                      <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><IdCard size={13} /> ID: <strong style={{ color: 'var(--text-primary)' }}>{emp.employeeId || 'N/A'}</strong></div>
                        {emp.email && <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Mail size={13} /> {emp.email}</div>}
                        {emp.phone && <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Phone size={13} /> {emp.phone}</div>}
                      </div>

                      <div style={{ marginTop: '0.85rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Assigned Devices:</span>
                        <span className="badge badge-info">{assignedCount} Devices</span>
                      </div>
                    </div>

                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.45rem' }}>
                      <button type="button" onClick={() => setSelectedEmpForAssetList(emp)} className="btn btn-outline btn-xs" style={{ flex: 1 }}>
                        <Eye size={13} /> View Profile
                      </button>
                      <button type="button" onClick={() => setSelectedEmpForId(emp)} className="btn btn-ghost btn-icon btn-xs" title="Edit Profile">
                        <Edit3 size={14} />
                      </button>
                      {!isHodSlot && (
                        <button type="button" onClick={() => setEmpToDelete(emp)} className="btn btn-ghost btn-icon btn-xs" style={{ color: '#ef4444' }} title="Delete Employee">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                    <th onClick={() => handleSort('employeeId')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Employee ID</span>
                        {getSortIcon('employeeId')}
                      </div>
                    </th>
                    <th onClick={() => handleSort('name')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Staff Name</span>
                        {getSortIcon('name')}
                      </div>
                    </th>
                    <th onClick={() => handleSort('department')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Department</span>
                        {getSortIcon('department')}
                      </div>
                    </th>
                    <th onClick={() => handleSort('designation')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Designation</span>
                        {getSortIcon('designation')}
                      </div>
                    </th>
                    <th onClick={() => handleSort('email')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Email</span>
                        {getSortIcon('email')}
                      </div>
                    </th>
                    <th onClick={() => handleSort('status')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Status</span>
                        {getSortIcon('status')}
                      </div>
                    </th>
                    <th onClick={() => handleSort('hardwareCount')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Hardware</span>
                        {getSortIcon('hardwareCount')}
                      </div>
                    </th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEmployees.map((emp, idx) => {
                    const assignedAssets = employeeAssetsMap.get(emp._id || emp.employeeId || emp.name) || [];
                    const isHodSlot = Boolean(emp.isHodAccount || emp.designation === 'Department HOD Account');
                    return (
                      <tr key={emp._id || emp.employeeId}>
                        <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>{idx + 1}</td>
                        <td><strong style={{ fontFamily: 'monospace' }}>{emp.employeeId || 'N/A'}</strong></td>
                        <td>
                          <strong>{emp.name}</strong>
                          {isHodSlot && (
                            <span style={{ marginLeft: '0.4rem', fontSize: '0.62rem', fontWeight: 700, padding: '0.08rem 0.35rem', borderRadius: '4px', backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#7c3aed' }}>
                              HOD Slot
                            </span>
                          )}
                        </td>
                        <td>{emp.department}</td>
                        <td>{emp.designation || 'Staff'}</td>
                        <td>{emp.email || '—'}</td>
                        <td><span className={`badge ${emp.status === 'Active' ? 'badge-available' : 'badge-maintenance'}`}>{emp.status || 'Active'}</span></td>
                        <td><span className="badge badge-info">{assignedAssets.length} Devices</span></td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                            <button type="button" onClick={() => setSelectedEmpForAssetList(emp)} className="btn btn-ghost btn-icon btn-xs" title="View Profile"><Eye size={14} /></button>
                            <button type="button" onClick={() => setSelectedEmpForId(emp)} className="btn btn-ghost btn-icon btn-xs" title="Edit"><Edit3 size={14} /></button>
                            {!isHodSlot && (
                              <button type="button" onClick={() => setEmpToDelete(emp)} className="btn btn-ghost btn-icon btn-xs" style={{ color: '#ef4444' }} title="Delete"><Trash2 size={14} /></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 2. DEPARTMENTS TAB */}
      {type === 'departments' && (
        <DepartmentListTab departments={departments} employees={employees} assets={assets} onSuccess={onSuccess} />
      )}

      {/* 3. LOCATIONS TAB */}
      {type === 'locations' && (
        <LocationListTab locations={locations} assets={assets} onSuccess={onSuccess} />
      )}

      {/* 4. VENDORS TAB */}
      {type === 'vendors' && (
        <VendorListTab vendors={vendors} assets={assets} onSuccess={onSuccess} />
      )}

      {/* MODALS */}
      {selectedEmpForId && (
        <AssignEmployeeIdModal employee={selectedEmpForId} departments={departments} locations={locations} onClose={() => setSelectedEmpForId(null)} onSuccess={onSuccess} />
      )}

      {showAddEmpModal && (
        <AddEmployeeModal departments={departments} locations={locations} employees={employees} onClose={() => setShowAddEmpModal(false)} onSuccess={onSuccess} />
      )}

      {showBulkAddModal && (
        <BulkAddEmployeesModal departments={departments} locations={locations} employees={employees} onClose={() => setShowBulkAddModal(false)} onSuccess={onSuccess} />
      )}

      {selectedEmpForAssetList && (
        <EmployeeProfileModal
          employee={selectedEmpForAssetList}
          assets={assets}
          allEmployees={employees}
          onClose={() => setSelectedEmpForAssetList(null)}
          onViewAsset={(asset) => {
            setSelectedEmpForAssetList(null);
            if (onViewAsset) onViewAsset(asset);
          }}
          onSuccess={onSuccess}
        />
      )}

      {empToDelete && (
        <DeleteEmployeeModal employee={empToDelete} assignedCount={getEmployeeAssets(empToDelete, assets).length} onClose={() => setEmpToDelete(null)} onSuccess={onSuccess} />
      )}
    </div>
  );
}
