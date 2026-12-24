import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Laptop,
  Monitor,
  AlertTriangle,
  ShieldCheck,
  KeyRound,
  Building2,
  Mail,
  X,
  Activity,
  Globe,
  RefreshCw,
  CheckCircle2,
  Cpu,
  HardDrive,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  Wrench,
  PackageCheck,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';
import LoadingSpinner from '../common/LoadingAnimation';
import { useAuth } from '../../context/AuthContext';
import { formatDateTimeIST } from '../../utils/date';

const USER_AUDIT_BADGES = {
  CREATE: { bg: 'var(--status-available-bg)', color: 'var(--status-available-text)' },
  ACKNOWLEDGE: { bg: 'var(--status-available-bg)', color: 'var(--status-available-text)' },
  TRANSFER_COMPLETED: { bg: 'var(--status-available-bg)', color: 'var(--status-available-text)' },
  UPDATE: { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)' },
  LOGIN: { bg: 'var(--primary-light)', color: 'var(--primary)' },
  LOGOUT: { bg: 'var(--bg-surface-elevated)', color: 'var(--text-muted)' },
};

export default function UserDashboard({ onRefresh }) {
  const { user } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [myAssets, setMyAssets] = useState([]);
  const [pendingTransfers, setPendingTransfers] = useState([]);
  const [activityStats, setActivityStats] = useState(null);
  const [acknowledgingTransferId, setAcknowledgingTransferId] = useState(null);
  const [acknowledgingAssetId, setAcknowledgingAssetId] = useState(null);

  // Activity filtering & pagination
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');
  const [assetScopeTab, setAssetScopeTab] = useState('personal');
  const [commonAssets, setCommonAssets] = useState([]);
  const [commonDeptFilter, setCommonDeptFilter] = useState('All');
  const [activityModuleFilter, setActivityModuleFilter] = useState('All');
  const [activitySearch, setActivitySearch] = useState('');
  const [activityPage, setActivityPage] = useState(1);
  const activityPageSize = 6;

  // Modals
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const [selectedAssetForIssue, setSelectedAssetForIssue] = useState(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [issueCategory, setIssueCategory] = useState('Hardware Performance');
  const [submittingIssue, setSubmittingIssue] = useState(false);

  const loadUserData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setSyncing(true);
      else setLoading(true);

      try {
        const cleanVal = (v) => {
          const s = String(v || '').trim().toLowerCase();
          return s && !['n/a', 'na', 'n\\a', 'none', '-', '--', 'null'].includes(s) ? s : '';
        };
        const userEmail = cleanVal(user?.email);
        const userEmpId = cleanVal(user?.employeeId || user?.empCode);
        const userName = cleanVal(user?.name);

        const [allAssetsRes, transfersRes, statsRes] = await Promise.allSettled([
          api.getAssets(),
          api.getTransfers(),
          user?.id ? api.getUserActivity(user.id) : Promise.resolve(null),
        ]);

        if (allAssetsRes.status === 'fulfilled') {
          const assetsList = allAssetsRes.value?.data || allAssetsRes.value || [];
          const personalList = [];
          const commonList = [];
          const hodDepts = Array.isArray(user?.hodDepartments) ? user.hodDepartments : [];
          const hodSlotIds = new Set(hodDepts.map((h) => String(h.hodAccountEmployeeId || '')));
          const hodSlotCodes = new Set(hodDepts.map((h) => cleanVal(h.hodAccountCode)));
          const hodSlotNames = new Set(hodDepts.map((h) => cleanVal(h.hodAccountName)));

          assetsList.forEach((a) => {
            const aMail = cleanVal(a.mailId);
            const aCode = cleanVal(a.empCode);
            const aUser = cleanVal(a.userName);
            const aEmpId = a.assignedEmployeeId ? String(a.assignedEmployeeId) : '';

            const isCommon =
              Boolean(a.isDepartmentCommonAsset) ||
              (aEmpId && hodSlotIds.has(aEmpId)) ||
              (aCode && hodSlotCodes.has(aCode)) ||
              (aUser && hodSlotNames.has(aUser));

            if (isCommon) {
              commonList.push(a);
            } else if (
              (userEmail && aMail === userEmail) ||
              (userEmpId && aCode === userEmpId) ||
              (userName && aUser === userName)
            ) {
              personalList.push(a);
            }
          });
          setMyAssets(personalList);
          setCommonAssets(commonList);
        }

        if (transfersRes.status === 'fulfilled') {
          const transfersList = transfersRes.value?.data || transfersRes.value || [];
          const activeStatuses = ['Pending', 'Approved', 'Handover Pending', 'Acknowledgement Pending'];
          const hodDepts = Array.isArray(user?.hodDepartments) ? user.hodDepartments : [];
          const hodSlotIds = new Set(hodDepts.map((h) => String(h.hodAccountEmployeeId || '')));
          const hodSlotCodes = new Set(hodDepts.map((h) => cleanVal(h.hodAccountCode)));
          const hodSlotNames = new Set(hodDepts.map((h) => cleanVal(h.hodAccountName)));

          const matching = transfersList.filter((t) => {
            if (!activeStatuses.includes(t.status)) return false;
            const toMail = cleanVal(t.toEmail);
            const toCode = cleanVal(t.toEmpCode);
            const toId = cleanVal(t.toEmployeeId);
            const toName = cleanVal(t.toEmployeeName);
            const isHodTransfer =
              Boolean(t.isDepartmentCommonTransfer) ||
              (t.toEmployeeId && hodSlotIds.has(String(t.toEmployeeId))) ||
              (toCode && hodSlotCodes.has(toCode)) ||
              (toId && hodSlotCodes.has(toId)) ||
              (toName && hodSlotNames.has(toName));

            if (isHodTransfer) return true;
            return (
              (userEmail && toMail === userEmail) ||
              (userEmpId && (toCode === userEmpId || toId === userEmpId)) ||
              (userName && toName === userName)
            );
          });
          setPendingTransfers(matching);
        }

        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setActivityStats(statsRes.value.data);
        }
      } catch (err) {
        console.warn('Could not load user workspace:', err);
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [user?.email, user?.employeeId, user?.empCode, user?.name, user?.id]
  );

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const handleAcknowledgeTransfer = async (transfer) => {
    const tId = transfer.transferId || transfer._id;
    setAcknowledgingTransferId(tId);
    try {
      await api.acknowledgeTransfer(tId, {
        actorName: user?.name || 'Employee',
        notes: `Transfer acknowledged by ${user?.name || 'Employee'} on ${new Date().toLocaleDateString('en-GB')}`,
      });
      // Optimistically clear from pending banner immediately
      setPendingTransfers((prev) => prev.filter((item) => (item.transferId || item._id) !== tId));
      toast.success(`Asset ${transfer.assetTag || transfer.assetSerial} custody confirmed!`, 'Transfer Acknowledged');
      await loadUserData({ silent: true });
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error('Failed to acknowledge transfer: ' + err.message);
    } finally {
      setAcknowledgingTransferId(null);
    }
  };

  const handleAcknowledgeAsset = async (asset) => {
    setAcknowledgingAssetId(asset._id);
    try {
      const res = await api.acknowledgeAssetReceipt(asset._id, {
        notes: `Receipt confirmed by ${user?.name || 'Employee'} on ${new Date().toLocaleDateString('en-GB')}`,
        actorName: user?.name || 'Employee',
      });
      // Optimistically mark acknowledged and clear any matching pending transfer
      const markAck = (list) =>
        list.map((a) =>
          a._id === asset._id
            ? { ...a, receiptAcknowledged: true, receiptAcknowledgedAt: new Date().toISOString() }
            : a
        );
      setMyAssets(markAck);
      setCommonAssets(markAck);
      setPendingTransfers((prev) =>
        prev.filter(
          (t) =>
            String(t.assetId || '') !== String(asset._id || '') &&
            (t.assetTag || '').toLowerCase() !== (asset.assetNo || '').toLowerCase()
        )
      );
      if (res?.alreadyAcknowledged) {
        toast.info(`Receipt for ${asset.assetNo} is already confirmed.`);
      } else {
        toast.success(`Asset ${asset.assetNo} receipt confirmed!`, 'Receipt Confirmed');
      }
      await loadUserData({ silent: true });
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error('Failed to confirm receipt: ' + err.message);
    } finally {
      setAcknowledgingAssetId(null);
    }
  };

  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    if (!selectedAssetForIssue || !issueDescription.trim()) return;

    setSubmittingIssue(true);
    try {
      await api.reportAssetIssue(selectedAssetForIssue._id, {
        issueDescription: issueDescription.trim(),
        issueCategory,
        priority: 'Medium',
        employeeName: user?.name || selectedAssetForIssue.userName || 'Employee',
        reportedBy: user?.name || 'Employee',
      });

      toast.success('Support ticket submitted to IT Maintenance Helpdesk!', 'Ticket Created');
      setSelectedAssetForIssue(null);
      setIssueDescription('');
      await loadUserData({ silent: true });
    } catch (err) {
      toast.error('Failed to submit ticket: ' + err.message);
    } finally {
      setSubmittingIssue(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      return toast.error('Please enter both current and new password');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('New password and confirmation do not match');
    }
    if (newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters long');
    }

    setChangingPassword(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      toast.success('Your password has been changed successfully!');
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await loadUserData({ silent: true });
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  // Filtered & paginated activity records
  const allActivities = useMemo(() => activityStats?.recentActivity || [], [activityStats]);

  const filteredActivities = useMemo(() => {
    return allActivities.filter((log) => {
      if (activityModuleFilter !== 'All') {
        const mod = (log.module || '').toLowerCase();
        if (activityModuleFilter === 'Auth' && mod !== 'auth') return false;
        if (activityModuleFilter === 'Assets' && mod !== 'assets' && mod !== 'transfers') return false;
      }
      if (activitySearch.trim()) {
        const q = activitySearch.toLowerCase();
        const text = `${log.action || ''} ${log.module || ''} ${log.description || log.details || ''} ${log.ipAddress || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [allActivities, activityModuleFilter, activitySearch]);

  useEffect(() => {
    setActivityPage(1);
  }, [activityModuleFilter, activitySearch]);

  const totalActivityPages = Math.max(1, Math.ceil(filteredActivities.length / activityPageSize));
  const paginatedActivities = useMemo(() => {
    const start = (activityPage - 1) * activityPageSize;
    return filteredActivities.slice(start, start + activityPageSize);
  }, [filteredActivities, activityPage]);

  const hodDepartmentNames = useMemo(() => {
    const set = new Set();
    (user?.hodDepartments || []).forEach((h) => {
      if (h?.name) set.add(h.name);
    });
    commonAssets.forEach((a) => {
      const deptName = a.commonAssetDepartment || a.department;
      if (deptName) set.add(deptName);
    });
    return Array.from(set).sort();
  }, [user?.hodDepartments, commonAssets]);

  const isHodUser = hodDepartmentNames.length > 0;
  const activeTabAssets = assetScopeTab === 'common' && isHodUser ? commonAssets : myAssets;

  const unacknowledgedCount = useMemo(
    () => [...myAssets, ...commonAssets].filter((a) => !a.receiptAcknowledged).length,
    [myAssets, commonAssets]
  );

  const myDeviceTypeOptions = useMemo(() => {
    const set = new Set();
    activeTabAssets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [activeTabAssets]);

  const filteredMyAssets = useMemo(() => {
    return activeTabAssets.filter((a) => {
      if (deviceTypeFilter !== 'All' && (a.deviceType || '').trim() !== deviceTypeFilter) return false;
      if (assetScopeTab === 'common' && commonDeptFilter !== 'All') {
        const deptName = a.commonAssetDepartment || a.department || '';
        if (deptName !== commonDeptFilter) return false;
      }
      return true;
    });
  }, [activeTabAssets, deviceTypeFilter, assetScopeTab, commonDeptFilter]);

  return (
    <div className="page-container">
      {/* Header Profile Banner (Theme-Adaptive) */}
      <div className="dash-hero-banner">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: 800,
                boxShadow: '0 4px 12px var(--primary-glow)',
                flexShrink: 0,
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
                  {user?.name || 'Staff User'}
                </h1>
                <span className="badge badge-info">Employee Workspace</span>
                {isHodUser && (
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.14)',
                      color: '#7c3aed',
                      border: '1px solid rgba(139, 92, 246, 0.28)',
                    }}
                  >
                    HOD • {hodDepartmentNames.join(', ')}
                  </span>
                )}
                {pendingTransfers.length === 0 && unacknowledgedCount === 0 && myAssets.length > 0 && (
                  <span className="badge badge-available">Custody Verified</span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', marginTop: '0.35rem', color: 'var(--text-muted)', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Mail size={14} color="var(--primary)" />
                  {user?.email || 'user@vitromed.com'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Building2 size={14} color="var(--primary)" />
                  {user?.department || 'Operations'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowPasswordModal(true)}
            >
              <KeyRound size={14} />
              <span>Change Password</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={loading || syncing}
              onClick={() => loadUserData({ silent: true })}
            >
              <RefreshCw size={14} className={loading || syncing ? 'spin' : ''} />
              <span>{syncing ? 'Syncing...' : 'Sync Workspace'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Pending Custody Acknowledgement Alert */}
      {pendingTransfers.length > 0 && (
        <div
          className="card"
          style={{
            marginBottom: '1.25rem',
            padding: '1.1rem 1.25rem',
            backgroundColor: 'var(--status-warning-bg)',
            borderColor: 'var(--status-warning-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <ArrowRightLeft size={17} color="var(--status-warning-accent)" />
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--status-warning-text)', margin: 0 }}>
                Incoming Asset Transfers ({pendingTransfers.length})
              </h3>
            </div>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--status-warning-text)' }}>
              Accept transfer to move asset into your custody
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.65rem' }}>
            {pendingTransfers.map((t, idx) => {
              const tId = t.transferId || t._id;
              const isConfirming = acknowledgingTransferId === tId;
              return (
                <div
                  key={tId || idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    padding: '0.8rem 1rem',
                    backgroundColor: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.12rem 0.45rem',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                        }}
                      >
                        {t.transferId}
                      </span>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.12rem 0.45rem',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'var(--bg-surface-elevated)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {t.assetTag || t.assetSerial}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {t.assetMake} {t.assetModel}
                      </span>
                      {(t.isDepartmentCommonTransfer || String(t.toEmpCode || '').toUpperCase().startsWith('HOD-')) && (
                        <span
                          className="badge"
                          style={{
                            backgroundColor: 'rgba(139, 92, 246, 0.14)',
                            color: '#7c3aed',
                            border: '1px solid rgba(139, 92, 246, 0.25)',
                          }}
                        >
                          Common • {t.commonAssetDepartment || t.toDepartment || 'Dept'}
                        </span>
                      )}
                      <span className="badge badge-warning">{t.status}</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      From: <strong>{t.fromEmployeeName || 'IT Depot'}</strong>
                      {t.fromEmpCode ? ` (${t.fromEmpCode})` : ''}
                      {t.fromDepartment ? ` • ${t.fromDepartment}` : ''} • Reason: {t.reason || 'Employee Transfer'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
                    disabled={isConfirming}
                    onClick={() => handleAcknowledgeTransfer(t)}
                  >
                    <PackageCheck size={14} />
                    <span>{isConfirming ? 'Accepting...' : 'Accept Transfer'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI Stats Row */}
      <div className="dash-kpi-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="dash-kpi-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                My Assigned Hardware
              </div>
              <div className="dash-kpi-value" style={{ marginTop: '0.45rem' }}>{myAssets.length}</div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Laptop size={18} />
            </div>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Systems under your direct custody</div>
        </div>

        {isHodUser && (
          <div className="dash-kpi-card" style={{ cursor: 'pointer' }} onClick={() => setAssetScopeTab('common')}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Dept Common Assets
                </div>
                <div className="dash-kpi-value" style={{ marginTop: '0.45rem', color: '#7c3aed' }}>{commonAssets.length}</div>
              </div>
              <div className="dash-kpi-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#7c3aed' }}>
                <Building2 size={18} />
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Shared equipment ({hodDepartmentNames.join(', ')})</div>
          </div>
        )}

        <div className="dash-kpi-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Total Authentications
              </div>
              <div className="dash-kpi-value" style={{ marginTop: '0.45rem' }}>
                {activityStats?.totalLogins || user?.loginCount || 1}
              </div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--status-available-bg)', color: 'var(--status-available-text)' }}>
              <ShieldCheck size={18} />
            </div>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Successful system sign-ins</div>
        </div>

        <div className="dash-kpi-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Last Login IP
              </div>
              <div className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.55rem' }}>
                {activityStats?.lastLoginIp || user?.lastLoginIp || '127.0.0.1'}
              </div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' }}>
              <Globe size={18} />
            </div>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {activityStats?.lastLoginDate ? formatDateTimeIST(activityStats.lastLoginDate) : 'Current session active'}
          </div>
        </div>

        <div className="dash-kpi-card" style={{ cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Operations Logged
              </div>
              <div className="dash-kpi-value" style={{ marginTop: '0.45rem' }}>
                {activityStats?.totalOperations || allActivities.length}
              </div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--status-pending-bg)', color: 'var(--status-pending-text)' }}>
              <Activity size={18} />
            </div>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Recorded in Audit Trail</div>
        </div>
      </div>

      {/* Balanced 12-Column Main Workspace: Left = Assigned Hardware, Right = Activity History */}
      <div className="dash-bento-12" style={{ alignItems: 'start' }}>
        {/* Left 5 Cols: My Assets & Department Common Assets */}
        <div className="card dash-col-5" style={{ padding: '1.25rem' }}>
          {isHodUser && (
            <div
              style={{
                display: 'flex',
                gap: '0.35rem',
                padding: '0.25rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-raised)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1rem',
              }}
            >
              <button
                type="button"
                className={`btn btn-sm ${assetScopeTab === 'personal' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  setAssetScopeTab('personal');
                  setDeviceTypeFilter('All');
                }}
              >
                My Assets ({myAssets.length})
              </button>
              <button
                type="button"
                className={`btn btn-sm ${assetScopeTab === 'common' ? 'btn-primary' : 'btn-ghost'}`}
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  backgroundColor: assetScopeTab === 'common' ? '#7c3aed' : undefined,
                  borderColor: assetScopeTab === 'common' ? '#7c3aed' : undefined,
                }}
                onClick={() => {
                  setAssetScopeTab('common');
                  setDeviceTypeFilter('All');
                }}
              >
                Department Common Assets ({commonAssets.length})
              </button>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                {assetScopeTab === 'common' && isHodUser ? 'Department Common Assets' : 'My Assets'}
              </h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.18rem 0 0' }}>
                {assetScopeTab === 'common' && isHodUser
                  ? `Shared equipment assigned to ${hodDepartmentNames.join(', ')} HOD slot`
                  : 'Equipment registered under your direct custody'}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {assetScopeTab === 'common' && isHodUser && hodDepartmentNames.length > 1 && (
                <select
                  value={commonDeptFilter}
                  onChange={(e) => setCommonDeptFilter(e.target.value)}
                  className="form-select"
                  style={{ padding: '0.25rem 1.7rem 0.25rem 0.6rem', fontSize: '0.75rem', width: 'auto' }}
                  aria-label="Filter common assets by department"
                >
                  <option value="All">All My Depts</option>
                  {hodDepartmentNames.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              )}
              <select
                value={deviceTypeFilter}
                onChange={(e) => setDeviceTypeFilter(e.target.value)}
                className="form-select"
                style={{ padding: '0.25rem 1.7rem 0.25rem 0.6rem', fontSize: '0.75rem', width: 'auto' }}
                aria-label="Filter assigned hardware by Device Type"
              >
                <option value="All">All Device Types</option>
                {myDeviceTypeOptions.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
              <span className="badge badge-info">
                {filteredMyAssets.length} unit{filteredMyAssets.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading assigned hardware" padding="2.5rem 1rem" />
          ) : filteredMyAssets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
              <Laptop size={36} style={{ color: 'var(--text-faint)', margin: '0 auto 0.65rem' }} />
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {activeTabAssets.length === 0
                  ? assetScopeTab === 'common' && isHodUser
                    ? 'No common department assets assigned yet'
                    : 'No hardware currently assigned'
                  : 'No matching devices'}
              </div>
              <p style={{ fontSize: '0.76rem', maxWidth: '340px', margin: '0.35rem auto 0' }}>
                {activeTabAssets.length === 0
                  ? assetScopeTab === 'common' && isHodUser
                    ? `Common equipment assigned to your department's HOD slot will appear here automatically.`
                    : `If you have received physical equipment, ask IT Administration to issue it to ${user?.email || 'your account'}.`
                  : 'Try selecting All Device Types to view your assigned hardware.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {filteredMyAssets.map((asset) => {
                const isGood = asset.workingCondition === 'Good' || asset.workingCondition === 'New' || !asset.workingCondition;
                const isAcked = Boolean(asset.receiptAcknowledged);
                const deviceTypeLower = (asset.deviceType || '').toLowerCase();
                const isDesktop = deviceTypeLower.includes('desktop');
                const isPrinter =
                  deviceTypeLower.includes('printer') ||
                  deviceTypeLower.includes('scanner') ||
                  deviceTypeLower.includes('copier') ||
                  deviceTypeLower.includes('mfp');
                const cleanField = (val) => {
                  const s = String(val || '').trim();
                  return s && !['n/a', 'na', 'n\\a', 'none', 'nil', '-', '--', 'null'].includes(s.toLowerCase()) ? s : '';
                };
                const validIp = cleanField(asset.ipAddress || asset.managementIp || asset.specifications?.ipAddress);
                const validHostName = cleanField(asset.hostName || asset.specifications?.hostName || asset.specifications?.connectedHost);
                const peripherals = (asset.accessories || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);

                return (
                  <div
                    key={asset._id}
                    style={{
                      padding: '1.1rem',
                      borderRadius: 'var(--radius-lg)',
                      backgroundColor: 'var(--bg-surface-raised)',
                      border: `1px solid ${isAcked ? 'var(--border-default)' : 'var(--status-pending-border)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.85rem',
                    }}
                  >
                    {/* Top Badges */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span className="badge badge-info">
                          {isDesktop ? <Monitor size={11} /> : <Laptop size={11} />}
                          {asset.deviceType || 'Hardware'}
                        </span>
                        <span className={`badge ${isGood ? 'badge-available' : 'badge-warning'}`}>
                          {asset.workingCondition || 'Good'}
                        </span>
                      </div>

                      {isAcked ? (
                        <span className="badge badge-available" title={asset.receiptAcknowledgedAt ? formatDateTimeIST(asset.receiptAcknowledgedAt) : 'Receipt Verified'}>
                          <CheckCircle2 size={11} />
                          Receipt Confirmed
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          Receipt Pending
                        </span>
                      )}
                    </div>

                    {/* Title & Identifiers */}
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {asset.make} {asset.model}
                      </div>
                      <div className="font-mono" style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Tag: <strong style={{ color: 'var(--primary)' }}>{asset.assetNo || 'N/A'}</strong> • S/N: {asset.sr || asset.serialNo || 'N/A'}
                      </div>
                    </div>

                    {/* Structured Specs Grid */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '0.55rem',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.75rem',
                      }}
                    >
                      {asset.processor && (
                        <div style={{ gridColumn: 'span 2' }}>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Cpu size={11} /> {isPrinter ? 'Print Technology' : 'Processor'}
                          </div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '1px' }}>{asset.processor}</div>
                        </div>
                      )}
                      {asset.ramSize && (
                        <div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>Memory</div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '1px' }}>{asset.ramSize}</div>
                        </div>
                      )}
                      {asset.storage && (
                        <div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <HardDrive size={11} /> {isPrinter ? 'Toner / Cartridge' : 'Storage'}
                          </div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '1px' }}>{asset.storage}</div>
                        </div>
                      )}
                      {validHostName && (
                        <div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Monitor size={11} /> Host Name
                          </div>
                          <div className="font-mono" style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '1px' }}>{validHostName}</div>
                        </div>
                      )}
                      {validIp && (
                        <div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Globe size={11} /> IP Address
                          </div>
                          <div className="font-mono" style={{ fontWeight: 700, color: 'var(--primary)', marginTop: '1px' }}>{validIp}</div>
                        </div>
                      )}
                    </div>

                    {/* Peripheral Chips */}
                    {peripherals.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                          Included Peripherals
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {peripherals.map((item, idx) => (
                            <span
                              key={idx}
                              style={{
                                fontSize: '0.71rem',
                                padding: '0.16rem 0.5rem',
                                borderRadius: 'var(--radius-xs)',
                                backgroundColor: 'var(--bg-surface)',
                                border: '1px solid var(--border-default)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Bar */}
                    <div style={{ borderTop: '1px solid var(--border-default)', paddingTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {!isAcked && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={acknowledgingAssetId === asset._id}
                          onClick={() => handleAcknowledgeAsset(asset)}
                          style={{ flex: 1, fontSize: '0.76rem' }}
                        >
                          <CheckCircle2 size={13} />
                          <span>{acknowledgingAssetId === asset._id ? 'Confirming...' : 'Confirm Receipt'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelectedAssetForIssue(asset)}
                        style={{
                          flex: 1,
                          fontSize: '0.76rem',
                          color: 'var(--status-warning-text)',
                          borderColor: 'var(--status-warning-border)',
                          backgroundColor: 'var(--bg-surface)',
                        }}
                      >
                        <Wrench size={13} />
                        <span>Report Hardware Issue</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 7 Cols: My Activity History */}
        <div className="card dash-col-7" style={{ padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              padding: '1.1rem 1.25rem',
              borderBottom: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-surface-raised)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  My Activity History
                </h2>
                <span className="badge badge-maintenance">{filteredActivities.length} events</span>
              </div>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '0.18rem 0 0' }}>
                Recent authentication sessions and asset custody actions
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div className="dash-segmented">
                {['All', 'Assets', 'Auth'].map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setActivityModuleFilter(mod)}
                    className={`dash-segmented-btn ${activityModuleFilter === mod ? 'active-primary' : ''}`}
                    style={{ padding: '0.24rem 0.6rem', fontSize: '0.72rem' }}
                  >
                    {mod}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', width: '170px' }}>
                <Search
                  size={13}
                  style={{
                    position: 'absolute',
                    left: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-faint)',
                  }}
                />
                <input
                  type="text"
                  placeholder="Filter logs..."
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  className="input-field"
                  style={{ height: '30px', paddingLeft: '26px', paddingRight: activitySearch ? '24px' : '8px', fontSize: '0.75rem' }}
                />
                {activitySearch && (
                  <button
                    type="button"
                    onClick={() => setActivitySearch('')}
                    style={{
                      position: 'absolute',
                      right: '6px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-faint)',
                      display: 'flex',
                    }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Loading activity history...
            </div>
          ) : paginatedActivities.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              No matching activity records found.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table-modern">
                <thead>
                  <tr>
                    <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Description</th>
                    <th>IP Address</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedActivities.map((log, idx) => {
                    const actStyle = USER_AUDIT_BADGES[log.action] || {
                      bg: 'var(--status-lost-bg)',
                      color: 'var(--status-lost-text)',
                    };
                    return (
                      <tr key={log._id || log.auditId || idx}>
                        <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {(activityPage - 1) * activityPageSize + idx + 1}
                        </td>
                        <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: '0.74rem' }}>
                          {formatDateTimeIST(log.timestamp || log.createdAt)}
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                            <span
                              style={{
                                fontWeight: 700,
                                fontSize: '0.67rem',
                                padding: '0.13rem 0.42rem',
                                borderRadius: 'var(--radius-xs)',
                                backgroundColor: actStyle.bg,
                                color: actStyle.color,
                              }}
                            >
                              {log.action}
                            </span>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>{log.module}</span>
                          </div>
                        </td>
                        <td style={{ maxWidth: '280px' }} title={log.description || log.details || ''}>
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.78rem', color: 'var(--text-primary)' }}>
                            {log.description || log.details || 'User operation'}
                          </div>
                        </td>
                        <td className="font-mono" style={{ color: 'var(--text-muted)', fontSize: '0.73rem', whiteSpace: 'nowrap' }}>
                          {log.ipAddress || '127.0.0.1'}
                        </td>
                        <td>
                          <span className={`badge ${log.status === 'SUCCESS' ? 'badge-available' : 'badge-warning'}`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {filteredActivities.length > activityPageSize && (
            <div
              style={{
                padding: '0.7rem 1.25rem',
                borderTop: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface-raised)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Page <strong style={{ color: 'var(--text-primary)' }}>{activityPage}</strong> of {totalActivityPages}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  disabled={activityPage <= 1}
                  onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={13} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  disabled={activityPage >= totalActivityPages}
                  onClick={() => setActivityPage((p) => Math.min(totalActivityPages, p + 1))}
                >
                  <span>Next</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Change Password</h3>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setShowPasswordModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleChangePassword}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter existing password"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password (min 6 characters)</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={changingPassword}
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {selectedAssetForIssue && (
        <div className="modal-overlay" onClick={() => setSelectedAssetForIssue(null)}>
          <div className="modal-content" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Report Hardware Issue</h3>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setSelectedAssetForIssue(null)}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitIssue}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ padding: '0.65rem 0.85rem', backgroundColor: 'var(--bg-surface-raised)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', border: '1px solid var(--border-default)' }}>
                  <strong>{selectedAssetForIssue.make} {selectedAssetForIssue.model}</strong> ({selectedAssetForIssue.assetNo})
                </div>
                <div className="form-group">
                  <label className="form-label">Issue Category</label>
                  <select
                    className="form-select"
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                  >
                    <option value="Hardware Performance">Hardware Performance / Slowdown</option>
                    <option value="Screen / Display">Screen / Display Flickering or Broken</option>
                    <option value="Power / Battery">Battery Dying / Not Charging</option>
                    <option value="Keyboard / Mouse">Keyboard / Mouse / Input Fault</option>
                    <option value="Network / Wi-Fi">Network / Wi-Fi Disconnecting</option>
                    <option value="Physical Damage">Physical Casing Damage</option>
                    <option value="Software / OS Crash">Blue Screen / OS Crashing</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Issue Description</label>
                  <textarea
                    className="form-textarea"
                    rows={4}
                    required
                    placeholder="Please explain the issue or error symptoms you are experiencing..."
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedAssetForIssue(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submittingIssue}
                >
                  {submittingIssue ? 'Submitting...' : 'Submit Support Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
