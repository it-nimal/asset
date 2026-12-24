import React, { useState, useEffect, useMemo } from 'react';
import {
  Archive,
  Trash2,
  RotateCcw,
  Search,
  X,
  Download,
  Eye,
  AlertTriangle,
  RefreshCw,
  ShieldAlert,
  Clock,
  User,
  Server,
  Printer,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';
import LoadingSpinner from '../common/LoadingAnimation';
import { compareSortValues, getMakeModelLabel } from '../../utils/tableSort';
import logo from '../photos/VitromedLogo.png';

const VIEW_TABS = [
  { id: 'all', label: 'All Archived' },
  { id: 'retired', label: 'Retired & Disposed' },
  { id: 'damaged', label: 'Damaged / Lost / Stolen' },
  { id: 'deleted', label: 'Deleted Records' },
];

export default function RetiredDeletedView({
  assets = [],
  onViewDetails,
  onDelete,
  onRefresh,
}) {
  const { user, isAdmin, isSuperAdmin } = useAuth();
  const canModify = isAdmin || isSuperAdmin;
  const toast = useToast();

  const [retiredList, setRetiredList] = useState([]);
  const [deletedList, setDeletedList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [plantFilter, setPlantFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('_eventDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedSnapshot, setSelectedSnapshot] = useState(null);
  const [restoringId, setRestoringId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getRetiredAndDeletedAssets();
      const payload = res?.data || res || {};
      setRetiredList(Array.isArray(payload.retiredAssets) ? payload.retiredAssets : []);
      setDeletedList(Array.isArray(payload.deletedAssets) ? payload.deletedAssets : []);
    } catch (err) {
      // Fallback to filtering in-memory assets if endpoint fails
      const fallbackRetired = (assets || []).filter((a) =>
        ['Retired', 'Disposed', 'Damaged', 'Lost', 'Stolen'].includes(a.status)
      );
      setRetiredList(fallbackRetired);
      toast.error(err.message || 'Failed to load deleted/retired records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [assets.length]);

  const combinedRows = useMemo(() => {
    const retiredMapped = retiredList.map((a) => ({
      ...a,
      _recordKind: ['Damaged', 'Lost', 'Stolen'].includes(a.status) ? 'damaged' : 'retired',
      _eventDate: a.updatedAt || a.createdAt,
      _actor: a.history?.[0]?.user || 'IT Admin',
      _reason: a.remarks || a.history?.[0]?.details || a.status,
    }));

    const deletedMapped = deletedList.map((d) => ({
      ...d,
      _recordKind: 'deleted',
      _eventDate: d.deletedAt,
      _actor: d.deletedBy || 'Admin',
      _reason: d.deleteDetails || d.remarks || 'Permanently Deleted',
    }));

    return [...retiredMapped, ...deletedMapped].sort((a, b) => {
      const ta = a._eventDate ? new Date(a._eventDate).getTime() : 0;
      const tb = b._eventDate ? new Date(b._eventDate).getTime() : 0;
      return tb - ta;
    });
  }, [retiredList, deletedList]);

  const counts = useMemo(() => {
    const retired = combinedRows.filter((r) => r._recordKind === 'retired').length;
    const damaged = combinedRows.filter((r) => r._recordKind === 'damaged').length;
    const deleted = combinedRows.filter((r) => r._recordKind === 'deleted').length;
    return {
      all: combinedRows.length,
      retired,
      damaged,
      deleted,
    };
  }, [combinedRows]);

  const plantOptions = useMemo(() => {
    const s = new Set(combinedRows.map((r) => r.plant).filter(Boolean));
    return ['All', ...Array.from(s).sort()];
  }, [combinedRows]);

  const typeOptions = useMemo(() => {
    const s = new Set(combinedRows.map((r) => r.deviceType).filter(Boolean));
    return ['All', ...Array.from(s).sort()];
  }, [combinedRows]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return combinedRows.filter((row) => {
      if (activeTab !== 'all' && row._recordKind !== activeTab) return false;
      if (plantFilter !== 'All' && row.plant !== plantFilter) return false;
      if (typeFilter !== 'All' && row.deviceType !== typeFilter) return false;
      if (q) {
        const hay = [
          row.assetNo,
          row.sr,
          row.make,
          row.model,
          row.deviceType,
          row.userName,
          row.department,
          row.plant,
          row.hostName,
          row.ipAddress,
          row.status,
          row._reason,
          row._actor,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [combinedRows, activeTab, plantFilter, typeFilter, searchTerm]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown size={12} color="var(--text-faint)" />;
    return sortOrder === 'asc' ? <ArrowUp size={12} color="#38bdf8" /> : <ArrowDown size={12} color="#38bdf8" />;
  };

  const sortedRows = useMemo(() => {
    const getSortValue = (r) => {
      if (sortBy === 'model') return getMakeModelLabel(r);
      if (sortBy === '_eventDate') {
        const t = r._eventDate ? new Date(r._eventDate).getTime() : NaN;
        return Number.isNaN(t) ? '' : t;
      }
      return r[sortBy] ?? '';
    };
    return [...filteredRows].sort((a, b) => compareSortValues(getSortValue(a), getSortValue(b), sortOrder));
  }, [filteredRows, sortBy, sortOrder]);

  const handleRestoreRetired = async (asset) => {
    if (!window.confirm(`Restore ${asset.assetNo || asset.sr} (${asset.make} ${asset.model}) back to Available inventory?`)) {
      return;
    }
    setRestoringId(asset._id);
    try {
      const res = await api.restoreRetiredAsset(asset._id, {
        actorName: user?.name || 'IT Admin',
        remarks: 'Restored from Retired/Archived Systems',
      });
      toast.success(res.message || 'Asset restored to Available stock');
      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error(err.message || 'Failed to restore asset');
    } finally {
      setRestoringId(null);
    }
  };

  const handleRestoreDeleted = async (row) => {
    if (!window.confirm(`Restore deleted record ${row.assetNo} (${row.make} ${row.model}) back into Available inventory?`)) {
      return;
    }
    setRestoringId(row._id);
    try {
      const res = await api.restoreDeletedAsset(row.auditLogId, {
        actorName: user?.name || 'IT Admin',
      });
      toast.success(res.message || 'Deleted asset restored to Available stock');
      setSelectedSnapshot(null);
      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error(err.message || 'Failed to restore deleted asset');
    } finally {
      setRestoringId(null);
    }
  };

  const handleExportCSV = () => {
    if (filteredRows.length === 0) {
      return toast.warning('No records match current filters to export.');
    }
    const headers = [
      'Record State',
      'Asset Tag',
      'Serial Number',
      'Device Type',
      'Make',
      'Model',
      'Plant',
      'Department',
      'Last Custodian',
      'Hostname',
      'IP Address',
      'Action By',
      'Date',
      'Reason / Notes',
    ];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...filteredRows.map((r) =>
        [
          esc(r.status),
          esc(r.assetNo),
          esc(r.sr),
          esc(r.deviceType),
          esc(r.make),
          esc(r.model),
          esc(r.plant),
          esc(r.department),
          esc(r.userName),
          esc(r.hostName),
          esc(r.ipAddress),
          esc(r._actor),
          esc(r._eventDate ? new Date(r._eventDate).toLocaleString() : ''),
          esc(r._reason),
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Retired_Deleted_Systems_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredRows.length} archived records`);
  };

  const getStatusBadgeStyle = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'deleted') {
      return {
        bg: 'var(--status-lost-bg)',
        color: 'var(--status-lost-text)',
        border: 'var(--status-lost-border)',
      };
    }
    if (['damaged', 'lost', 'stolen'].includes(s)) {
      return {
        bg: 'var(--status-warning-bg)',
        color: 'var(--status-warning-text)',
        border: 'var(--status-warning-border)',
      };
    }
    return {
      bg: 'var(--status-retired-bg)',
      color: 'var(--status-retired-text)',
      border: 'var(--status-retired-border)',
    };
  };

  return (
    <div className="page-container retired-print-wrapper">
      <style>{`
        .retired-print-only {
          display: none;
        }
        @media print {
          @page {
            size: A4 landscape;
            margin: 8mm 10mm;
          }
          .retired-print-wrapper {
            padding: 0 !important;
            max-width: 100% !important;
            background: #ffffff !important;
            color: #0f172a !important;
          }
          .retired-print-only {
            display: block !important;
          }
          .retired-print-wrapper .table-container {
            border: 1px solid #cbd5e1 !important;
            border-radius: 4px !important;
          }
          .retired-print-wrapper .table-modern th {
            background: #0f172a !important;
            color: #ffffff !important;
            font-size: 7.5pt !important;
            padding: 5px 7px !important;
          }
          .retired-print-wrapper .table-modern td {
            font-size: 7.5pt !important;
            padding: 4.5px 7px !important;
            border-bottom: 1px solid #e2e8f0 !important;
            color: #0f172a !important;
          }
          .retired-print-wrapper .table-modern th:last-child,
          .retired-print-wrapper .table-modern td:last-child {
            display: none !important;
          }
        }
      `}</style>

      {/* Print-Only Executive Audit Header */}
      <div className="retired-print-only" style={{ marginBottom: '12px' }}>
        <div style={{ height: '4px', width: '100%', background: 'linear-gradient(90deg, #0f172a 0%, #dc2626 65%, #f59e0b 100%)', borderRadius: '2px', marginBottom: '8px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '8px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={logo} alt="Vitromed Logo" style={{ height: '38px', width: 'auto', objectFit: 'contain' }} />
            <div>
              <div style={{ fontSize: '13pt', fontWeight: 900, color: '#0f172a' }}>VITROMED HEALTHCARE</div>
              <div style={{ fontSize: '7pt', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Information Technology Governance • Hardware Disposal & Deletion Audit
              </div>
              <div style={{ fontSize: '9.5pt', fontWeight: 800, color: '#1e293b', marginTop: '2px' }}>
                Decommissioned, Damaged & Deleted Systems Register
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '7.5pt', border: '1px solid #cbd5e1', borderTop: '2.5px solid #dc2626', borderRadius: '4px', padding: '5px 10px', background: '#f8fafc' }}>
            <div><strong>DOC REF:</strong> <span style={{ fontFamily: 'monospace' }}>VTR/IT/ARCH-REG</span></div>
            <div><strong>PRINTED:</strong> {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
            <div><strong>RECORDS SHOWN:</strong> {filteredRows.length}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', background: '#0f172a', color: '#ffffff', padding: '6px 12px', borderRadius: '4px', borderLeft: '4px solid #f59e0b', fontSize: '7.5pt' }}>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>RETIRED / DISPOSED</div><div style={{ fontWeight: 800, fontSize: '9.5pt' }}>{counts.retired}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>DAMAGED / LOST</div><div style={{ fontWeight: 800, fontSize: '9.5pt', color: '#fbbf24' }}>{counts.damaged}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>DELETED SNAPSHOTS</div><div style={{ fontWeight: 800, fontSize: '9.5pt', color: '#f87171' }}>{counts.deleted}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>TOTAL EXITS</div><div style={{ fontWeight: 800, fontSize: '9.5pt', color: '#38bdf8' }}>{counts.all}</div></div>
        </div>
      </div>

      {/* Header */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
              Deleted & Retired Systems
            </h1>
            <span
              className="badge"
              style={{
                backgroundColor: 'var(--status-retired-bg)',
                color: 'var(--status-retired-text)',
                border: '1px solid var(--status-retired-border)',
                fontWeight: 700,
              }}
            >
              {counts.all} Archived Records
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem', marginBottom: 0 }}>
            Audit, inspect, export, or restore decommissioned, damaged, and deleted hardware assets.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button type="button" onClick={loadData} className="btn btn-outline btn-sm" disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : undefined} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-outline btn-sm">
            <Printer size={14} />
            <span>Print Register</span>
          </button>
          <button type="button" onClick={handleExportCSV} className="btn btn-primary btn-sm">
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div
        className="no-print"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div className="card" style={{ padding: '0.95rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: 'var(--status-retired-bg)', color: 'var(--status-retired-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Archive size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Retired / Disposed</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{counts.retired}</div>
          </div>
        </div>

        <div className="card" style={{ padding: '0.95rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Damaged / Lost</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--status-warning-text)' }}>{counts.damaged}</div>
          </div>
        </div>

        <div className="card" style={{ padding: '0.95rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: 'var(--status-lost-bg)', color: 'var(--status-lost-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Trash2 size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Deleted Snapshots</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--status-lost-text)' }}>{counts.deleted}</div>
          </div>
        </div>

        <div className="card" style={{ padding: '0.95rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '8px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Exits</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>{counts.all}</div>
          </div>
        </div>
      </div>

      {/* Filter Bar & Tabs */}
      <div className="card no-print" style={{ padding: '0.9rem 1.1rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {VIEW_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`btn btn-xs ${active ? 'btn-primary' : 'btn-outline'}`}
                  style={{ fontWeight: 600 }}
                >
                  <span>{t.label}</span>
                  <span style={{ opacity: 0.85 }}>({counts[t.id]})</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={plantFilter}
              onChange={(e) => setPlantFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', fontSize: '0.78rem', padding: '0.3rem 1.8rem 0.3rem 0.65rem' }}
            >
              {plantOptions.map((p) => (
                <option key={p} value={p}>
                  {p === 'All' ? 'All Facilities' : p}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', fontSize: '0.78rem', padding: '0.3rem 1.8rem 0.3rem 0.65rem' }}
            >
              {typeOptions.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Device Types' : t}
                </option>
              ))}
            </select>

            <div style={{ position: 'relative', width: '240px', maxWidth: '100%' }}>
              <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search tag, S/N, model, reason..."
                className="form-control"
                style={{ paddingLeft: '2rem', paddingRight: searchTerm ? '1.8rem' : '0.65rem', height: '32px', fontSize: '0.78rem' }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)' }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <div className="table-responsive-wrapper">
          <table className="table-modern">
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                <th onClick={() => handleSort('assetNo')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Asset Tag & S/N</span>
                    {getSortIcon('assetNo')}
                  </div>
                </th>
                <th onClick={() => handleSort('model')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Hardware / Model</span>
                    {getSortIcon('model')}
                  </div>
                </th>
                <th onClick={() => handleSort('userName')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Last User / Dept</span>
                    {getSortIcon('userName')}
                  </div>
                </th>
                <th onClick={() => handleSort('plant')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Facility</span>
                    {getSortIcon('plant')}
                  </div>
                </th>
                <th onClick={() => handleSort('status')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Status</span>
                    {getSortIcon('status')}
                  </div>
                </th>
                <th onClick={() => handleSort('_eventDate')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Date & Reason</span>
                    {getSortIcon('_eventDate')}
                  </div>
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && combinedRows.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <LoadingSpinner message="Loading archived records" padding="3.25rem 1rem" />
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3.25rem 1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
                      <Archive size={32} color="var(--text-faint)" />
                      <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                        No Deleted or Retired Systems Found
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', maxWidth: '380px' }}>
                        {combinedRows.length === 0
                          ? 'All hardware systems are currently active or available in stock. Retired, damaged, and deleted assets will appear here automatically.'
                          : 'No records match your active search or filter criteria.'}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedRows.map((row, idx) => {
                  const badge = getStatusBadgeStyle(row.status);
                  const isDeleted = row._recordKind === 'deleted';
                  const isBusy = restoringId === row._id;
                  return (
                    <tr key={row._id || row.auditLogId}>
                      <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {idx + 1}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span
                            onClick={() => (isDeleted ? setSelectedSnapshot(row) : onViewDetails && onViewDetails(row, 'overview'))}
                            style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
                          >
                            {row.assetNo || 'N/A'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
                            S/N: {row.sr || 'N/A'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {row.make} {row.model}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {row.deviceType}{row.hostName ? ` • Host: ${row.hostName}` : ''}{row.ipAddress && row.ipAddress !== 'N/A' ? ` (${row.ipAddress})` : ''}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {row.userName || 'Unassigned'}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {row.department || 'General'}
                        </div>
                      </td>

                      <td>
                        <span style={{ color: 'var(--text-secondary)' }}>{row.plant || 'Vitromed'}</span>
                      </td>

                      <td>
                        <span
                          className="badge"
                          style={{
                            backgroundColor: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            fontWeight: 700,
                          }}
                        >
                          {row.status}
                        </span>
                      </td>

                      <td style={{ maxWidth: '280px' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {row._eventDate ? new Date(row._eventDate).toLocaleDateString('en-GB') : 'N/A'} • {row._actor}
                        </div>
                        <div
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--text-secondary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={row._reason}
                        >
                          {row._reason || 'No notes'}
                        </div>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <button
                            type="button"
                            onClick={() => (isDeleted ? setSelectedSnapshot(row) : onViewDetails && onViewDetails(row, 'overview'))}
                            className="btn btn-ghost btn-icon btn-xs"
                            title={isDeleted ? 'Inspect Deleted Snapshot' : 'View Asset Details'}
                          >
                            <Eye size={14} />
                          </button>

                          {canModify && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => (isDeleted ? handleRestoreDeleted(row) : handleRestoreRetired(row))}
                              className="btn btn-outline btn-xs"
                              style={{ color: 'var(--status-available-text)', borderColor: 'var(--status-available-border)' }}
                              title="Restore back to Available Stock"
                            >
                              <RotateCcw size={12} />
                              <span>{isBusy ? 'Restoring...' : 'Restore'}</span>
                            </button>
                          )}

                          {!isDeleted && canModify && onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(row)}
                              className="btn btn-ghost btn-icon btn-xs"
                              style={{ color: 'var(--status-lost-text)' }}
                              title="Delete Permanently (Moves to Deleted Snapshots)"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print-Only Disposal Audit Footer */}
      <div className="retired-print-only" style={{ marginTop: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', paddingTop: '8px', borderTop: '1px solid #cbd5e1', fontSize: '7.5pt' }}>
          <div style={{ flex: 1, border: '1px solid #cbd5e1', borderTop: '2px solid #0284c7', borderRadius: '4px', padding: '6px 10px', background: '#f8fafc', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, color: '#475569', fontSize: '6.5pt', textTransform: 'uppercase' }}>Prepared By (IT Operations)</div>
            <div style={{ height: '24px' }} />
            <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '3px', fontWeight: 700 }}>IT Infrastructure Administrator • Sign & Date</div>
          </div>
          <div style={{ flex: 1, border: '1px solid #cbd5e1', borderTop: '2px solid #0284c7', borderRadius: '4px', padding: '6px 10px', background: '#f8fafc', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, color: '#475569', fontSize: '6.5pt', textTransform: 'uppercase' }}>Approved By (Finance / IT Head)</div>
            <div style={{ height: '24px' }} />
            <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '3px', fontWeight: 700 }}>Head of IT / Asset Disposal Committee • Sign & Date</div>
          </div>
        </div>
      </div>

      {/* Deleted Asset Snapshot Modal */}
      {selectedSnapshot && (
        <div className="modal-overlay" onClick={() => setSelectedSnapshot(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trash2 size={17} color="var(--status-lost-text)" />
                <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800 }}>
                  Deleted System Snapshot • {selectedSnapshot.assetNo}
                </h3>
              </div>
              <button type="button" onClick={() => setSelectedSnapshot(null)} className="btn btn-ghost btn-icon btn-xs">
                <X size={16} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.82rem' }}>
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--status-lost-bg)',
                  border: '1px solid var(--status-lost-border)',
                  color: 'var(--status-lost-text)',
                }}
              >
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={14} />
                  <span>
                    Deleted by {selectedSnapshot.deletedBy} on{' '}
                    {selectedSnapshot.deletedAt ? new Date(selectedSnapshot.deletedAt).toLocaleString('en-GB') : 'N/A'}
                  </span>
                </div>
                {selectedSnapshot.deleteDetails && (
                  <div style={{ marginTop: '0.25rem', fontSize: '0.78rem' }}>{selectedSnapshot.deleteDetails}</div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', padding: '0.85rem', backgroundColor: 'var(--bg-surface-raised)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Device Type</div>
                  <div style={{ fontWeight: 700 }}>{selectedSnapshot.deviceType}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Make & Model</div>
                  <div style={{ fontWeight: 700 }}>{selectedSnapshot.make} {selectedSnapshot.model}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Serial Number</div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{selectedSnapshot.sr}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Previous Status</div>
                  <div style={{ fontWeight: 700 }}>{selectedSnapshot.previousStatus}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Last Custodian</div>
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <User size={12} /> {selectedSnapshot.userName || 'Unassigned'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Plant & Department</div>
                  <div style={{ fontWeight: 700 }}>{selectedSnapshot.plant} • {selectedSnapshot.department}</div>
                </div>
                {(selectedSnapshot.hostName || selectedSnapshot.ipAddress) && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Network Identity</div>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Server size={12} /> {selectedSnapshot.hostName || 'N/A'} • {selectedSnapshot.ipAddress || 'N/A'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" onClick={() => setSelectedSnapshot(null)} className="btn btn-outline btn-sm">
                Close
              </button>
              {canModify && (
                <button
                  type="button"
                  disabled={restoringId === selectedSnapshot._id}
                  onClick={() => handleRestoreDeleted(selectedSnapshot)}
                  className="btn btn-primary btn-sm"
                >
                  <RotateCcw size={14} />
                  <span>{restoringId === selectedSnapshot._id ? 'Restoring...' : 'Restore Asset to Stock'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
