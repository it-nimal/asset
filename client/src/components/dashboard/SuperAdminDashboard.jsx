import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Activity,
  Users,
  Settings,
  Database,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDateTimeIST } from '../../utils/date';

const ROLE_BADGE_MAP = {
  'Super Admin': { bg: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6', border: 'rgba(139, 92, 246, 0.35)' },
  Admin: { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)', border: 'var(--status-assigned-border)' },
  User: { bg: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)', border: 'var(--border-default)' },
};

const AUDIT_ACTION_MAP = {
  CREATE: { bg: 'var(--status-available-bg)', color: 'var(--status-available-text)' },
  UPDATE: { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)' },
  DELETE: { bg: 'var(--status-lost-bg)', color: 'var(--status-lost-text)' },
  LOGIN: { bg: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)' },
  FAILED_LOGIN: { bg: 'var(--status-warning-bg)', color: 'var(--status-warning-text)' },
  ROLE_CHANGE: { bg: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' },
  PERMISSION_CHANGE: { bg: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' },
};

export default function SuperAdminDashboard({ stats, onNavigate, modeSwitcher }) {
  const { user } = useAuth();

  const [usersList, setUsersList] = useState([]);
  const [recentAuditLogs, setRecentAuditLogs] = useState([]);
  const [failedLoginCount, setFailedLoginCount] = useState(0);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadSuperAdminData = async () => {
    setLoading(true);
    try {
      const [usersRes, logsRes, failedRes, healthRes] = await Promise.allSettled([
        api.getUsers(),
        api.getAuditLogs({ limit: 12, sort: 'newest' }),
        api.getAuditLogs({ action: 'FAILED_LOGIN', limit: 1 }),
        api.getHealth(),
      ]);

      if (usersRes.status === 'fulfilled') {
        const list = usersRes.value?.data || usersRes.value || [];
        setUsersList(Array.isArray(list) ? list : []);
      }

      if (logsRes.status === 'fulfilled') {
        const list = logsRes.value?.data || logsRes.value || [];
        setRecentAuditLogs(Array.isArray(list) ? list : []);
      }

      if (failedRes.status === 'fulfilled') {
        const totalFailed =
          failedRes.value?.pagination?.total ||
          (Array.isArray(failedRes.value?.data) ? failedRes.value.data.length : 0);
        setFailedLoginCount(totalFailed);
      }

      if (healthRes.status === 'fulfilled') {
        setSystemHealth(healthRes.value);
      }
    } catch (err) {
      console.warn('Super Admin Dashboard sync error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuperAdminData();
  }, []);

  // Live real-time polling (every 8 seconds when autoRefresh is enabled)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(async () => {
      try {
        const res = await api.getAuditLogs({ limit: 12, sort: 'newest' });
        const list = res?.data || (Array.isArray(res) ? res : []);
        setRecentAuditLogs(Array.isArray(list) ? list : []);
      } catch {}
    }, 8000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const superAdminCount = usersList.filter((u) => (u.canonicalRole || u.role) === 'Super Admin').length;
  const adminCount = usersList.filter((u) => (u.canonicalRole || u.role) === 'Admin').length;
  const standardUserCount = usersList.filter((u) => (u.canonicalRole || u.role) === 'User').length;
  const activeUserCount = usersList.filter((u) => u.active !== false).length;
  const activePct = usersList.length > 0 ? Math.round((activeUserCount / usersList.length) * 100) : 0;
  const dbOnline = Boolean(systemHealth?.database?.connected || stats?.dbConnected);

  return (
    <div className="page-container">
      {/* Executive Command Header */}
      <div className="dash-hero-banner dash-hero-governance">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: 'var(--radius-xl)',
                backgroundColor: 'rgba(139, 92, 246, 0.14)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                color: '#8b5cf6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={26} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: 0 }}>
                  Super Admin Governance Center
                </h1>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.16rem 0.55rem',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'rgba(139, 92, 246, 0.12)',
                    color: '#8b5cf6',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                  }}
                >
                  Full System Ownership
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0.3rem 0 0' }}>
                Signed in as <strong style={{ color: 'var(--text-secondary)' }}>{user?.name}</strong> • Real-time audit surveillance, security events & RBAC permission controls.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            {modeSwitcher}

            <button
              type="button"
              className={`btn btn-sm ${autoRefresh ? 'btn-outline' : 'btn-secondary'}`}
              onClick={() => setAutoRefresh(!autoRefresh)}
              style={{
                borderColor: autoRefresh ? 'var(--status-available-border)' : 'var(--border-default)',
                color: autoRefresh ? 'var(--status-available-text)' : 'var(--text-muted)',
                backgroundColor: autoRefresh ? 'var(--status-available-bg)' : 'var(--bg-surface)',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: autoRefresh ? 'var(--status-available-accent)' : 'var(--text-faint)',
                }}
              />
              <span>{autoRefresh ? 'Live Stream (8s)' : 'Stream Paused'}</span>
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={loadSuperAdminData}
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Security & System Health KPI Cards */}
      <div className="dash-kpi-grid">
        <button type="button" className="dash-kpi-card" onClick={() => onNavigate('user-management')}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Total Accounts
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">{usersList.length}</span>
                <span className="badge badge-info">{adminCount + superAdminCount} privileged</span>
              </div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span>{superAdminCount} Super • {adminCount} Admin • {standardUserCount} User</span>
            <ArrowUpRight size={13} color="var(--text-faint)" />
          </div>
        </button>

        <button type="button" className="dash-kpi-card" onClick={() => onNavigate('user-management')}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Active Directory
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">{activeUserCount}</span>
                <span className="badge badge-available">{activePct}% enabled</span>
              </div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--status-available-bg)', color: 'var(--status-available-text)' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div style={{ width: '100%' }}>
            <div className="dash-progress-track">
              <div className="dash-progress-fill" style={{ width: `${activePct}%`, backgroundColor: 'var(--status-available-accent)' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              <span>{usersList.length - activeUserCount} deactivated</span>
              <ArrowUpRight size={13} color="var(--text-faint)" />
            </div>
          </div>
        </button>

        <button type="button" className="dash-kpi-card" onClick={() => onNavigate('audit-logs')}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Security Events
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.45rem' }}>
                <span className="dash-kpi-value">{failedLoginCount}</span>
                <span className={`badge ${failedLoginCount > 0 ? 'badge-warning' : 'badge-available'}`}>
                  {failedLoginCount > 0 ? 'Review' : 'Clean'}
                </span>
              </div>
            </div>
            <div
              className="dash-kpi-icon"
              style={{
                backgroundColor: failedLoginCount > 0 ? 'var(--status-lost-bg)' : 'var(--status-available-bg)',
                color: failedLoginCount > 0 ? 'var(--status-lost-text)' : 'var(--status-available-text)',
              }}
            >
              <ShieldAlert size={18} />
            </div>
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span>Failed login attempts logged</span>
            <ArrowUpRight size={13} color="var(--text-faint)" />
          </div>
        </button>

        <button type="button" className="dash-kpi-card" onClick={() => onNavigate('settings-master')}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Database Engine
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.55rem' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: dbOnline ? 'var(--status-available-text)' : 'var(--status-pending-text)' }}>
                  {dbOnline ? 'Online & Persistent' : 'Standby'}
                </span>
              </div>
            </div>
            <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Database size={18} />
            </div>
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span>Uptime: {systemHealth?.uptime ? `${Math.round(systemHealth.uptime / 60)} min` : 'Healthy'}</span>
            <ArrowUpRight size={13} color="var(--text-faint)" />
          </div>
        </button>
      </div>

      {/* Quick Governance Navigation Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <button
          type="button"
          className="card card-hoverable"
          style={{ padding: '1.2rem', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}
          onClick={() => onNavigate('user-management')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="dash-kpi-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' }}>
                <Lock size={17} />
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>User & Access Control</h3>
            </div>
            <ArrowRight size={15} color="var(--text-muted)" />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
            Manage accounts across all 3 roles, set granular permission overrides, and activate or deactivate users.
          </p>
        </button>

        <button
          type="button"
          className="card card-hoverable"
          style={{ padding: '1.2rem', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}
          onClick={() => onNavigate('audit-logs')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Activity size={17} />
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Full Audit Surveillance</h3>
            </div>
            <ArrowRight size={15} color="var(--text-muted)" />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
            Inspect complete enterprise audit trail, filter by actor IP, verify before/after values, and export CSVs.
          </p>
        </button>

        <button
          type="button"
          className="card card-hoverable"
          style={{ padding: '1.2rem', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}
          onClick={() => onNavigate('settings-master')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="dash-kpi-icon" style={{ backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning-text)' }}>
                <Settings size={17} />
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>System Master Settings</h3>
            </div>
            <ArrowRight size={15} color="var(--text-muted)" />
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
            Configure corporate plants, departments, asset lifecycle statuses, and database administration tools.
          </p>
        </button>
      </div>

      {/* Real-Time Live Audit Activity Ticker Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '1.15rem 1.35rem',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Real-Time Audit Trail Stream
              </h2>
              <span className="badge badge-available">LIVE</span>
            </div>
            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
              Append-only event stream capturing actor IP, timestamp, role, and state mutations.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('audit-logs')}
          >
            Open Full Audit Trail →
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table-modern">
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                <th>Audit ID / Time</th>
                <th>User / Actor</th>
                <th>Role</th>
                <th>Action</th>
                <th>Module</th>
                <th>IP Address</th>
                <th>Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAuditLogs.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                    {loading ? 'Loading live audit stream...' : 'No audit events recorded yet.'}
                  </td>
                </tr>
              ) : (
                recentAuditLogs.map((log, idx) => {
                  const roleName = log.userRole || log.role || 'User';
                  const roleStyle = ROLE_BADGE_MAP[roleName] || ROLE_BADGE_MAP.User;
                  const actStyle = AUDIT_ACTION_MAP[log.action] || {
                    bg: 'var(--bg-surface-elevated)',
                    color: 'var(--text-secondary)',
                  };

                  return (
                    <tr key={log.auditId || log._id || idx}>
                      <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {idx + 1}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div className="font-mono" style={{ fontWeight: 600, fontSize: '0.72rem', color: 'var(--text-primary)' }}>
                          {log.auditId || `AUD-${log._id?.slice(-8) || idx}`}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {formatDateTimeIST(log.timestamp || log.createdAt)}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {log.userFullName || log.username || log.user}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {log.username || log.user}
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '0.14rem 0.5rem',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: roleStyle.bg,
                            color: roleStyle.color,
                            border: `1px solid ${roleStyle.border}`,
                          }}
                        >
                          {roleName}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: '0.68rem',
                            padding: '0.15rem 0.5rem',
                            borderRadius: 'var(--radius-xs)',
                            backgroundColor: actStyle.bg,
                            color: actStyle.color,
                          }}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{log.module}</td>
                      <td className="font-mono" style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
                        {log.ipAddress || '127.0.0.1'}
                      </td>
                      <td style={{ maxWidth: '300px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {log.description || log.details || 'System event'}
                      </td>
                      <td>
                        <span className={`badge ${log.status === 'SUCCESS' ? 'badge-available' : 'badge-warning'}`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
