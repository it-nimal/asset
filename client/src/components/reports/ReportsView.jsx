import React, { useState, useMemo } from 'react';
import {
  Download,
  Printer,
  CheckCircle2,
  Package,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useToast } from '../common/Toast';
import { getStatusStyle } from '../../constants/statusConstants';
import { compareSortValues, getMakeModelLabel } from '../../utils/tableSort';
import logo from '../photos/VitromedLogo.png';

export const REPORT_TYPES = [
  { id: 'all-inventory', title: 'Complete Hardware Inventory', desc: 'Full registry of all hardware serials, models, custodians, and locations' },
  { id: 'by-dept', title: 'Assets by Department', desc: 'Breakdown of IT devices grouped across corporate business units' },
  { id: 'by-emp', title: 'Assets by Employee', desc: 'Auditable roster of equipment currently issued to staff' },
  { id: 'by-location', title: 'Assets by Facility & Plant', desc: 'Distribution across Vitromed manufacturing and operations plant' },
  { id: 'available', title: 'Available & In-Stock Systems', desc: 'Unassigned inventory ready for immediate provisioning' },
  { id: 'assigned', title: 'Active Assigned Assets', desc: 'Active deployment of computing hardware in live operations' },
  { id: 'retired', title: 'Retired & Disposed Units', desc: 'Decommissioned machines marked for recycling or safe disposal' },
  { id: 'lost', title: 'Lost or Security Incidents', desc: 'Incident-flagged devices requiring network credential revocation' },
  { id: 'warranty', title: 'OEM Warranty Expiry Report', desc: 'Hardware approaching 30-day and 60-day warranty expiration' },
  { id: 'maintenance', title: 'Maintenance & Service Report', desc: 'Authorized technician repair history and service tickets' },
  { id: 'software', title: 'Software License Compliance', desc: 'SAM subscription utilization, allocated seats, and compliance standing' },
  { id: 'purchase', title: 'Procurement & Inward Report', desc: 'Historical inward logs grouped by PO, vendor, and date' },
];

export default function ReportsView({ assets = [], software = [], maintenance = [] }) {
  const toast = useToast();
  const [selectedReport, setSelectedReport] = useState('all-inventory');
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('assetNo');
  const [sortOrder, setSortOrder] = useState('asc');

  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [assets]);

  const getReportData = () => {
    let base;
    switch (selectedReport) {
      case 'available':
        base = assets.filter((a) => a.status === 'Available' || a.status === 'In Stock');
        break;
      case 'assigned':
        base = assets.filter((a) => a.status === 'Assigned');
        break;
      case 'retired':
        base = assets.filter((a) => a.status === 'Retired' || a.status === 'Disposed');
        break;
      case 'lost':
        base = assets.filter((a) => a.status === 'Lost' || a.status === 'Stolen');
        break;
      case 'warranty': {
        const in60Days = new Date();
        in60Days.setDate(in60Days.getDate() + 60);
        base = assets.filter((a) => {
          const exp = a.warrantyExpiry || a.warrantyEndDate;
          return exp && new Date(exp) <= in60Days;
        });
        break;
      }
      default:
        base = assets;
        break;
    }
    if (deviceTypeFilter !== 'All') {
      return base.filter((a) => (a.deviceType || '').trim() === deviceTypeFilter);
    }
    return base;
  };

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

  const reportData = useMemo(() => {
    const raw = getReportData();
    const getSortValue = (a) => {
      if (sortBy === 'model') return getMakeModelLabel(a);
      return a[sortBy] ?? '';
    };
    return [...raw].sort((a, b) => compareSortValues(getSortValue(a), getSortValue(b), sortOrder));
  }, [assets, selectedReport, deviceTypeFilter, sortBy, sortOrder]);
  const currentRep = REPORT_TYPES.find((r) => r.id === selectedReport) || REPORT_TYPES[0];

  const handleExportCSV = () => {
    if (reportData.length === 0) return toast.warning('No data entries to export in this report');
    const headers = [
      'Asset Tag',
      'Serial No',
      'Type',
      'Make',
      'Model',
      'Status',
      'Custodian',
      'Department',
      'Location',
      'Purchase Date',
    ];
    const rows = reportData.map((a) => [
      a.assetNo || '',
      a.sr || '',
      a.deviceType || '',
      a.make || '',
      a.model || '',
      a.status || '',
      a.userName || 'Unassigned',
      a.department || '',
      a.plant || '',
      a.purchaseDate ? new Date(a.purchaseDate).toLocaleDateString() : '',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `Vitromed_${selectedReport}_Report_${Date.now()}.csv`;
    link.click();
    toast.success('Report CSV exported successfully');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="reports-print-wrapper" style={{ padding: '1.5rem 2rem 4rem', maxWidth: '1440px', margin: '0 auto' }}>
      <style>{`
        .print-only-report-chrome {
          display: none;
        }
        @media print {
          @page {
            size: A4 landscape;
            margin: 8mm 10mm;
          }
          .reports-print-wrapper {
            padding: 0 !important;
            max-width: 100% !important;
            background: #ffffff !important;
            color: #0f172a !important;
          }
          .print-only-report-chrome {
            display: block !important;
          }
          .reports-print-wrapper .table-container {
            border: 1px solid #cbd5e1 !important;
            border-radius: 4px !important;
          }
          .reports-print-wrapper .table-modern th {
            background: #0f172a !important;
            color: #ffffff !important;
            font-size: 7.5pt !important;
            padding: 5px 7px !important;
          }
          .reports-print-wrapper .table-modern td {
            font-size: 7.5pt !important;
            padding: 4.5px 7px !important;
            border-bottom: 1px solid #e2e8f0 !important;
            color: #0f172a !important;
          }
          .reports-print-wrapper .table-modern tbody tr:nth-child(even) {
            background: #f8fafc !important;
          }
        }
      `}</style>

      {/* Executive Print-Only Report Letterhead */}
      <div className="print-only-report-chrome" style={{ marginBottom: '12px' }}>
        <div style={{ height: '4px', width: '100%', background: 'linear-gradient(90deg, #0f172a 0%, #0369a1 65%, #0284c7 100%)', borderRadius: '2px', marginBottom: '8px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '8px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={logo} alt="Vitromed Logo" style={{ height: '38px', width: 'auto', objectFit: 'contain' }} />
            <div>
              <div style={{ fontSize: '13pt', fontWeight: 900, color: '#0f172a', letterSpacing: '0.03em' }}>VITROMED HEALTHCARE</div>
              <div style={{ fontSize: '7pt', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Information Technology Division • Compliance & Audit Reporting
              </div>
              <div style={{ fontSize: '9.5pt', fontWeight: 800, color: '#1e293b', marginTop: '2px' }}>
                {currentRep.title}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '7.5pt', border: '1px solid #cbd5e1', borderTop: '2.5px solid #0284c7', borderRadius: '4px', padding: '5px 10px', background: '#f8fafc' }}>
            <div><strong>REPORT ID:</strong> <span style={{ fontFamily: 'monospace' }}>RPT-{selectedReport.toUpperCase()}</span></div>
            <div><strong>GENERATED:</strong> {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
            <div><strong>TOTAL RECORDS:</strong> {reportData.length}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', background: '#0f172a', color: '#ffffff', padding: '6px 12px', borderRadius: '4px', borderLeft: '4px solid #38bdf8', fontSize: '7.5pt' }}>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>TOTAL IN SCOPE</div><div style={{ fontWeight: 800, fontSize: '9.5pt', color: '#38bdf8' }}>{reportData.length}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>ASSIGNED</div><div style={{ fontWeight: 800, fontSize: '9.5pt' }}>{reportData.filter((a) => a.status === 'Assigned').length}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>AVAILABLE</div><div style={{ fontWeight: 800, fontSize: '9.5pt' }}>{reportData.filter((a) => ['Available', 'In Stock'].includes(a.status)).length}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>MAINTENANCE</div><div style={{ fontWeight: 800, fontSize: '9.5pt' }}>{reportData.filter((a) => a.status === 'Under Maintenance').length}</div></div>
          <div><div style={{ color: '#94a3b8', fontSize: '6.2pt', fontWeight: 700 }}>RETIRED / LOST</div><div style={{ fontWeight: 800, fontSize: '9.5pt' }}>{reportData.filter((a) => ['Retired', 'Disposed', 'Lost', 'Stolen', 'Damaged'].includes(a.status)).length}</div></div>
        </div>
      </div>

      {/* Header */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '1.75rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Auditable ITAM Compliance Reports
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Generate auditable records for ISO compliance, corporate procurement, warranty renewals, and asset rosters.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={handlePrint}
            className="btn btn-outline btn-sm"
          >
            <Printer size={14} />
            <span>Print Report</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="btn btn-primary btn-sm"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Report Categories Selector Grid */}
      <div
        className="no-print"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1.75rem',
        }}
      >
        {REPORT_TYPES.map((rep) => {
          const isSelected = selectedReport === rep.id;
          return (
            <div
              key={rep.id}
              onClick={() => setSelectedReport(rep.id)}
              className="card"
              style={{
                padding: '0.85rem 1rem',
                cursor: 'pointer',
                border: `1px solid ${isSelected ? 'var(--border-focus)' : 'var(--border-default)'}`,
                backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-surface)',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                  }}
                >
                  {rep.title}
                </span>
                {isSelected && <CheckCircle2 size={14} color="var(--primary)" />}
              </div>
              <p
                style={{
                  fontSize: '0.72rem',
                  color: isSelected ? 'var(--text-secondary)' : 'var(--text-muted)',
                  marginTop: '0.35rem',
                  lineHeight: 1.35,
                }}
              >
                {rep.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Generated Report Table */}
      <div className="table-container">
        <div
          className="no-print"
          style={{
            padding: '0.85rem 1.25rem',
            borderBottom: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            backgroundColor: 'var(--bg-surface-raised)',
          }}
        >
          <div>
            <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{currentRep.title}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.65rem' }}>
              ({reportData.length} records)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Device Type:</span>
            <select
              value={deviceTypeFilter}
              onChange={(e) => setDeviceTypeFilter(e.target.value)}
              className="form-select"
              style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
              aria-label="Filter report by Device Type"
            >
              <option value="All">All Device Types</option>
              {deviceTypeOptions.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table-modern">
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                <th onClick={() => handleSort('assetNo')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Asset Tag</span>
                    {getSortIcon('assetNo')}
                  </div>
                </th>
                <th onClick={() => handleSort('sr')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Serial Number</span>
                    {getSortIcon('sr')}
                  </div>
                </th>
                <th onClick={() => handleSort('model')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Hardware / Model</span>
                    {getSortIcon('model')}
                  </div>
                </th>
                <th onClick={() => handleSort('deviceType')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Device Type</span>
                    {getSortIcon('deviceType')}
                  </div>
                </th>
                <th onClick={() => handleSort('status')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Status</span>
                    {getSortIcon('status')}
                  </div>
                </th>
                <th onClick={() => handleSort('userName')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Custodian</span>
                    {getSortIcon('userName')}
                  </div>
                </th>
                <th onClick={() => handleSort('department')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Department</span>
                    {getSortIcon('department')}
                  </div>
                </th>
                <th onClick={() => handleSort('plant')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Plant Facility</span>
                    {getSortIcon('plant')}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {reportData.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <Package size={32} color="var(--text-faint)" />
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No Matching Records in Report</div>
                      <div style={{ color: 'var(--text-faint)', fontSize: '0.78rem' }}>
                        This report category currently contains 0 records.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                reportData.map((a, idx) => {
                  const st = getStatusStyle(a.status);
                  return (
                  <tr key={a._id || idx}>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <span className="font-mono" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {a.assetNo || 'AST-N/A'}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {a.sr || '—'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {a.make} {a.model}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-secondary)' }}>{a.deviceType}</span>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          color: st.text,
                          backgroundColor: st.bg,
                          border: `1px solid ${st.border}`,
                        }}
                      >
                        {a.status || 'Unknown'}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: a.userName !== 'Unassigned' ? 'var(--text-primary)' : 'var(--text-faint)' }}>
                        {a.userName || 'Unassigned'}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-secondary)' }}>{a.department || '—'}</span>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-secondary)' }}>{a.plant || '—'}</span>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print-Only Governance Sign-off Footer */}
      <div className="print-only-report-chrome" style={{ marginTop: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', paddingTop: '8px', borderTop: '1px solid #cbd5e1', fontSize: '7.5pt' }}>
          <div style={{ flex: 1, border: '1px solid #cbd5e1', borderTop: '2px solid #0284c7', borderRadius: '4px', padding: '6px 10px', background: '#f8fafc', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, color: '#475569', fontSize: '6.5pt', textTransform: 'uppercase' }}>Prepared By (IT Operations)</div>
            <div style={{ height: '24px' }} />
            <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '3px', fontWeight: 700 }}>IT Infrastructure Administrator • Sign & Date</div>
          </div>
          <div style={{ flex: 1, border: '1px solid #cbd5e1', borderTop: '2px solid #0284c7', borderRadius: '4px', padding: '6px 10px', background: '#f8fafc', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, color: '#475569', fontSize: '6.5pt', textTransform: 'uppercase' }}>Audited & Approved By</div>
            <div style={{ height: '24px' }} />
            <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '3px', fontWeight: 700 }}>Head of IT / Plant Operations • Sign & Date</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '6.5pt', color: '#64748b', marginTop: '6px' }}>
          <span>Official Compliance Register • Vitromed Healthcare IT Asset Management</span>
          <span>Report Scope: {currentRep.title} ({reportData.length} Records)</span>
        </div>
      </div>
    </div>
  );
}