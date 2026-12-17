import React, { useState, useEffect, useMemo } from 'react';
import {
  Eye,
  UserCheck,
  ArrowRightLeft,
  Undo2,
  Wrench,
  Trash2,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  Package,
  Edit3,
  CheckCircle2,
  Search,
  X,
  Archive,
  FileSpreadsheet,
  Barcode,
  QrCode,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { COMPANY_DEPARTMENTS, COMPANY_PLANTS } from '../../constants/organization';
import { STATUS_COLORS, getStatusStyle } from '../../constants/statusConstants';
import { getWarrantyStatus } from '../../utils/warrantyUtils';
import { normalizeDepartmentName } from '../../utils/format';
import BulkImportExportModal from './BulkImportExportModal';
import InventoryQrModal from './InventoryQrModal';

export { STATUS_COLORS, getStatusStyle };

const CATEGORY_DEVICE_TYPE_MAP = {
  'assets-laptops': ['Laptop'],
  'assets-desktops': ['Desktop', 'All in One Desktop', 'Workstation'],
  'assets-servers': ['Server', 'Rack Server', 'Tower Server', 'Blade Server', 'Storage Server', 'Storage Server / NAS'],
  'assets-monitors': ['Monitor', 'TV Display', 'Interactive Display / Signage', 'Projector', 'Digital Display'],
  'assets-network': ['Network Switch', 'Router / Gateway', 'Firewall', 'Wireless Access Point', 'Switch', 'Router', 'Access Point', 'Network Appliance', 'Network Infrastructure'],
  'assets-cctv': ['IP Camera', 'CCTV Camera', 'NVR', 'DVR', 'CCTV Monitor', 'CCTV Storage', 'Video Doorbell', 'CCTV', 'CCTV & Surveillance'],
  'assets-printers': ['Printer', 'Scanner', 'Multi-Function Copier', 'Barcode / Label Printer'],
  'assets-tablets': ['Tablet', 'Smartphone', 'Keypad Phone', 'Feature Phone', 'Keypad Mobile', 'Mobile Phone', 'Barcode Terminal / PDA'],
  'assets-power': ['UPS / Inverter', 'UPS / Inverter Battery', 'Battery Bank / Rack', 'PDU / Power Distribution', 'Voltage Stabilizer / Servo', 'Biometric Attendance Device', 'UPS', 'Inverter', 'Battery Bank', 'PDU', 'Stabilizer', 'Power & Infrastructure'],
  'assets-peripherals': ['Mouse', 'USB Mouse', 'Wireless Mouse', 'Keyboard', 'USB Keyboard', 'Wireless Keyboard', 'Headphone', 'Headset', 'Earphone', 'Power Adapter / Charger', 'Display / Video Adapter', 'USB-C Hub / Multiport Adapter', 'External Storage / Backup Drive', 'Webcam / Conference System', 'Other'],
  'Laptop': ['Laptop'],
  'Desktop': ['Desktop', 'All in One Desktop', 'Workstation'],
  'Server': ['Server', 'Rack Server', 'Tower Server', 'Blade Server', 'Storage Server', 'Storage Server / NAS'],
  'Monitor': ['Monitor', 'TV Display', 'Interactive Display / Signage', 'Projector', 'Digital Display'],
  'Network Switch': ['Network Switch', 'Router / Gateway', 'Firewall', 'Wireless Access Point', 'Switch', 'Router', 'Access Point', 'Network Appliance', 'Network Infrastructure'],
  'CCTV Camera': ['IP Camera', 'CCTV Camera', 'NVR', 'DVR', 'CCTV Monitor', 'CCTV Storage', 'Video Doorbell', 'CCTV', 'CCTV & Surveillance'],
  'Printer': ['Printer', 'Scanner', 'Multi-Function Copier', 'Barcode / Label Printer'],
  'Tablet': ['Tablet', 'Smartphone', 'Keypad Phone', 'Feature Phone', 'Keypad Mobile', 'Mobile Phone', 'Barcode Terminal / PDA'],
  'Power & Infrastructure': ['UPS / Inverter', 'UPS / Inverter Battery', 'Battery Bank / Rack', 'PDU / Power Distribution', 'Voltage Stabilizer / Servo', 'Biometric Attendance Device', 'UPS', 'Inverter', 'Battery Bank', 'PDU', 'Stabilizer', 'Power & Infrastructure'],
};

function matchesCategoryFilter(item, categoryFilter) {
  if (!categoryFilter || categoryFilter === 'All') return true;
  if (categoryFilter === 'assets-servers' || categoryFilter === 'Server') {
    const isServerCat = (item.category || '').toLowerCase().includes('server');
    const isServerType = CATEGORY_DEVICE_TYPE_MAP['assets-servers'].some((t) => (item.deviceType || '').toLowerCase().includes(t.toLowerCase()));
    const isServerDept = (item.department || '').toLowerCase().includes('server');
    const isServerText =
      (item.hostName || '').toLowerCase().includes('server') ||
      (item.userName || '').toLowerCase().includes('server');
    return isServerCat || isServerType || isServerDept || isServerText;
  }
  if (categoryFilter === 'assets-cctv' || categoryFilter === 'CCTV Camera') {
    const isCctvCategory = (item.category || '').toLowerCase().includes('cctv') || (item.category || '').toLowerCase().includes('surveillance');
    const isCctvType = CATEGORY_DEVICE_TYPE_MAP['assets-cctv'].some((t) => (item.deviceType || '').toLowerCase().includes(t.toLowerCase()));
    const isCctvPcGroup = (item.pcGroup || '').toUpperCase() === 'CCTV' || (item.pcGroup || '').toLowerCase().includes('cctv');
    const isCctvText = (item.hostName || '').toLowerCase().includes('cctv') || (item.userName || '').toLowerCase().includes('cctv');
    return isCctvCategory || isCctvType || isCctvPcGroup || isCctvText;
  }
  if (categoryFilter === 'assets-network' || categoryFilter === 'Network Switch') {
    const isNetCategory = (item.category || '').toLowerCase().includes('network');
    const isNetType = CATEGORY_DEVICE_TYPE_MAP['assets-network'].some((t) => (item.deviceType || '').toLowerCase().includes(t.toLowerCase()));
    const isNetPcGroup = (item.pcGroup || '').toLowerCase().includes('network');
    return isNetCategory || isNetType || isNetPcGroup;
  }
  if (categoryFilter === 'assets-power' || categoryFilter === 'Power & Infrastructure') {
    const isPowerCat = (item.category || '').toLowerCase().includes('power');
    const isPowerType = ['ups', 'inverter', 'battery', 'pdu', 'stabilizer', 'servo', 'biometric'].some((t) => (item.deviceType || '').toLowerCase().includes(t));
    return isPowerCat || isPowerType;
  }
  if (categoryFilter === 'assets-peripherals') {
    const isOtherCat = (item.category || '').toLowerCase() === 'other' || (item.category || '').toLowerCase() === 'other hardware';
    const isPeriphType = ['mouse', 'keyboard', 'headphone', 'headset', 'earphone', 'adapter', 'charger', 'hub', 'webcam', 'drive'].some((t) => (item.deviceType || '').toLowerCase().includes(t));
    return isOtherCat || isPeriphType;
  }
  const allowed = CATEGORY_DEVICE_TYPE_MAP[categoryFilter];
  if (allowed) {
    return allowed.includes(item.deviceType);
  }
  return item.deviceType === categoryFilter;
}

export default function AssetTable({
  assets = [],
  categoryFilter = 'All',
  globalSearch = '',
  onViewDetails,
  onViewEmployee,
  onPrintLabel,
  onAssign,
  onTransfer,
  onReturn,
  onMaintenanceReturn,
  onReplace,
  onEdit,
  onMaintenance,
  onRetire,
  onDelete,
  onRefresh,
}) {
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showInventoryQrModal, setShowInventoryQrModal] = useState(false);
  const [qrInitialScope, setQrInitialScope] = useState('auto');
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [sortBy, setSortBy] = useState('assetNo');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedIds, setSelectedIds] = useState([]);

  // Combine local table search with global header search
  const effectiveSearch = (localSearch || globalSearch || '').trim();

  // Reset device type filter when switching sidebar asset pages
  useEffect(() => {
    setDeviceTypeFilter('All');
  }, [categoryFilter]);

  // Reset pagination to page 1 whenever search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [effectiveSearch, categoryFilter, statusFilter, deviceTypeFilter, deptFilter, locationFilter]);

  const categoryScopedAssets = useMemo(
    () => (categoryFilter === 'All' ? assets : assets.filter((item) => matchesCategoryFilter(item, categoryFilter))),
    [assets, categoryFilter]
  );

  // Device type options derived from scoped assets
  const deviceTypes = useMemo(
    () => [
      'All',
      ...Array.from(new Set(categoryScopedAssets.map((a) => (a.deviceType || '').trim()).filter(Boolean))).sort(),
    ],
    [categoryScopedAssets]
  );

  // Filter options derived from company standards & data
  const departments = useMemo(
    () => [
      'All',
      ...new Set([
        ...COMPANY_DEPARTMENTS.map(normalizeDepartmentName),
        ...assets.map((a) => normalizeDepartmentName(a.department)).filter(Boolean),
      ]),
    ],
    [assets]
  );
  const locations = useMemo(
    () => ['All', ...Array.from(new Set([...COMPANY_PLANTS, ...assets.map((a) => a.plant || a.location).filter(Boolean)]))],
    [assets]
  );

  // Bidirectional PC <-> Peripheral association lookup maps
  const { assetByIdOrNo, peripheralsByParentKey } = useMemo(() => {
    const byIdOrNo = new Map();
    const byParent = new Map();
    for (const a of assets) {
      if (a._id) byIdOrNo.set(String(a._id), a);
      if (a.assetNo) byIdOrNo.set(a.assetNo.toUpperCase(), a);
    }
    for (const a of assets) {
      if (['Retired', 'Disposed'].includes(a.status)) continue;
      const pId = a.specifications?.pairedWithAssetId;
      const pNo = a.specifications?.pairedWithAssetNo;
      const parent = (pId && byIdOrNo.get(String(pId))) || (pNo && byIdOrNo.get(pNo.toUpperCase()));
      if (parent && parent._id !== a._id) {
        const key = String(parent._id);
        if (!byParent.has(key)) byParent.set(key, []);
        byParent.get(key).push(a);
      }
    }
    return { assetByIdOrNo: byIdOrNo, peripheralsByParentKey: byParent };
  }, [assets]);

  // Multi-attribute search & filter logic
  const filteredAssets = useMemo(() => {
    return categoryScopedAssets.filter((item) => {
      // Device Type filter
      if (deviceTypeFilter !== 'All' && (item.deviceType || '').trim() !== deviceTypeFilter) return false;

      // Status filter
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;

      // Department filter
      if (
        deptFilter !== 'All' &&
        normalizeDepartmentName(item.department).toLowerCase() !== normalizeDepartmentName(deptFilter).toLowerCase()
      ) return false;

      // Location filter
      if (locationFilter !== 'All' && item.plant !== locationFilter) return false;

      // Comprehensive multi-word search query
      if (effectiveSearch) {
        const terms = effectiveSearch.toLowerCase().split(/\s+/).filter(Boolean);
        const searchableText = [
          item.assetNo,
          item.sr,
          item.serialNo,
          item.serialNumber,
          item.deviceType,
          item.category,
          item.pcGroup,
          item.pcGroup === 'CCTV' ? 'cctv network surveillance' : '',
          item.make,
          item.model,
          item.userName,
          item.empCode,
          item.department,
          item.plant,
          item.location,
          item.floorCabin,
          item.floor,
          item.room,
          item.ipAddress,
          item.hostName,
          item.status,
          item.processor,
          item.ramSize,
          item.ram,
          item.hddType,
          item.storage,
          item.hddModel,
          item.billNo,
          item.invoiceNo,
          item.indentNo,
          item.po,
          item.vendorName,
          item.vendor,
          item.remarks,
          item.operatingSystem,
          item.os,
          item.specifications?.pairedWithAssetNo,
          ...(peripheralsByParentKey.get(String(item._id)) || []).flatMap((p) => [p.assetNo, p.deviceType, p.model]),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const match = terms.every((t) => searchableText.includes(t));
        if (!match) return false;
      }

      return true;
    });
  }, [categoryScopedAssets, deviceTypeFilter, statusFilter, deptFilter, locationFilter, effectiveSearch, peripheralsByParentKey]);

  // Sort logic
  const sortedAssets = useMemo(() => {
    return [...filteredAssets].sort((a, b) => {
      let aVal = a[sortBy] ?? '';
      let bVal = b[sortBy] ?? '';
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredAssets, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedAssets.length / pageSize));
  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedAssets.slice(start, start + pageSize);
  }, [sortedAssets, currentPage, pageSize]);

  const selectedAssetsList = useMemo(() => {
    if (selectedIds.length === 0) return [];
    const idSet = new Set(selectedIds);
    return sortedAssets.filter((a) => idSet.has(a._id));
  }, [sortedAssets, selectedIds]);

  const qrFilterSummary = useMemo(() => {
    const parts = [];
    if (categoryFilter && categoryFilter !== 'All') parts.push(`Cat=${categoryFilter.replace('assets-', '')}`);
    if (statusFilter !== 'All') parts.push(`Status=${statusFilter}`);
    if (deviceTypeFilter !== 'All') parts.push(`Type=${deviceTypeFilter}`);
    if (deptFilter !== 'All') parts.push(`Dept=${deptFilter}`);
    if (locationFilter !== 'All') parts.push(`Plant=${locationFilter}`);
    if (effectiveSearch) parts.push(`Search="${effectiveSearch}"`);
    return parts.length > 0 ? parts.join(' | ') : 'All Assets';
  }, [categoryFilter, statusFilter, deviceTypeFilter, deptFilter, locationFilter, effectiveSearch]);

  const handleSelectAll = () => {
    if (selectedIds.length === paginatedAssets.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedAssets.map((a) => a._id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown size={12} color="var(--text-faint)" />;
    return sortOrder === 'asc' ? (
      <ArrowUp size={12} color="#38bdf8" />
    ) : (
      <ArrowDown size={12} color="#38bdf8" />
    );
  };

  // Export CSV
  const exportFilteredCSV = () => {
    const targetList = selectedIds.length > 0
      ? sortedAssets.filter((a) => selectedIds.includes(a._id))
      : sortedAssets;

    if (targetList.length === 0) return alert('No asset records to export.');

    const headers = [
      'Asset Tag',
      'Serial No',
      'Device Type',
      'Make',
      'Model',
      'Status',
      'Custodian',
      'Emp Code',
      'Department',
      'Plant Facility',
      'IP Address',
      'Host Name',
      'Warranty',
    ];

    const rows = targetList.map((a) => [
      a.assetNo || '',
      a.sr || '',
      a.deviceType || '',
      a.make || '',
      a.model || '',
      a.status || '',
      a.userName || 'Unassigned',
      a.empCode || '',
      a.department || '',
      a.plant || '',
      a.ipAddress || '',
      a.hostName || '',
      a.warrantyDetails || '',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Vitromed_Asset_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Controls & Filter Toolbar */}
      <div
        className="card"
        style={{
          padding: '0.85rem 1.15rem',
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          {/* Quick Status Pills */}
          <div
            style={{
              display: 'flex',
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: 'var(--radius-md)',
              padding: '3px',
              border: '1px solid var(--border-default)',
            }}
          >
            {['All', 'Assigned', 'Available', 'Under Maintenance'].map((st) => {
              const isAct = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setCurrentPage(1);
                  }}
                  style={{
                    padding: '0.28rem 0.65rem',
                    fontSize: '0.75rem',
                    fontWeight: isAct ? 700 : 500,
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: isAct ? 'var(--primary)' : 'transparent',
                    color: isAct ? '#ffffff' : 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {st}
                </button>
              );
            })}
          </div>

          {/* Device Type Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>Type:</span>
            <select
              value={deviceTypeFilter}
              onChange={(e) => {
                setDeviceTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="form-select"
              style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
              aria-label="Filter by Device Type"
            >
              {deviceTypes.map((dt) => (
                <option key={dt} value={dt}>
                  {dt === 'All' ? 'All Device Types' : dt}
                </option>
              ))}
            </select>
          </div>

          {/* Department Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>Dept:</span>
            <select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="form-select"
              style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-faint)' }}>Plant:</span>
            <select
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="form-select"
              style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
            >
              {locations.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          {/* In-Table Dedicated Search Bar */}
          <div style={{ position: 'relative', width: '220px', minWidth: '150px', flex: '1 1 180px' }}>
            <Search
              size={13}
              style={{
                position: 'absolute',
                left: '9px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-faint)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search tag, user, specs..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="form-control"
              style={{
                paddingLeft: '1.85rem',
                paddingRight: localSearch ? '1.8rem' : '0.6rem',
                height: '30px',
                fontSize: '0.76rem',
                width: '100%',
              }}
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                style={{
                  position: 'absolute',
                  right: '6px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-faint)',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
                title="Clear table search"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Export & Count */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {globalSearch && (
            <span
              style={{
                fontSize: '0.72rem',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                border: '1px solid var(--status-assigned-border)',
                padding: '0.2rem 0.5rem',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <Search size={11} />
              <span>Query: "{globalSearch}"</span>
            </span>
          )}

          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Showing <strong>{sortedAssets.length}</strong> {sortedAssets.length === 1 ? 'system' : 'systems'}
          </span>

          <button
            type="button"
            onClick={() => {
              setQrInitialScope('filtered');
              setShowInventoryQrModal(true);
            }}
            className="btn btn-outline btn-xs"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              borderColor: 'rgba(2, 132, 199, 0.35)',
              color: '#0284c7',
              fontWeight: 600,
            }}
            title="Generate offline phone-scannable QR showing asset count & info"
          >
            <QrCode size={13} />
            <span>Inventory QR ({sortedAssets.length})</span>
          </button>

          <button
            type="button"
            onClick={exportFilteredCSV}
            className="btn btn-outline btn-xs"
            title="Export Quick CSV"
          >
            <Download size={13} />
            <span>Export Table</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            className="btn btn-outline btn-xs"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              borderColor: 'var(--status-assigned-border)',
              fontWeight: 600,
            }}
            title="Import or Export full 38-column company roster"
          >
            <FileSpreadsheet size={13} />
            <span>Master Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Floating Multi-Select Action Bar */}
      {selectedIds.length > 0 && (
        <div
          style={{
            backgroundColor: 'var(--bg-surface-raised)',
            border: '1px solid var(--border-focus)',
            borderRadius: 'var(--radius-md)',
            padding: '0.6rem 1rem',
            marginBottom: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: 'var(--shadow-md)',
            animation: 'slideUp 0.15s ease-out',
          }}
        >
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)' }}>
            {selectedIds.length} {selectedIds.length === 1 ? 'asset' : 'assets'} selected
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => {
                setQrInitialScope('selected');
                setShowInventoryQrModal(true);
              }}
              className="btn btn-outline btn-xs"
              style={{ borderColor: 'rgba(2, 132, 199, 0.45)', color: '#0284c7', fontWeight: 700 }}
            >
              <QrCode size={13} />
              <span>QR Selected</span>
            </button>
            <button
              type="button"
              onClick={exportFilteredCSV}
              className="btn btn-primary btn-xs"
            >
              <Download size={13} />
              <span>Export Selected</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="btn btn-ghost btn-xs"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Modern Data Table */}
      <div className="table-container">
        <div className="table-responsive-wrapper">
          <table className="table-modern">
            <thead>
              <tr>
                <th style={{ width: '40px', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                  >
                    {selectedIds.length === paginatedAssets.length && paginatedAssets.length > 0 ? (
                      <CheckSquare size={16} color="var(--primary)" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>

                <th onClick={() => handleSort('assetNo')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Asset Tag</span>
                    {getSortIcon('assetNo')}
                  </div>
                </th>

                <th onClick={() => handleSort('model')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Hardware / Model</span>
                    {getSortIcon('model')}
                  </div>
                </th>

                <th onClick={() => handleSort('userName')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Custodian</span>
                    {getSortIcon('userName')}
                  </div>
                </th>

                <th onClick={() => handleSort('department')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Department</span>
                    {getSortIcon('department')}
                  </div>
                </th>

                <th onClick={() => handleSort('plant')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Facility</span>
                    {getSortIcon('plant')}
                  </div>
                </th>

                <th onClick={() => handleSort('status')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Status</span>
                    {getSortIcon('status')}
                  </div>
                </th>

                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedAssets.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
                      <Package size={32} color="var(--text-faint)" />
                      <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                        No Asset Records Found
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', maxWidth: '340px' }}>
                        No hardware records match the current filter or search criteria. Try adjusting your query or filters.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedAssets.map((asset) => {
                  const isSelected = selectedIds.includes(asset._id);
                  const st = STATUS_COLORS[asset.status] || STATUS_COLORS.Available;
                  const warrantyInfo = getWarrantyStatus(asset.warrantyEndDate);

                  return (
                    <tr
                      key={asset._id}
                      style={{
                        backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.08)' : undefined,
                      }}
                    >
                      {/* Checkbox */}
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => toggleSelectOne(asset._id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                        >
                          {isSelected ? <CheckSquare size={16} color="var(--primary)" /> : <Square size={16} />}
                        </button>
                      </td>

                      {/* Asset Tag & Serial */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span
                            onClick={() => onViewDetails && onViewDetails(asset, 'overview')}
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              color: 'var(--primary)',
                              cursor: 'pointer',
                            }}
                          >
                            {asset.assetNo || 'AST-VIT-NEW'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', marginTop: '1px' }}>
                            S/N: {asset.sr || 'N/A'}
                          </span>
                        </div>
                      </td>

                      {/* Make & Specs */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {asset.make} {asset.model}
                            </span>
                            {warrantyInfo.isCritical && (
                              <span
                                style={{
                                  fontSize: '0.62rem',
                                  padding: '0.08rem 0.35rem',
                                  borderRadius: '9999px',
                                  fontWeight: 700,
                                  backgroundColor: warrantyInfo.bg,
                                  color: warrantyInfo.color,
                                  border: `1px solid ${warrantyInfo.border}`,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '2px',
                                }}
                                title={`Warranty: ${warrantyInfo.label}`}
                              >
                                <ShieldAlert size={10} />
                                {warrantyInfo.status === 'expired' ? 'Exp' : `${warrantyInfo.daysLeft}d`}
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '2px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {asset.deviceType || 'Hardware'} • {asset.processor || asset.ramSize || 'Standard'}
                            </span>
                            {(() => {
                              const pId = asset.specifications?.pairedWithAssetId;
                              const pNo = asset.specifications?.pairedWithAssetNo;
                              const parent = (pId && assetByIdOrNo.get(String(pId))) || (pNo && assetByIdOrNo.get(pNo.toUpperCase()));
                              const pairedList = peripheralsByParentKey.get(String(asset._id)) || [];

                              if (parent || pNo) {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => parent && onViewDetails && onViewDetails(parent, 'overview')}
                                    style={{
                                      fontSize: '0.64rem',
                                      padding: '0.06rem 0.38rem',
                                      borderRadius: '4px',
                                      fontWeight: 700,
                                      backgroundColor: 'var(--primary-light)',
                                      color: 'var(--primary)',
                                      border: '1px solid var(--status-assigned-border)',
                                      cursor: parent && onViewDetails ? 'pointer' : 'default',
                                      fontFamily: 'var(--font-mono)',
                                    }}
                                    title={parent ? `Associated with ${parent.deviceType}: ${parent.make} ${parent.model} (${parent.hostName || parent.assetNo})` : `Associated PC: ${pNo}`}
                                  >
                                    PC: {parent?.assetNo || pNo}{parent?.hostName ? ` (${parent.hostName})` : ''}
                                  </button>
                                );
                              }

                              if (pairedList.length > 0) {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => onViewDetails && onViewDetails(asset, 'overview')}
                                    style={{
                                      fontSize: '0.64rem',
                                      padding: '0.06rem 0.38rem',
                                      borderRadius: '4px',
                                      fontWeight: 600,
                                      backgroundColor: 'var(--status-available-bg)',
                                      color: 'var(--status-available-text)',
                                      border: '1px solid var(--status-available-border)',
                                      cursor: onViewDetails ? 'pointer' : 'default',
                                    }}
                                    title={pairedList.map((p) => `${p.deviceType}: ${p.assetNo} (${p.make} ${p.model})`).join(', ')}
                                  >
                                    {pairedList.length} paired ({pairedList.map((p) => p.deviceType).join(', ')})
                                  </button>
                                );
                              }
                              return null;
                            })()}
                            {((asset.pcGroup || '').toUpperCase() === 'CCTV' || (asset.hostName || '').toLowerCase().includes('cctv')) && (
                              <span
                                style={{
                                  fontSize: '0.62rem',
                                  padding: '0.05rem 0.35rem',
                                  borderRadius: '4px',
                                  fontWeight: 700,
                                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                  color: '#f87171',
                                  border: '1px solid rgba(239, 68, 68, 0.25)',
                                }}
                                title="Connected to CCTV Network / Surveillance Node"
                              >
                                CCTV Net
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Custodian User */}
                      <td>
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            cursor: asset.userName && asset.userName !== 'Unassigned' && onViewEmployee ? 'pointer' : 'default',
                            padding: '0.15rem 0.35rem',
                            borderRadius: 'var(--radius-sm)',
                            transition: 'background 0.15s ease',
                          }}
                          onClick={() => {
                            if (asset.userName && asset.userName !== 'Unassigned' && onViewEmployee) {
                              onViewEmployee({
                                name: asset.userName,
                                employeeId: asset.empCode || '',
                                email: asset.mailId || '',
                                department: asset.department || '',
                                location: asset.plant || '',
                              });
                            }
                          }}
                          title={asset.userName && asset.userName !== 'Unassigned' && onViewEmployee ? 'Click to inspect employee profile' : undefined}
                          onMouseEnter={(e) => {
                            if (asset.userName && asset.userName !== 'Unassigned' && onViewEmployee) {
                              e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          <div
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: asset.userName && asset.userName !== 'Unassigned' ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                              color: asset.userName && asset.userName !== 'Unassigned' ? 'var(--primary)' : 'var(--text-faint)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {(asset.userName || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 600, color: asset.userName !== 'Unassigned' ? (onViewEmployee ? 'var(--primary)' : 'var(--text-primary)') : 'var(--text-faint)' }}>
                              {asset.userName || 'Unassigned'}
                            </span>
                            {asset.empCode && (
                              <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
                                {asset.empCode}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {asset.department || 'General IT'}
                        </span>
                      </td>

                      {/* Plant / Facility */}
                      <td>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {asset.plant || 'Main Facility'}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td>
                        <span
                          className="badge"
                          style={{
                            color: st.text,
                            backgroundColor: st.bg,
                            borderColor: st.border,
                            border: `1px solid ${st.border}`,
                          }}
                        >
                          {asset.status}
                        </span>
                      </td>

                      {/* Contextual Action Buttons */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={() => onViewDetails && onViewDetails(asset, 'overview')}
                            className="btn btn-ghost btn-icon btn-xs"
                            title="View Asset Details"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (onPrintLabel) onPrintLabel(asset);
                              else if (onViewDetails) onViewDetails(asset, 'label');
                            }}
                            className="btn btn-ghost btn-icon btn-xs"
                            title="Print Barcode Asset Tag Sticker"
                            style={{ color: 'var(--primary)' }}
                          >
                            <Barcode size={14} />
                          </button>

                          {asset.status === 'Available' && onAssign && (
                            <button
                              type="button"
                              onClick={() => onAssign(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Assign to Employee"
                              style={{ color: 'var(--status-available-text)' }}
                            >
                              <UserCheck size={14} />
                            </button>
                          )}

                          {asset.status === 'Assigned' && onTransfer && (
                            <button
                              type="button"
                              onClick={() => onTransfer(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Transfer Custody"
                              style={{ color: 'var(--primary)' }}
                            >
                              <ArrowRightLeft size={14} />
                            </button>
                          )}

                          {asset.status === 'Assigned' && onReturn && (
                            <button
                              type="button"
                              onClick={() => onReturn(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Return to Stock"
                              style={{ color: 'var(--primary)' }}
                            >
                              <Undo2 size={14} />
                            </button>
                          )}

                          {asset.status === 'Assigned' && onReplace && (
                            <button
                              type="button"
                              onClick={() => onReplace(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Replace Asset (Swap Faulty/Old Unit)"
                              style={{ color: '#0ea5e9' }}
                            >
                              <RefreshCw size={14} />
                            </button>
                          )}

                          {asset.status === 'Under Maintenance' && (onMaintenanceReturn || onReturn) && (
                            <button
                              type="button"
                              onClick={() => {
                                if (onMaintenanceReturn) onMaintenanceReturn(asset);
                                else onReturn(asset);
                              }}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Record Return from Repair (Wapsi / Repaired)"
                              style={{ color: 'var(--status-available-text)' }}
                            >
                              <CheckCircle2 size={14} />
                            </button>
                          )}

                          {onMaintenance && asset.status !== 'Under Maintenance' && asset.status !== 'Retired' && (
                            <button
                              type="button"
                              onClick={() => onMaintenance(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Log Maintenance Ticket"
                              style={{ color: 'var(--status-pending-text)' }}
                            >
                              <Wrench size={14} />
                            </button>
                          )}

                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Edit Asset Details"
                              style={{ color: 'var(--primary)' }}
                            >
                              <Edit3 size={14} />
                            </button>
                          )}

                          {onRetire && asset.status !== 'Retired' && (
                            <button
                              type="button"
                              onClick={() => onRetire(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Retire / Decommission Asset"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <Archive size={14} />
                            </button>
                          )}

                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(asset)}
                              className="btn btn-ghost btn-icon btn-xs"
                              title="Delete Asset"
                              style={{ color: 'var(--status-lost-text)' }}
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

        {/* Pagination Footer */}
        <div
          style={{
            padding: '0.75rem 1.25rem',
            borderTop: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            backgroundColor: 'var(--bg-surface-raised)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="form-select"
              style={{ padding: '0.15rem 1.4rem 0.15rem 0.45rem', fontSize: '0.75rem', width: 'auto' }}
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="btn btn-outline btn-xs"
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="btn btn-outline btn-xs"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Import / Export Modal for 38-Column Roster */}
      <BulkImportExportModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onImportSuccess={() => {
          if (onRefresh) onRefresh();
          else window.location.reload();
        }}
      />

      <InventoryQrModal
        isOpen={showInventoryQrModal}
        onClose={() => setShowInventoryQrModal(false)}
        filteredAssets={sortedAssets}
        selectedAssets={selectedAssetsList}
        allAssets={assets}
        filterSummary={qrFilterSummary}
        initialScope={qrInitialScope}
      />
    </div>
  );
}