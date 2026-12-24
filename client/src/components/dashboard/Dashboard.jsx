import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Boxes,
  UserCheck,
  CheckCircle2,
  Wrench,
  ShieldAlert,
  KeyRound,
  ArrowUpRight,
  Clock,
  Layers,
  MapPin,
  Building2,
  AlertTriangle,
  Plus,
  FileText,
  Activity,
  Users,
  Search,
  X,
  Laptop,
  Monitor,
  UserPlus,
  FileSpreadsheet,
  ArrowRightLeft,
  ShieldCheck,
  LayoutGrid,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import AssetTable from '../assets/AssetTable';
import { getEmployeeAssets } from '../../utils/employeeAssets';
import { countExpiringWarranties } from '../../utils/warrantyUtils';
import { normalizeDepartmentName } from '../../utils/format';
import { formatDateTimeIST } from '../../utils/date';
import EmployeeProfileModal from '../organization/EmployeeProfileModal';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import UserDashboard from './UserDashboard';
import SuperAdminDashboard from './SuperAdminDashboard';

const LIFECYCLE_SEGMENTS = [
  { key: 'assigned', label: 'Assigned / In Use', color: '#2563eb' },
  { key: 'available', label: 'Depot Available', color: '#16a34a' },
  { key: 'maintenance', label: 'Maintenance / QC', color: '#d97706' },
  { key: 'retired', label: 'Retired / Other', color: '#64748b' },
];

const ACTION_BADGE_MAP = {
  CREATE: { bg: 'var(--status-available-bg)', color: 'var(--status-available-text)', border: 'var(--status-available-border)' },
  ASSIGN: { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)', border: 'var(--status-assigned-border)' },
  TRANSFER: { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)', border: 'var(--status-assigned-border)' },
  UPDATE: { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)', border: 'var(--status-assigned-border)' },
  RETURN: { bg: 'var(--accent-teal-light)', color: 'var(--accent-teal)', border: 'var(--border-default)' },
  DELETE: { bg: 'var(--status-lost-bg)', color: 'var(--status-lost-text)', border: 'var(--status-lost-border)' },
  FAILED_LOGIN: { bg: 'var(--status-warning-bg)', color: 'var(--status-warning-text)', border: 'var(--status-warning-border)' },
};

export default function Dashboard({
  stats,
  assets = [],
  employees = [],
  software = [],
  departments = [],
  locations = [],
  dbConnected = false,
  globalSearch = '',
  onRefresh,
  onOpenBulkInward,
  onNavigate,
  onViewDetails,
  onAssign,
  onAssignEmployee,
  onTransfer,
  onReturn,
  onMaintenanceReturn,
  onMaintenance,
  onEdit,
  onRetire,
  onDelete,
}) {
  const { user, isSuperAdmin, isUserOnly, canViewAuditLogs } = useAuth();
  const [adminViewMode, setAdminViewMode] = useState('governance');
  const [distTab, setDistTab] = useState('category'); // 'category' | 'department' | 'location' | 'compliance'
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const [ledgerMode, setLedgerMode] = useState('users'); // 'users' | 'assets'
  const [empSearchQuery, setEmpSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');
  const [allocationFilter, setAllocationFilter] = useState('All'); // 'All' | 'equipped' | 'pending'
  const [empPage, setEmpPage] = useState(1);
  const [selectedEmployeeForModal, setSelectedEmployeeForModal] = useState(null);
  const [recentAuditLogs, setRecentAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const empPageSize = 10;

  const fetchRecentLogs = useCallback(async () => {
    if (isUserOnly || !canViewAuditLogs) return;
    setLoadingLogs(true);
    try {
      const res = await api.getAuditLogs({ limit: 6, sort: 'newest' });
      const list = res?.data || (Array.isArray(res) ? res : []);
      setRecentAuditLogs(Array.isArray(list) ? list : []);
    } catch {
      setRecentAuditLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  }, [isUserOnly, canViewAuditLogs]);

  useEffect(() => {
    fetchRecentLogs();
  }, [fetchRecentLogs, assets.length]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.allSettled([
        onRefresh ? onRefresh() : Promise.resolve(),
        fetchRecentLogs(),
      ]);
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  // Workforce calculations
  const equippedEmployees = useMemo(
    () => employees.filter((emp) => getEmployeeAssets(emp, assets).length > 0),
    [employees, assets]
  );

  const pendingEmployees = useMemo(
    () => employees.filter((emp) => getEmployeeAssets(emp, assets).length === 0),
    [employees, assets]
  );

  const uniqueDepartments = useMemo(() => {
    const set = new Set();
    employees.forEach((e) => {
      if (e.department) set.add(e.department);
    });
    return Array.from(set).sort();
  }, [employees]);

  const uniqueDeviceTypes = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [assets]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (deptFilter !== 'All' && emp.department !== deptFilter) return false;

      const empAssets = getEmployeeAssets(emp, assets);
      const isEquipped = empAssets.length > 0;

      if (deviceTypeFilter !== 'All' && !empAssets.some((a) => (a.deviceType || '').trim() === deviceTypeFilter)) {
        return false;
      }

      if (allocationFilter === 'equipped' && !isEquipped) return false;
      if (allocationFilter === 'pending' && isEquipped) return false;

      const q = (empSearchQuery || globalSearch || '').trim().toLowerCase();
      if (!q) return true;

      return (
        (emp.name || '').toLowerCase().includes(q) ||
        (emp.employeeId || '').toLowerCase().includes(q) ||
        (emp.email || '').toLowerCase().includes(q) ||
        (emp.department || '').toLowerCase().includes(q) ||
        (emp.location || '').toLowerCase().includes(q) ||
        empAssets.some(
          (a) =>
            (a.assetNo || '').toLowerCase().includes(q) ||
            (a.sr || '').toLowerCase().includes(q) ||
            (a.make || '').toLowerCase().includes(q) ||
            (a.model || '').toLowerCase().includes(q) ||
            (a.deviceType || '').toLowerCase().includes(q)
        )
      );
    });
  }, [employees, assets, deptFilter, deviceTypeFilter, allocationFilter, empSearchQuery, globalSearch]);

  useEffect(() => {
    setEmpPage(1);
  }, [empSearchQuery, globalSearch, deptFilter, deviceTypeFilter, allocationFilter]);

  const totalEmpPages = Math.max(1, Math.ceil(filteredEmployees.length / empPageSize));
  const paginatedEmployees = useMemo(() => {
    const start = (empPage - 1) * empPageSize;
    return filteredEmployees.slice(start, start + empPageSize);
  }, [filteredEmployees, empPage]);

  // Real-time fleet & compliance telemetry computed directly from live assets + software + stats
  const fleetMetrics = useMemo(() => {
    let assigned = 0;
    let available = 0;
    let maintenance = 0;
    let retired = 0;
    let availableLaptops = 0;
    let availableDesktops = 0;

    const categoryMap = new Map();
    const deptMap = new Map();
    const locMap = new Map();

    assets.forEach((a) => {
      const st = (a.status || '').trim().toLowerCase();
      const dt = (a.deviceType || a.category || 'Other').trim();

      if (st === 'assigned') {
        assigned++;
      } else if (st === 'available' || st === 'in stock' || st === 'reserved') {
        available++;
        if (dt.toLowerCase().includes('laptop')) availableLaptops++;
        else if (dt.toLowerCase().includes('desktop') || dt.toLowerCase().includes('pc')) availableDesktops++;
      } else if (st === 'under maintenance' || st === 'under qc') {
        maintenance++;
      } else {
        retired++;
      }

      const catName = a.deviceType || a.category || 'Other';
      categoryMap.set(catName, (categoryMap.get(catName) || 0) + 1);

      const deptName = normalizeDepartmentName(a.department) || 'IT Stock / Unassigned';
      deptMap.set(deptName, (deptMap.get(deptName) || 0) + 1);

      const locName = (a.plant || a.location || 'Primary Facility').trim();
      locMap.set(locName, (locMap.get(locName) || 0) + 1);
    });

    const total = assets.length || stats?.totalAssets || 0;
    const assignedFinal = assets.length > 0 ? assigned : stats?.assignedAssets || 0;
    const availableFinal = assets.length > 0 ? available : stats?.availableAssets || 0;
    const maintenanceFinal = assets.length > 0 ? maintenance : stats?.maintenanceAssets || 0;
    const retiredFinal = assets.length > 0 ? retired : stats?.retiredAssets || 0;

    const deployableTotal = Math.max(1, total - retiredFinal);
    const utilizationPct = total > 0 ? Math.round((assignedFinal / deployableTotal) * 100) : 0;

    const toSortedList = (map, limit = 7) =>
      Array.from(map.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);

    return {
      total,
      assigned: assignedFinal,
      available: availableFinal,
      maintenance: maintenanceFinal,
      retired: retiredFinal,
      availableLaptops,
      availableDesktops,
      utilizationPct,
      categories: toSortedList(categoryMap, 7),
      departments: toSortedList(deptMap, 7),
      locations: toSortedList(locMap, 7),
    };
  }, [assets, stats]);

  const warrantyAlerts = useMemo(() => countExpiringWarranties(assets), [assets]);

  const softwareMetrics = useMemo(() => {
    const now = Date.now();
    const in30Days = now + 30 * 24 * 60 * 60 * 1000;
    let totalSeats = 0;
    let usedSeats = 0;
    let expiringSoon = 0;
    let expired = 0;

    software.forEach((s) => {
      totalSeats += Number(s.licenseCount || 0);
      usedSeats += Number(s.usedLicenses || 0);
      if (s.expiryDate) {
        const expMs = new Date(s.expiryDate).getTime();
        if (!isNaN(expMs)) {
          if (expMs < now) expired++;
          else if (expMs <= in30Days) expiringSoon++;
        }
      }
    });

    return {
      packages: software.length,
      totalSeats,
      usedSeats,
      utilizationPct: totalSeats > 0 ? Math.round((usedSeats / totalSeats) * 100) : 0,
      expiringSoon,
      expired,
      alertTotal: expiringSoon + expired,
    };
  }, [software]);

  const workforceEquippedPct = useMemo(
    () => (employees.length > 0 ? Math.round((equippedEmployees.length / employees.length) * 100) : 0),
    [employees.length, equippedEmployees.length]
  );

  // Donut chart geometry
  const donutSlices = useMemo(() => {
    const total = Math.max(fleetMetrics.total, 1);
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let cumulativeFraction = 0;

    return LIFECYCLE_SEGMENTS.map((seg) => {
      const value = fleetMetrics[seg.key] || 0;
      const fraction = fleetMetrics.total > 0 ? value / total : 0;
      const dashLength = fraction * circumference;
      const dashOffset = -cumulativeFraction * circumference;
      cumulativeFraction += fraction;

      return {
        ...seg,
        value,
        pct: fleetMetrics.total > 0 ? Math.round(fraction * 100) : 0,
        dashLength,
        dashOffset,
        circumference,
      };
    });
  }, [fleetMetrics]);

  // Role 1: USER Profile & Dashboard experience
  if (isUserOnly) {
    return <UserDashboard onNavigate={onNavigate} onRefresh={onRefresh} />;
  }

  // Role 3: SUPER ADMIN Mode Switcher + Governance view
  const renderSuperAdminSwitcher = () => {
    if (!isSuperAdmin) return null;
    return (
      <div className="dash-segmented" role="tablist" aria-label="Super Admin Dashboard Mode">
        <button
          type="button"
          role="tab"
          aria-selected={adminViewMode === 'governance'}
          className={`dash-segmented-btn ${adminViewMode === 'governance' ? 'active-primary' : ''}`}
          onClick={() => setAdminViewMode('governance')}
        >
          <ShieldCheck size={14} />
          <span>Governance & Audit</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminViewMode === 'operations'}
          className={`dash-segmented-btn ${adminViewMode === 'operations' ? 'active-primary' : ''}`}
          onClick={() => setAdminViewMode('operations')}
        >
          <LayoutGrid size={14} />
          <span>Fleet Operations</span>
        </button>
      </div>
    );
  };

  if (isSuperAdmin && adminViewMode === 'governance') {
    return (
      <SuperAdminDashboard
        stats={stats}
        onNavigate={onNavigate}
        modeSwitcher={renderSuperAdminSwitcher()}
      />
    );
  }

  const activeDistItems =
    distTab === 'category'
      ? fleetMetrics.categories
      : distTab === 'department'
      ? fleetMetrics.departments
      : fleetMetrics.locations;

  const activeDistMax = Math.max(...activeDistItems.map((i) => i.count), 1);

  const totalComplianceAlerts = warrantyAlerts.criticalTotal + softwareMetrics.alertTotal;
  const hasAttentionAlert = totalComplianceAlerts > 0 || warrantyAlerts.warning > 0 || pendingEmployees.length > 0;

  return (
    <div className="page-container">
      {/* 1. EXECUTIVE HEADER BAR */}
      <div className="dash-header-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: 0 }}>
              IT Asset & Workforce Command Center
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '0.18rem 0.55rem',
                borderRadius: 'var(--radius-full)',
                backgroundColor: dbConnected ? 'var(--status-available-bg)' : 'var(--status-pending-bg)',
                color: dbConnected ? 'var(--status-available-text)' : 'var(--status-pending-text)',
                border: `1px solid ${dbConnected ? 'var(--status-available-border)' : 'var(--status-pending-border)'}`,
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: dbConnected ? 'var(--status-available-accent)' : 'var(--status-pending-accent)',
                }}
              />
              {dbConnected ? 'Live Telemetry' : 'Cached Mode'}
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Welcome back, <strong style={{ color: 'var(--text-secondary)' }}>{user?.name || 'Administrator'}</strong> — real-time visibility across {fleetMetrics.total} hardware units, {employees.length} staff profiles, and {softwareMetrics.packages} software packages.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          {renderSuperAdminSwitcher()}

          <button
            type="button"
            onClick={handleManualRefresh}
            className="btn btn-outline btn-sm"
            title="Sync latest inventory & audit metrics"
          >
            <RefreshCw size={14} className={refreshing ? 'spin' : ''} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('asset-assign')}
            className="btn btn-outline btn-sm"
          >
            <UserCheck size={14} />
            <span>Allocate Bundle</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('asset-add')}
            className="btn btn-primary btn-sm"
          >
            <Plus size={14} />
            <span>Inward Asset</span>
          </button>
        </div>
      </div>

      {/* 2. DYNAMIC ACTIONABLE ATTENTION STRIP (ONLY SHOWN WHEN REAL ALERTS EXIST) */}
      {hasAttentionAlert && (
        <div className="dash-alert-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 320px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--status-pending-border)',
                color: 'var(--status-pending-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <AlertTriangle size={16} />
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              <strong style={{ color: 'var(--status-pending-text)', fontWeight: 700 }}>Attention Required: </strong>
              {[
                warrantyAlerts.criticalTotal > 0
                  ? `${warrantyAlerts.criticalTotal} hardware warrant${warrantyAlerts.criticalTotal === 1 ? 'y' : 'ies'} expired or expiring within 30d`
                  : null,
                warrantyAlerts.warning > 0
                  ? `${warrantyAlerts.warning} in 31–60d renewal window`
                  : null,
                softwareMetrics.alertTotal > 0
                  ? `${softwareMetrics.alertTotal} software license${softwareMetrics.alertTotal === 1 ? '' : 's'} expiring soon`
                  : null,
                pendingEmployees.length > 0
                  ? `${pendingEmployees.length} employee${pendingEmployees.length === 1 ? '' : 's'} awaiting workstation allocation`
                  : null,
              ]
                .filter(Boolean)
                .join(' • ')}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {(warrantyAlerts.criticalTotal > 0 || warrantyAlerts.warning > 0) && (
              <button
                type="button"
                onClick={() => onNavigate('asset-warranty')}
                className="btn btn-outline btn-xs"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                Warranty Monitor →
              </button>
            )}
            {softwareMetrics.alertTotal > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('software-licenses')}
                className="btn btn-outline btn-xs"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                SAM Licenses →
              </button>
            )}
            {pendingEmployees.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('asset-assign')}
                className="btn btn-primary btn-xs"
              >
                Allocate Pending →
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. TIER 1: 4 EXECUTIVE KPI CARDS */}
      <div className="dash-kpi-grid">
        {/* Card 1: Total Hardware Fleet */}
        <button
          type="button"
          onClick={() => onNavigate('inventory-all')}
          className="dash-kpi-card"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Total Hardware Fleet
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">{fleetMetrics.total}</span>
                <span className="badge badge-info">{fleetMetrics.utilizationPct}% utilized</span>
              </div>
            </div>
            <div
              className="dash-kpi-icon"
              style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                border: '1px solid var(--status-assigned-border)',
              }}
            >
              <Boxes size={18} />
            </div>
          </div>

          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', height: '6px', borderRadius: 'var(--radius-full)', overflow: 'hidden', backgroundColor: 'var(--bg-surface-elevated)', gap: '1px' }}>
              {donutSlices.map((s) =>
                s.value > 0 ? (
                  <div
                    key={s.key}
                    style={{
                      width: `${(s.value / Math.max(fleetMetrics.total, 1)) * 100}%`,
                      backgroundColor: s.color,
                    }}
                    title={`${s.label}: ${s.value}`}
                  />
                ) : null
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
              <span>{fleetMetrics.assigned} assigned • {fleetMetrics.available} in stock</span>
              <ArrowUpRight size={13} color="var(--text-faint)" />
            </div>
          </div>
        </button>

        {/* Card 2: Workforce Readiness */}
        <button
          type="button"
          onClick={() => onNavigate('org-employees')}
          className="dash-kpi-card"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Workforce Equipped
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">
                  {equippedEmployees.length}
                  <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    /{employees.length}
                  </span>
                </span>
                <span className="badge badge-available">{workforceEquippedPct}% ready</span>
              </div>
            </div>
            <div
              className="dash-kpi-icon"
              style={{
                backgroundColor: 'var(--status-available-bg)',
                color: 'var(--status-available-text)',
                border: '1px solid var(--status-available-border)',
              }}
            >
              <UserCheck size={18} />
            </div>
          </div>

          <div style={{ width: '100%' }}>
            <div className="dash-progress-track">
              <div
                className="dash-progress-fill"
                style={{
                  width: `${workforceEquippedPct}%`,
                  backgroundColor: 'var(--status-available-accent)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
              <span>
                {pendingEmployees.length > 0
                  ? `${pendingEmployees.length} awaiting workstation setup`
                  : 'All registered staff equipped'}
              </span>
              <ArrowUpRight size={13} color="var(--text-faint)" />
            </div>
          </div>
        </button>

        {/* Card 3: Depot Ready Stock */}
        <button
          type="button"
          onClick={() => onNavigate('inventory-all')}
          className="dash-kpi-card"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Depot Ready Stock
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">{fleetMetrics.available}</span>
                <span className="badge badge-available">Deployable</span>
              </div>
            </div>
            <div
              className="dash-kpi-icon"
              style={{
                backgroundColor: 'var(--accent-teal-light)',
                color: 'var(--accent-teal)',
                border: '1px solid var(--status-available-border)',
              }}
            >
              <CheckCircle2 size={18} />
            </div>
          </div>

          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.12rem 0.45rem',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  color: 'var(--text-secondary)',
                }}
              >
                {fleetMetrics.availableLaptops} Laptops
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.12rem 0.45rem',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  color: 'var(--text-secondary)',
                }}
              >
                {fleetMetrics.availableDesktops} Desktops
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
              <span>Ready for immediate issue</span>
              <ArrowUpRight size={13} color="var(--text-faint)" />
            </div>
          </div>
        </button>

        {/* Card 4: Maintenance & Compliance Risk */}
        <button
          type="button"
          onClick={() => onNavigate(totalComplianceAlerts > 0 ? 'asset-warranty' : 'asset-maintenance')}
          className="dash-kpi-card"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Risk & Service Queue
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">{totalComplianceAlerts + fleetMetrics.maintenance}</span>
                <span className={`badge ${totalComplianceAlerts > 0 ? 'badge-warning' : 'badge-maintenance'}`}>
                  {totalComplianceAlerts > 0 ? `${totalComplianceAlerts} urgent` : 'Healthy'}
                </span>
              </div>
            </div>
            <div
              className="dash-kpi-icon"
              style={{
                backgroundColor: totalComplianceAlerts > 0 ? 'var(--status-warning-bg)' : 'var(--status-maintenance-bg)',
                color: totalComplianceAlerts > 0 ? 'var(--status-warning-text)' : 'var(--status-maintenance-text)',
                border: `1px solid ${totalComplianceAlerts > 0 ? 'var(--status-warning-border)' : 'var(--status-maintenance-border)'}`,
              }}
            >
              <ShieldAlert size={18} />
            </div>
          </div>

          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.12rem 0.45rem',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  color: 'var(--text-secondary)',
                }}
              >
                {fleetMetrics.maintenance} In Repair
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.12rem 0.45rem',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: warrantyAlerts.criticalTotal > 0 ? 'var(--status-warning-bg)' : 'var(--bg-surface-elevated)',
                  color: warrantyAlerts.criticalTotal > 0 ? 'var(--status-warning-text)' : 'var(--text-secondary)',
                }}
              >
                {warrantyAlerts.criticalTotal} Warranty Alerts
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
              <span>{softwareMetrics.alertTotal} SAM license renewals</span>
              <ArrowUpRight size={13} color="var(--text-faint)" />
            </div>
          </div>
        </button>
      </div>

      {/* 4. TIER 2: TELEMETRY & DISTRIBUTION BENTO ROW */}
      <div className="dash-bento-12">
        {/* Left 5 Cols: Asset Lifecycle Donut Chart */}
        <div className="card dash-col-5" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Fleet Lifecycle Split</h3>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Live status distribution across all {fleetMetrics.total} registered units
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory-all')}
              className="btn btn-ghost btn-xs"
              style={{ color: 'var(--primary)' }}
            >
              Inventory →
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.35rem', flexWrap: 'wrap', justifyContent: 'center', margin: '0.25rem 0' }}>
            {/* Crisp SVG Donut */}
            <div style={{ position: 'relative', width: '154px', height: '154px', flexShrink: 0 }}>
              <svg viewBox="0 0 150 150" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle
                  cx="75"
                  cy="75"
                  r="58"
                  fill="none"
                  stroke="var(--bg-surface-elevated)"
                  strokeWidth="16"
                />
                {fleetMetrics.total > 0 &&
                  donutSlices.map((slice) =>
                    slice.value > 0 ? (
                      <circle
                        key={slice.key}
                        cx="75"
                        cy="75"
                        r="58"
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={hoveredSlice === slice.key ? '19' : '16'}
                        strokeDasharray={`${slice.dashLength} ${slice.circumference}`}
                        strokeDashoffset={slice.dashOffset}
                        strokeLinecap="butt"
                        style={{
                          transition: 'stroke-width 0.15s ease, opacity 0.15s ease',
                          opacity: hoveredSlice && hoveredSlice !== slice.key ? 0.45 : 1,
                          cursor: 'pointer',
                        }}
                        onMouseEnter={() => setHoveredSlice(slice.key)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        onClick={() => onNavigate('inventory-all')}
                      />
                    ) : null
                  )}
              </svg>

              {/* Center Metric Callout */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  textAlign: 'center',
                  padding: '0 1rem',
                }}
              >
                {hoveredSlice ? (
                  <>
                    <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                      {donutSlices.find((s) => s.key === hoveredSlice)?.value || 0}
                    </span>
                    <span style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '4px' }}>
                      {donutSlices.find((s) => s.key === hoveredSlice)?.pct}% share
                    </span>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                      {fleetMetrics.utilizationPct}%
                    </span>
                    <span style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '4px' }}>
                      Utilization
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Legend */}
            <div style={{ flex: '1 1 180px', display: 'flex', flexDirection: 'column', gap: '0.45rem', minWidth: '175px' }}>
              {donutSlices.map((slice) => (
                <div
                  key={slice.key}
                  className={`dash-legend-item ${hoveredSlice === slice.key ? 'is-hovered' : ''}`}
                  onMouseEnter={() => setHoveredSlice(slice.key)}
                  onMouseLeave={() => setHoveredSlice(null)}
                  onClick={() => onNavigate(slice.key === 'maintenance' ? 'asset-maintenance' : 'inventory-all')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        width: '9px',
                        height: '9px',
                        borderRadius: '2px',
                        backgroundColor: slice.color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {slice.label}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontVariantNumeric: 'tabular-nums' }}>
                    <strong style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>{slice.value}</strong>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>({slice.pct}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Tabbed Breakdown Analytics */}
        <div className="card dash-col-7" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Fleet Breakdown & Compliance</h3>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Explore distribution by device class, department, facility, or warranty health
              </p>
            </div>

            <div className="dash-segmented" role="tablist" aria-label="Fleet Breakdown Views">
              {[
                { id: 'category', label: 'Category', icon: Layers },
                { id: 'department', label: 'Department', icon: Building2 },
                { id: 'location', label: 'Plants', icon: MapPin },
                { id: 'compliance', label: 'Warranty & SAM', icon: ShieldAlert },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isActive = distTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setDistTab(tab.id)}
                    className={`dash-segmented-btn ${isActive ? 'active' : ''}`}
                  >
                    <TabIcon size={13} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {distTab !== 'compliance' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.72rem', flex: 1, justifyContent: 'center' }}>
              {activeDistItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No asset records available for this breakdown yet.
                </div>
              ) : (
                activeDistItems.map((item, idx) => {
                  const pctOfMax = Math.round((item.count / activeDistMax) * 100);
                  const pctOfTotal = fleetMetrics.total > 0 ? Math.round((item.count / fleetMetrics.total) * 100) : 0;
                  const barColor =
                    distTab === 'category'
                      ? 'var(--primary)'
                      : distTab === 'department'
                      ? 'var(--accent-teal)'
                      : '#6366f1';

                  return (
                    <div key={item.name + idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{item.name}</span>
                        <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.75rem' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>{item.count}</strong>
                          <span style={{ color: 'var(--text-faint)', marginLeft: '0.35rem' }}>({pctOfTotal}%)</span>
                        </span>
                      </div>
                      <div className="dash-progress-track">
                        <div
                          className="dash-progress-fill"
                          style={{
                            width: `${pctOfMax}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', flex: 1 }}>
              {/* OEM Warranty Posture */}
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface-raised)',
                  border: '1px solid var(--border-default)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>OEM Warranty Health</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('asset-warranty')}
                    className="btn btn-ghost btn-xs"
                    style={{ color: 'var(--primary)' }}
                  >
                    Open →
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.76rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--status-available-text)', fontWeight: 600 }}>Active (&gt;60d)</span>
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{warrantyAlerts.active}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--status-pending-text)', fontWeight: 600 }}>Renewal Window (31–60d)</span>
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{warrantyAlerts.warning}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--status-warning-text)', fontWeight: 600 }}>Urgent (&le;30d)</span>
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{warrantyAlerts.urgent}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--status-lost-text)', fontWeight: 600 }}>Expired</span>
                    <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{warrantyAlerts.expired}</strong>
                  </div>
                </div>
              </div>

              {/* Software SAM Posture */}
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface-raised)',
                  border: '1px solid var(--border-default)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Software SAM Utilization</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('software-licenses')}
                    className="btn btn-ghost btn-xs"
                    style={{ color: 'var(--primary)' }}
                  >
                    Manage →
                  </button>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: '0.35rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {softwareMetrics.usedSeats} / {softwareMetrics.totalSeats} seats allocated
                    </span>
                    <strong style={{ color: 'var(--primary)' }}>{softwareMetrics.utilizationPct}%</strong>
                  </div>
                  <div className="dash-progress-track">
                    <div
                      className="dash-progress-fill"
                      style={{
                        width: `${softwareMetrics.utilizationPct}%`,
                        backgroundColor: 'var(--primary)',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  <span>{softwareMetrics.packages} licensed titles</span>
                  <span style={{ color: softwareMetrics.alertTotal > 0 ? 'var(--status-warning-text)' : 'var(--status-available-text)', fontWeight: 600 }}>
                    {softwareMetrics.alertTotal > 0 ? `${softwareMetrics.alertTotal} expiring/expired` : 'All compliant'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. TIER 3: OPERATIONS QUEUE & LIVE ACTIVITY FEED */}
      <div className="dash-bento-12">
        {/* Left 7 Cols: Quick Workflows + Pending Workstation Allocation Queue */}
        <div className="card dash-col-7" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Quick Operations & Allocation Queue</h3>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Launch core ITAM workflows or provision awaiting staff members
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('org-employees')}
              className="btn btn-ghost btn-xs"
              style={{ color: 'var(--primary)' }}
            >
              All Staff ({employees.length}) →
            </button>
          </div>

          {/* 4 Quick Action Tiles */}
          <div className="dash-quick-grid">
            <button
              type="button"
              className="dash-quick-tile"
              onClick={() => (onOpenBulkInward ? onOpenBulkInward() : onNavigate('assets-all'))}
            >
              <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                <FileSpreadsheet size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Bulk Excel Inward</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Import 38-column fleet sheet</div>
              </div>
            </button>

            <button
              type="button"
              className="dash-quick-tile"
              onClick={() => onNavigate('asset-transfer')}
            >
              <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--accent-teal-light)', color: 'var(--accent-teal)' }}>
                <ArrowRightLeft size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Custody Transfer</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reassign between employees</div>
              </div>
            </button>

            <button
              type="button"
              className="dash-quick-tile"
              onClick={() => onNavigate('asset-maintenance')}
            >
              <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--status-pending-bg)', color: 'var(--status-pending-text)' }}>
                <Wrench size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Repairs & Service</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{fleetMetrics.maintenance} devices in service</div>
              </div>
            </button>

            <button
              type="button"
              className="dash-quick-tile"
              onClick={() => onNavigate('reports')}
            >
              <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--status-available-bg)', color: 'var(--status-available-text)' }}>
                <FileText size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Compliance Reports</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Export ISO & audit CSVs</div>
              </div>
            </button>
          </div>

          {/* Pending Employees Allocation Queue */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Awaiting Workstation Setup ({pendingEmployees.length})
              </span>
              {pendingEmployees.length > 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setLedgerMode('users');
                    setAllocationFilter('pending');
                  }}
                  className="btn btn-ghost btn-xs"
                  style={{ color: 'var(--primary)' }}
                >
                  Filter Ledger ↓
                </button>
              )}
            </div>

            {pendingEmployees.length === 0 ? (
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--status-available-bg)',
                  border: '1px solid var(--status-available-border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  color: 'var(--status-available-text)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                <Sparkles size={16} />
                <span>Every registered employee currently has an allocated workstation.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {pendingEmployees.slice(0, 4).map((emp) => {
                  const initials = (emp.name || 'U')
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                  return (
                    <div key={emp._id || emp.employeeId || emp.name} className="dash-list-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                        <div
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--status-pending-bg)',
                            color: 'var(--status-pending-text)',
                            border: '1px solid var(--status-pending-border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {emp.name}
                          </div>
                          <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                            {emp.employeeId || 'No ID'} • {emp.department || 'General'} • {emp.location || 'Primary Plant'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => (onAssignEmployee ? onAssignEmployee(emp) : onNavigate('asset-assign'))}
                        className="btn btn-primary btn-xs"
                        style={{ flexShrink: 0 }}
                      >
                        <UserPlus size={12} />
                        <span>Allocate</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Real-Time Operational Activity Feed */}
        <div className="card dash-col-5" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Recent Operational Activity</h3>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Live append-only events from the audit trail
              </p>
            </div>
            {canViewAuditLogs && (
              <button
                type="button"
                onClick={() => onNavigate('audit-logs')}
                className="btn btn-ghost btn-xs"
                style={{ color: 'var(--primary)' }}
              >
                Full Log →
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
            {loadingLogs && recentAuditLogs.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Loading recent activity...
              </div>
            ) : recentAuditLogs.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <Activity size={24} style={{ opacity: 0.35, margin: '0 auto 0.5rem' }} />
                <div>No recent operational audit entries found</div>
              </div>
            ) : (
              recentAuditLogs.slice(0, 6).map((act, idx) => {
                const actorName = act.userFullName || act.username || act.user || 'System';
                const badgeStyle = ACTION_BADGE_MAP[act.action] || {
                  bg: 'var(--bg-surface-elevated)',
                  color: 'var(--text-secondary)',
                  border: 'var(--border-default)',
                };

                return (
                  <div key={act.auditId || act._id || idx} className="dash-list-row" style={{ alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          flexShrink: 0,
                          marginTop: '1px',
                        }}
                      >
                        {actorName.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              padding: '0.08rem 0.4rem',
                              borderRadius: 'var(--radius-xs)',
                              backgroundColor: badgeStyle.bg,
                              color: badgeStyle.color,
                              border: `1px solid ${badgeStyle.border}`,
                            }}
                          >
                            {act.action || 'EVENT'}
                          </span>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {act.module || 'System'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)' }}>by {actorName}</span>
                        </div>
                        <div
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--text-muted)',
                            marginTop: '3px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={act.description || act.details || ''}
                        >
                          {act.description || act.details || 'Operational state recorded'}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: 'var(--text-faint)',
                        fontSize: '0.68rem',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      <Clock size={11} />
                      <span>{formatDateTimeIST(act.timestamp || act.createdAt)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 6. TIER 4: UNIFIED OPERATIONAL LEDGER (WORKSTATIONS OR HARDWARE DEPOT) */}
      <div style={{ marginTop: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
                {ledgerMode === 'users' ? 'Workstation Custody Roster' : 'Hardware Fleet Depot'}
              </h2>
              <span className={`badge ${ledgerMode === 'users' ? 'badge-info' : 'badge-available'}`}>
                {ledgerMode === 'users' ? `${filteredEmployees.length} Employee Profiles` : `${assets.length} Hardware Units`}
              </span>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem', marginBottom: 0 }}>
              {ledgerMode === 'users'
                ? 'Assigned primary workstations, displays, peripheral bundles, and printable custody undertakings.'
                : 'Central hardware register with serial tags, specifications, warranty dates, and lifecycle actions.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <div className="dash-segmented" role="tablist" aria-label="Ledger Mode">
              <button
                type="button"
                role="tab"
                aria-selected={ledgerMode === 'users'}
                onClick={() => setLedgerMode('users')}
                className={`dash-segmented-btn ${ledgerMode === 'users' ? 'active-primary' : ''}`}
              >
                <Users size={14} />
                <span>By Users & Workstations</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={ledgerMode === 'assets'}
                onClick={() => setLedgerMode('assets')}
                className={`dash-segmented-btn ${ledgerMode === 'assets' ? 'active-primary' : ''}`}
              >
                <Boxes size={14} />
                <span>By Hardware Depot</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(ledgerMode === 'users' ? 'asset-assign' : 'asset-add')}
              className="btn btn-primary btn-sm"
            >
              <Plus size={14} />
              <span>{ledgerMode === 'users' ? 'Allocate Workstation' : 'Inward Asset'}</span>
            </button>
          </div>
        </div>

        {/* LEDGER MODE 1: BY USERS & WORKSTATIONS */}
        {ledgerMode === 'users' && (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Filter Bar */}
            <div
              style={{
                padding: '0.85rem 1.25rem',
                borderBottom: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface-raised)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', flex: 1 }}>
                <div style={{ position: 'relative', width: '250px', maxWidth: '100%' }}>
                  <Search
                    size={14}
                    style={{
                      position: 'absolute',
                      left: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-faint)',
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Search staff, emp ID, or asset tag..."
                    value={empSearchQuery}
                    onChange={(e) => setEmpSearchQuery(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '32px', paddingRight: empSearchQuery ? '28px' : '10px', height: '34px', fontSize: '0.8rem' }}
                  />
                  {empSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setEmpSearchQuery('')}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--text-faint)',
                        padding: '2px',
                        display: 'flex',
                      }}
                      title="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="form-select"
                  style={{ width: '185px', height: '34px', padding: '0 2rem 0 0.7rem', fontSize: '0.8rem' }}
                >
                  <option value="All">All Departments</option>
                  {uniqueDepartments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <select
                  value={deviceTypeFilter}
                  onChange={(e) => setDeviceTypeFilter(e.target.value)}
                  className="form-select"
                  style={{ width: '175px', height: '34px', padding: '0 2rem 0 0.7rem', fontSize: '0.8rem' }}
                  aria-label="Filter by Device Type"
                >
                  <option value="All">All Device Types</option>
                  {uniqueDeviceTypes.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>

                <div className="dash-segmented">
                  {[
                    { id: 'All', label: 'All Staff' },
                    { id: 'equipped', label: 'Equipped' },
                    { id: 'pending', label: 'Pending Setup' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAllocationFilter(tab.id)}
                      className={`dash-segmented-btn ${allocationFilter === tab.id ? 'active-primary' : ''}`}
                      style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {(empSearchQuery || deptFilter !== 'All' || deviceTypeFilter !== 'All' || allocationFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmpSearchQuery('');
                      setDeptFilter('All');
                      setDeviceTypeFilter('All');
                      setAllocationFilter('All');
                    }}
                    className="btn btn-ghost btn-xs"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredEmployees.length}</strong> profiles
              </div>
            </div>

            {/* User Workstations Table */}
            <div style={{ overflowX: 'auto' }}>
              <table className="table-modern">
                <thead>
                  <tr>
                    <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                    <th>Employee / Custodian</th>
                    <th>Department & Facility</th>
                    <th>Primary Workstation</th>
                    <th>Displays & Peripherals</th>
                    <th>Allocation Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <Users size={32} style={{ opacity: 0.3, margin: '0 auto 0.5rem' }} />
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          No matching employee workstations found
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-faint)', marginTop: '0.25rem' }}>
                          Try clearing your filters or search query.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedEmployees.map((emp, idx) => {
                      const empAssets = getEmployeeAssets(emp, assets);
                      const isEquipped = empAssets.length > 0;

                      const primaryMachine =
                        empAssets.find((a) => {
                          const dt = (a.deviceType || a.category || '').toLowerCase();
                          return dt.includes('laptop') || dt.includes('desktop') || dt.includes('pc') || dt.includes('workstation');
                        }) || empAssets[0];

                      const displays = [];
                      const peripherals = [];

                      empAssets.forEach((a) => {
                        if (a.monitorDetails) {
                          displays.push(a.monitorDetails);
                        }
                        if (a.deviceType && a.deviceType.toLowerCase().includes('monitor')) {
                          displays.push(`${a.make || ''} ${a.model || ''} (${a.sr || a.assetNo})`);
                        }
                        if (a.accessories) {
                          const accs = a.accessories.split(',').map((s) => s.trim()).filter(Boolean);
                          accs.forEach((acc) => peripherals.push(acc));
                        }
                        const dt = (a.deviceType || a.category || '').toLowerCase();
                        if (dt.includes('printer')) peripherals.push(`Printer: ${a.make || ''} ${a.model || ''}`);
                        if (dt.includes('scanner')) peripherals.push(`Scanner: ${a.make || ''} ${a.model || ''}`);
                        if (dt.includes('ups')) peripherals.push(`UPS: ${a.make || ''} ${a.model || ''}`);
                      });

                      const initials = (emp.name || 'U')
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <tr key={emp._id || emp.id || emp.name} className="dash-table-row">
                          <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {(empPage - 1) * empPageSize + idx + 1}
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: 'var(--radius-full)',
                                  backgroundColor: isEquipped ? 'var(--primary-light)' : 'var(--status-pending-bg)',
                                  color: isEquipped ? 'var(--primary)' : 'var(--status-pending-text)',
                                  border: `1px solid ${isEquipped ? 'var(--status-assigned-border)' : 'var(--status-pending-border)'}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.78rem',
                                  fontWeight: 800,
                                  flexShrink: 0,
                                }}
                              >
                                {initials}
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => setSelectedEmployeeForModal(emp)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    fontSize: '0.84rem',
                                    fontWeight: 700,
                                    color: 'var(--text-primary)',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  {emp.name}
                                </button>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)', marginTop: '2px', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                  <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                                    {emp.employeeId || 'ID Pending'}
                                  </span>
                                  {emp.designation && <span>• {emp.designation}</span>}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Building2 size={12} color="var(--primary)" />
                                {emp.department || 'General Admin'}
                              </span>
                              <span style={{ fontSize: '0.71rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <MapPin size={11} />
                                {emp.location || 'Primary Plant'}
                              </span>
                            </div>
                          </td>

                          <td>
                            {primaryMachine ? (
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                  <span
                                    className="font-mono"
                                    style={{
                                      fontSize: '0.7rem',
                                      fontWeight: 700,
                                      padding: '0.1rem 0.45rem',
                                      borderRadius: 'var(--radius-xs)',
                                      backgroundColor: 'var(--status-assigned-bg)',
                                      color: 'var(--status-assigned-text)',
                                      border: '1px solid var(--status-assigned-border)',
                                    }}
                                  >
                                    #{primaryMachine.assetNo || 'AST'}
                                  </span>
                                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                    {primaryMachine.make} {primaryMachine.model}
                                  </span>
                                </div>
                                <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                                  S/N: {primaryMachine.sr || 'N/A'} {primaryMachine.ipAddress ? `• IP: ${primaryMachine.ipAddress}` : ''}
                                </div>
                              </div>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-faint)', fontStyle: 'italic' }}>
                                No primary machine assigned
                              </span>
                            )}
                          </td>

                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              {displays.length > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 600 }}>
                                  <Monitor size={12} />
                                  <span>{displays.join(' + ')}</span>
                                </div>
                              )}

                              {peripherals.length > 0 ? (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                                  {peripherals.slice(0, 3).map((p, pIdx) => (
                                    <span
                                      key={pIdx}
                                      style={{
                                        fontSize: '0.68rem',
                                        padding: '0.08rem 0.4rem',
                                        borderRadius: 'var(--radius-xs)',
                                        backgroundColor: 'var(--bg-surface-elevated)',
                                        color: 'var(--text-secondary)',
                                        border: '1px solid var(--border-default)',
                                      }}
                                    >
                                      {p}
                                    </span>
                                  ))}
                                  {peripherals.length > 3 && (
                                    <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>
                                      +{peripherals.length - 3}
                                    </span>
                                  )}
                                </div>
                              ) : displays.length === 0 ? (
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Standard kit</span>
                              ) : null}
                            </div>
                          </td>

                          <td>
                            <span className={`badge ${isEquipped ? 'badge-available' : 'badge-warning'}`}>
                              <span
                                style={{
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: 'var(--radius-full)',
                                  backgroundColor: isEquipped ? 'var(--status-available-accent)' : 'var(--status-warning-accent)',
                                }}
                              />
                              {isEquipped ? `${empAssets.length} Unit(s) Issued` : 'Pending Allocation'}
                            </span>
                          </td>

                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.45rem' }}>
                              <button
                                type="button"
                                onClick={() => setSelectedEmployeeForModal(emp)}
                                className="btn btn-outline btn-xs"
                                title="View User Fleet & Print Undertaking"
                              >
                                <FileText size={12} color="var(--primary)" />
                                <span>Custody</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => (onAssignEmployee ? onAssignEmployee(emp) : onNavigate('asset-assign'))}
                                className="btn btn-ghost btn-xs"
                                title="Allocate Equipment"
                                style={{ color: 'var(--status-available-text)' }}
                              >
                                <UserPlus size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {filteredEmployees.length > empPageSize && (
              <div
                style={{
                  padding: '0.75rem 1.25rem',
                  borderTop: '1px solid var(--border-default)',
                  backgroundColor: 'var(--bg-surface-raised)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Page <strong style={{ color: 'var(--text-primary)' }}>{empPage}</strong> of {totalEmpPages} ({filteredEmployees.length} total)
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    disabled={empPage <= 1}
                    onClick={() => setEmpPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={13} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    disabled={empPage >= totalEmpPages}
                    onClick={() => setEmpPage((p) => Math.min(totalEmpPages, p + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* LEDGER MODE 2: BY HARDWARE DEPOT */}
        {ledgerMode === 'assets' && (
          <AssetTable
            assets={assets}
            categoryFilter="All"
            globalSearch={globalSearch}
            onViewDetails={onViewDetails}
            onAssign={onAssign}
            onTransfer={onTransfer}
            onReturn={onReturn}
            onMaintenanceReturn={onMaintenanceReturn}
            onMaintenance={onMaintenance}
            onEdit={onEdit}
            onRetire={onRetire}
            onDelete={onDelete}
          />
        )}
      </div>

      {/* Selected Employee Custody & Printable Undertaking Modal */}
      {selectedEmployeeForModal && (
        <EmployeeProfileModal
          employee={selectedEmployeeForModal}
          assets={assets}
          allEmployees={employees}
          onClose={() => setSelectedEmployeeForModal(null)}
          onViewAsset={onViewDetails}
          onAddNewAssign={() => {
            const emp = selectedEmployeeForModal;
            setSelectedEmployeeForModal(null);
            if (onAssignEmployee) onAssignEmployee(emp);
            else if (onAssign) onAssign(emp);
          }}
          onSuccess={() => {
            if (onRefresh) onRefresh();
            if (onNavigate) onNavigate('dashboard');
          }}
        />
      )}
    </div>
  );
}
