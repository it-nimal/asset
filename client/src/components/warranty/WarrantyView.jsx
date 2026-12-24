import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  Calendar,
  Download,
  Search,
  Eye,
  Edit,
  CheckCircle2,
  XCircle,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useToast } from '../common/Toast';
import { compareSortValues, getMakeModelLabel } from '../../utils/tableSort';

export default function WarrantyView({
  assets = [],
  onViewDetails,
  onEditAsset,
}) {
  const toast = useToast();
  const [selectedBucket, setSelectedBucket] = useState('all'); // 'all', '30d', '60d', '90d', 'expired', 'active'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDeviceType, setSelectedDeviceType] = useState('All');
  const [selectedPlant, setSelectedPlant] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('warrantyEndDate');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const now = new Date();

  // Calculate days remaining helper
  const getWarrantyInfo = (asset) => {
    if (!asset.warrantyEndDate) return { status: 'none', days: null, label: 'No Warranty Record' };
    const end = new Date(asset.warrantyEndDate);
    if (isNaN(end.getTime())) return { status: 'none', days: null, label: 'Invalid Date' };

    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'expired', days: diffDays, label: `Expired (${Math.abs(diffDays)}d ago)` };
    }
    if (diffDays <= 30) {
      return { status: '30d', days: diffDays, label: `${diffDays} days left (Critical)` };
    }
    if (diffDays <= 60) {
      return { status: '60d', days: diffDays, label: `${diffDays} days left` };
    }
    if (diffDays <= 90) {
      return { status: '90d', days: diffDays, label: `${diffDays} days left` };
    }
    return { status: 'active', days: diffDays, label: `${diffDays} days left` };
  };

  // Compute bucket metrics
  const metrics = useMemo(() => {
    let expired = 0;
    let in30 = 0;
    let in60 = 0;
    let in90 = 0;
    let active = 0;
    let totalRecorded = 0;

    assets.forEach((a) => {
      const info = getWarrantyInfo(a);
      if (info.status !== 'none') {
        totalRecorded++;
        if (info.status === 'expired') expired++;
        else if (info.status === '30d') in30++;
        else if (info.status === '60d') in60++;
        else if (info.status === '90d') in90++;
        else if (info.status === 'active') active++;
      }
    });

    return { totalRecorded, expired, in30, in60, in90, active };
  }, [assets]);

  // Unique plants
  const plantOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      if (a.plant) set.add(a.plant);
    });
    return Array.from(set).sort();
  }, [assets]);

  // Unique categories
  const categoryOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const c = a.category || a.deviceType;
      if (c) set.add(c);
    });
    return Array.from(set).sort();
  }, [assets]);

  // Unique device types
  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [assets]);

  // Filtered assets
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const info = getWarrantyInfo(asset);

      // Bucket filter
      if (selectedBucket === '30d' && info.status !== '30d') return false;
      if (selectedBucket === '60d' && info.status !== '60d') return false;
      if (selectedBucket === '90d' && info.status !== '90d') return false;
      if (selectedBucket === 'expired' && info.status !== 'expired') return false;
      if (selectedBucket === 'active' && info.status !== 'active') return false;
      if (selectedBucket === 'all' && info.status === 'none') return false;

      // Category filter
      if (selectedCategory !== 'All') {
        const cat = asset.category || asset.deviceType || '';
        if (cat !== selectedCategory) return false;
      }

      // Device Type filter
      if (selectedDeviceType !== 'All' && (asset.deviceType || '').trim() !== selectedDeviceType) {
        return false;
      }

      // Plant filter
      if (selectedPlant !== 'All' && asset.plant !== selectedPlant) {
        return false;
      }

      // Search filter
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const tag = (asset.assetNo || '').toLowerCase();
        const sr = (asset.sr || '').toLowerCase();
        const make = (asset.make || '').toLowerCase();
        const model = (asset.model || '').toLowerCase();
        const vendor = (asset.vendor || asset.vendorName || '').toLowerCase();
        const user = (asset.userName || '').toLowerCase();

        if (
          !tag.includes(q) &&
          !sr.includes(q) &&
          !make.includes(q) &&
          !model.includes(q) &&
          !vendor.includes(q) &&
          !user.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [assets, selectedBucket, selectedCategory, selectedDeviceType, selectedPlant, searchTerm]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown size={12} color="var(--text-faint)" />;
    return sortOrder === 'asc' ? <ArrowUp size={12} color="#38bdf8" /> : <ArrowDown size={12} color="#38bdf8" />;
  };

  // Sorted assets
  const sortedAssets = useMemo(() => {
    const getSortValue = (a) => {
      if (sortBy === 'model') return getMakeModelLabel(a);
      if (sortBy === 'category') return a.category || a.deviceType || '';
      if (sortBy === 'vendor') return a.vendor || a.vendorName || a.make || '';
      if (sortBy === 'warrantyEndDate') {
        const t = a.warrantyEndDate ? new Date(a.warrantyEndDate).getTime() : NaN;
        return Number.isNaN(t) ? '' : t;
      }
      if (sortBy === 'daysRemaining') {
        const info = getWarrantyInfo(a);
        return info.days === null ? '' : info.days;
      }
      return a[sortBy] ?? '';
    };
    return [...filteredAssets].sort((a, b) => compareSortValues(getSortValue(a), getSortValue(b), sortOrder));
  }, [filteredAssets, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedAssets.length / itemsPerPage));
  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedAssets.slice(start, start + itemsPerPage);
  }, [sortedAssets, currentPage]);

  const handleExportCSV = () => {
    if (filteredAssets.length === 0) {
      return toast.warning('No warranty records match current filters');
    }
    const headers = [
      'Asset Tag',
      'Serial Number',
      'Category',
      'Make',
      'Model',
      'Plant',
      'Custodian',
      'Vendor / OEM',
      'Warranty Start Date',
      'Warranty End Date',
      'Days Remaining',
      'Warranty Status',
      'Warranty Details',
    ];
    const rows = filteredAssets.map((a) => {
      const info = getWarrantyInfo(a);
      return [
        a.assetNo || '',
        a.sr || '',
        a.category || a.deviceType || '',
        a.make || '',
        a.model || '',
        a.plant || '',
        a.userName || 'Unassigned',
        a.vendor || a.vendorName || '',
        a.warrantyStartDate ? new Date(a.warrantyStartDate).toLocaleDateString() : '',
        a.warrantyEndDate ? new Date(a.warrantyEndDate).toLocaleDateString() : '',
        info.days !== null ? info.days : 'N/A',
        info.status,
        a.warrantyDetails || '',
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `Warranty_Schedule_${selectedBucket}_${Date.now()}.csv`;
    link.click();
    toast.success(`Exported ${filteredAssets.length} warranty records to CSV`);
  };

  const getBadgeForStatus = (info) => {
    if (info.status === 'expired') {
      return { bg: 'var(--status-lost-bg)', color: 'var(--status-lost-text)', border: 'var(--status-lost-border)' };
    }
    if (info.status === '30d') {
      return { bg: 'var(--status-warning-bg)', color: 'var(--status-warning-text)', border: 'var(--status-warning-border)' };
    }
    if (info.status === '60d') {
      return { bg: 'var(--status-pending-bg)', color: 'var(--status-pending-text)', border: 'var(--status-pending-border)' };
    }
    if (info.status === '90d') {
      return { bg: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)', border: 'var(--status-assigned-border)' };
    }
    if (info.status === 'active') {
      return { bg: 'var(--status-available-bg)', color: 'var(--status-available-text)', border: 'var(--status-available-border)' };
    }
    return { bg: 'var(--status-retired-bg)', color: 'var(--status-retired-text)', border: 'var(--status-retired-border)' };
  };

  return (
    <div className="page-container" style={{ maxWidth: '1600px', margin: '0 auto', padding: '1.5rem 2rem 4rem' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            OEM Warranty & AMC Expiration Monitor
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Track active coverage, upcoming 30/60/90-day OEM expiration schedules, and renew Annual Maintenance Contracts (AMC).
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="btn btn-outline btn-sm"
          title="Export warranty schedule to CSV"
        >
          <Download size={14} />
          <span>Export Schedule</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.85rem',
          marginBottom: '1.5rem',
        }}
      >
        {[
          { id: 'all', label: 'Under Warranty', count: metrics.totalRecorded, color: 'var(--primary)', icon: ShieldCheck },
          { id: '30d', label: 'Expiring in ≤ 30 Days', count: metrics.in30, color: 'var(--status-lost-text)', icon: ShieldAlert },
          { id: '60d', label: 'Expiring in 31-60 Days', count: metrics.in60, color: 'var(--status-pending-text)', icon: Clock },
          { id: '90d', label: 'Expiring in 61-90 Days', count: metrics.in90, color: 'var(--status-assigned-text)', icon: Calendar },
          { id: 'active', label: 'Active (> 90 Days)', count: metrics.active, color: 'var(--status-available-text)', icon: CheckCircle2 },
          { id: 'expired', label: 'Expired Warranties', count: metrics.expired, color: 'var(--text-muted)', icon: XCircle },
        ].map((kpi) => {
          const Icon = kpi.icon;
          const isSelected = selectedBucket === kpi.id;
          return (
            <div
              key={kpi.id}
              onClick={() => {
                setSelectedBucket(kpi.id);
                setCurrentPage(1);
              }}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: isSelected ? 'var(--bg-surface-active)' : 'var(--bg-surface)',
                border: '1px solid',
                borderColor: isSelected ? kpi.color : 'var(--border-default)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: isSelected ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: 600 }}>
                  {kpi.label}
                </span>
                <Icon size={16} color={kpi.color} />
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: kpi.color, marginTop: '0.4rem', lineHeight: 1 }}>
                {kpi.count}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div
        className="card"
        style={{
          padding: '0.85rem 1.15rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.85rem',
        }}
      >
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search
            size={15}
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
            placeholder="Search Tag, S/N, Make, Model, Vendor..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field"
            style={{ paddingLeft: '32px', paddingRight: searchTerm ? '32px' : '10px', fontSize: '0.82rem', height: '36px', width: '100%' }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setCurrentPage(1);
              }}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-faint)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: 0,
              }}
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-faint)', fontWeight: 600 }}>Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field"
              style={{ height: '34px', fontSize: '0.78rem', padding: '0 0.65rem' }}
            >
              <option value="All">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-faint)', fontWeight: 600 }}>Type:</span>
            <select
              value={selectedDeviceType}
              onChange={(e) => {
                setSelectedDeviceType(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field"
              style={{ height: '34px', fontSize: '0.78rem', padding: '0 0.65rem' }}
              aria-label="Filter by Device Type"
            >
              <option value="All">All Device Types</option>
              {deviceTypeOptions.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-faint)', fontWeight: 600 }}>Plant:</span>
            <select
              value={selectedPlant}
              onChange={(e) => {
                setSelectedPlant(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field"
              style={{ height: '34px', fontSize: '0.78rem', padding: '0 0.65rem' }}
            >
              <option value="All">All Plants</option>
              {plantOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {(searchTerm || selectedCategory !== 'All' || selectedDeviceType !== 'All' || selectedPlant !== 'All' || selectedBucket !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedDeviceType('All');
                setSelectedPlant('All');
                setSelectedBucket('all');
                setCurrentPage(1);
              }}
              className="btn btn-ghost btn-xs"
              style={{ color: 'var(--text-faint)', fontSize: '0.74rem' }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Warranty Table */}
      <div className="table-container">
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
                <th onClick={() => handleSort('model')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Hardware / Model</span>
                    {getSortIcon('model')}
                  </div>
                </th>
                <th onClick={() => handleSort('sr')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Serial Number</span>
                    {getSortIcon('sr')}
                  </div>
                </th>
                <th onClick={() => handleSort('category')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Category</span>
                    {getSortIcon('category')}
                  </div>
                </th>
                <th onClick={() => handleSort('plant')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Plant</span>
                    {getSortIcon('plant')}
                  </div>
                </th>
                <th onClick={() => handleSort('userName')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Custodian</span>
                    {getSortIcon('userName')}
                  </div>
                </th>
                <th onClick={() => handleSort('vendor')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Vendor / OEM</span>
                    {getSortIcon('vendor')}
                  </div>
                </th>
                <th onClick={() => handleSort('warrantyEndDate')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Warranty Expiration</span>
                    {getSortIcon('warrantyEndDate')}
                  </div>
                </th>
                <th onClick={() => handleSort('daysRemaining')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Remaining / Urgency</span>
                    {getSortIcon('daysRemaining')}
                  </div>
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAssets.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
                    <ShieldCheck size={36} color="var(--text-faint)" style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
                    <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      No assets found in selected warranty bucket
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedAssets.map((asset, idx) => {
                  const info = getWarrantyInfo(asset);
                  const badge = getBadgeForStatus(info);
                  const endDateStr = asset.warrantyEndDate
                    ? new Date(asset.warrantyEndDate).toLocaleDateString()
                    : 'N/A';

                  return (
                    <tr key={asset._id || asset.id}>
                      <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {(currentPage - 1) * itemsPerPage + idx + 1}
                      </td>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
                        <button
                          type="button"
                          onClick={() => onViewDetails && onViewDetails(asset, 'warranty')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--primary)',
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontFamily: 'var(--font-mono)',
                            padding: 0,
                            textDecoration: 'underline',
                          }}
                        >
                          {asset.assetNo || 'AST-N/A'}
                        </button>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.84rem' }}>
                          {asset.make} {asset.model}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>
                          {asset.warrantyDetails || 'Standard OEM Warranty'}
                        </div>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {asset.sr || 'N/A'}
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '0.12rem 0.45rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--bg-surface-elevated)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {asset.category || asset.deviceType || 'Hardware'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {asset.plant || 'Vitromed HQ'}
                      </td>
                      <td style={{ fontSize: '0.82rem', color: asset.userName ? 'var(--text-primary)' : 'var(--text-faint)' }}>
                        {asset.userName || 'Unassigned'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {asset.vendor || asset.vendorName || asset.make || 'OEM Direct'}
                      </td>
                      <td style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {endDateStr}
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '0.18rem 0.55rem',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: badge.bg,
                            color: badge.color,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                          }}
                        >
                          {info.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <button
                            type="button"
                            onClick={() => onViewDetails && onViewDetails(asset, 'warranty')}
                            className="btn btn-ghost btn-xs"
                            title="View Asset & Warranty Terms"
                          >
                            <Eye size={13} />
                          </button>
                          {onEditAsset && (
                            <button
                              type="button"
                              onClick={() => onEditAsset(asset)}
                              className="btn btn-outline btn-xs"
                              title="Extend / Update Warranty Dates"
                            >
                              <Edit size={12} />
                              <span>Extend</span>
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

        {/* Pagination Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1.25rem',
            borderTop: '1px solid var(--border-default)',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div>
            Showing{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {filteredAssets.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
            </strong>{' '}
            to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {Math.min(currentPage * itemsPerPage, filteredAssets.length)}
            </strong>{' '}
            of <strong style={{ color: 'var(--text-primary)' }}>{filteredAssets.length}</strong> items
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="btn btn-ghost btn-xs"
              style={{ opacity: currentPage <= 1 ? 0.4 : 1 }}
            >
              Previous
            </button>
            <span style={{ padding: '0 0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="btn btn-ghost btn-xs"
              style={{ opacity: currentPage >= totalPages ? 0.4 : 1 }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
