import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './components/common/Toast';
import ErrorBoundary from './components/common/ErrorBoundary';
import { FullScreenLoader, TopProgressBar } from './components/common/LoadingAnimation';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './components/dashboard/Dashboard';
import { X, ShieldAlert, Download } from 'lucide-react';
import { downloadInwardExcelTemplate } from './utils/excelTemplate';
import BulkImportExportModal from './components/assets/BulkImportExportModal';
import AssetTable from './components/assets/AssetTable';
import AssetDetailsModal from './components/assets/AssetDetailsModal';
import RetiredDeletedView from './components/assets/RetiredDeletedView';
import AssetLabelModal from './components/assets/AssetLabelModal';
import {
  ReturnModal,
  EditAssetModal,
  QuickMaintenanceModal,
  MaintenanceReturnModal,
  RetireAssetModal,
  ReplaceAssetModal,
} from './components/assets/AssetActionModals';
import AssetAllocationModal from './components/allocation/AssetAllocationModal';
import Addasset from './components/addasset';
import MaintenanceRegister from './components/maintenance/MaintenanceRegister';
import TransferRegister from './components/transfers/TransferRegister';
import TransferForm from './components/transfers/TransferForm';
import OrganizationView from './components/organization/OrganizationView';
import EmployeeProfileModal from './components/organization/EmployeeProfileModal';
import EmployeeSelfService from './components/employee/EmployeeSelfService';
import SoftwareManagement from './components/software/SoftwareManagement';
import NetworkManagement from './components/network/NetworkManagement';
import ReportsView from './components/reports/ReportsView';
import AuditLogView from './components/audit/AuditLogView';
import UserManagement from './components/users/UserManagement';
import InventoryView from './components/inventory/InventoryView';
import InwardRegister from './components/inward/InwardRegister';
import WarrantyView from './components/warranty/WarrantyView';
import SettingsView from './components/settings/SettingsView';
import LoginPage from './components/auth/LoginPage';
import { api } from './services/api';

// Helper to determine initial active page from URL hash or localStorage
const getInitialActivePage = () => {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace('#', '').trim();
    if (hash) return hash;
    const stored = localStorage.getItem('itam_active_page');
    if (stored) return stored;
  }
  return 'dashboard';
};

function ITAMApp() {
  const { user, isSuperAdmin, isAdmin, isUserOnly, canManageUsers, canViewAuditLogs } = useAuth();
  const toast = useToast();
  const [activePage, setActivePageState] = useState(getInitialActivePage);
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('itam_sidebar_open');
    return saved === null ? true : saved === 'true';
  });

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') localStorage.setItem('itam_sidebar_open', String(next));
      return next;
    });
  }, []);

  const setActivePage = useCallback((page) => {
    setActivePageState(page);
    if (typeof window !== 'undefined') {
      localStorage.setItem('itam_active_page', page);
      if (window.location.hash !== `#${page}`) {
        window.location.hash = page;
      }
    }
  }, []);

  // Sync state if user navigates using browser back/forward buttons
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (hash && hash !== activePage) {
        setActivePageState(hash);
        localStorage.setItem('itam_active_page', hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [activePage]);

  // Keep URL hash and localStorage in sync with activePage on initial render
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash !== `#${activePage}`) {
        window.location.hash = activePage;
      }
      localStorage.setItem('itam_active_page', activePage);
    }
  }, [activePage]);

  // Bulk inward shortcut handler
  useEffect(() => {
    if (activePage === 'assets-bulk') {
      setShowBulkImportModal(true);
      setActivePage('assets-all');
    }
  }, [activePage, setActivePage]);

  // RBAC page navigation guard
  useEffect(() => {
    if (isUserOnly) {
      const allowedForUser = ['dashboard', 'employee-self-service', 'audit-logs'];
      if (!allowedForUser.includes(activePage)) {
        setActivePage('dashboard');
      }
    } else if (!isSuperAdmin) {
      // Admin can access operations and user-management (for regular users), but cannot access settings-master
      if (activePage === 'settings-master') {
        setActivePage('dashboard');
      }
    }
  }, [isUserOnly, isSuperAdmin, activePage, setActivePage]);

  // Primary datasets
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [software, setSoftware] = useState([]);
  const [networkDevices, setNetworkDevices] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  // Modals state
  const [selectedAssetForDetails, setSelectedAssetForDetails] = useState(null);
  const [detailsInitialTab, setDetailsInitialTab] = useState('overview');
  const [selectedEmployeeForProfile, setSelectedEmployeeForProfile] = useState(null);
  const [selectedAssetForAssign, setSelectedAssetForAssign] = useState(null);
  const [selectedEmployeeForAssign, setSelectedEmployeeForAssign] = useState(null);
  const [selectedAssetForTransfer, setSelectedAssetForTransfer] = useState(null);
  const [selectedAssetForReturn, setSelectedAssetForReturn] = useState(null);
  const [selectedAssetForEdit, setSelectedAssetForEdit] = useState(null);
  const [selectedAssetForMaintenance, setSelectedAssetForMaintenance] = useState(null);
  const [selectedAssetForMaintenanceReturn, setSelectedAssetForMaintenanceReturn] = useState(null);
  const [selectedAssetForReplace, setSelectedAssetForReplace] = useState(null);
  const [selectedAssetForRetire, setSelectedAssetForRetire] = useState(null);
  const [selectedAssetForLabel, setSelectedAssetForLabel] = useState(null);
  const [assetToDelete, setAssetToDelete] = useState(null);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);

  // Load all enterprise data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        healthRes,
        assetsRes,
        statsRes,
        empRes,
        deptRes,
        locRes,
        vendorRes,
        softRes,
        netRes,
        notifRes,
      ] = await Promise.allSettled([
        api.getHealth(),
        api.getAssets(),
        api.getStatsSummary(),
        api.getEmployees(),
        api.getDepartments(),
        api.getLocations(),
        api.getVendors(),
        api.getSoftware(),
        api.getNetworkDevices(),
        api.getNotifications(),
      ]);

      const isOnline =
        (healthRes.status === 'fulfilled' && (healthRes.value?.database?.connected || healthRes.value?.status === 'OK')) ||
        (statsRes.status === 'fulfilled' && (statsRes.value?.data?.dbConnected || statsRes.value?.success)) ||
        (assetsRes.status === 'fulfilled' && Array.isArray(assetsRes.value?.data) && assetsRes.value?.data?.length > 0);

      setDbConnected(Boolean(isOnline));

      if (assetsRes.status === 'fulfilled') {
        const val = assetsRes.value;
        setAssets(Array.isArray(val) ? val : val?.data || []);
      }
      if (statsRes.status === 'fulfilled') {
        const val = statsRes.value;
        setStats(val?.data || val);
      }
      if (empRes.status === 'fulfilled') {
        const val = empRes.value;
        setEmployees(Array.isArray(val) ? val : val?.data || []);
      }
      if (deptRes.status === 'fulfilled') {
        const val = deptRes.value;
        setDepartments(Array.isArray(val) ? val : val?.data || []);
      }
      if (locRes.status === 'fulfilled') {
        const val = locRes.value;
        setLocations(Array.isArray(val) ? val : val?.data || []);
      }
      if (vendorRes.status === 'fulfilled') {
        const val = vendorRes.value;
        setVendors(Array.isArray(val) ? val : val?.data || []);
      }
      if (softRes.status === 'fulfilled') {
        const val = softRes.value;
        setSoftware(Array.isArray(val) ? val : val?.data || []);
      }
      if (netRes.status === 'fulfilled') {
        const val = netRes.value;
        setNetworkDevices(Array.isArray(val) ? val : val?.data || []);
      }
      if (notifRes.status === 'fulfilled') {
        const val = notifRes.value;
        setNotifications(Array.isArray(val) ? val : val?.data || []);
      }
    } catch (err) {
      console.warn('Data loading error:', err);
    } finally {
      setLoading(false);
      setHasLoadedOnce(true);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      api
        .getHealth()
        .then((h) => {
          if (h?.database?.connected || h?.status === 'OK') setDbConnected(true);
        })
        .catch(() => {});
    }, 20000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Counts by category for sidebar badges
  const countsByCategory = useMemo(() => {
    const map = {};
    assets.forEach((a) => {
      const cat = a.deviceType || 'Other';
      map[cat] = (map[cat] || 0) + 1;

      // Server fleet count (includes dedicated servers & IT Server department machines)
      const isServer =
        (a.category || '').toLowerCase().includes('server') ||
        (a.department || '').toLowerCase().includes('server') ||
        (a.hostName || '').toLowerCase().includes('server') ||
        (a.userName || '').toLowerCase().includes('server') ||
        ['Server', 'Rack Server', 'Tower Server', 'Blade Server', 'Storage Server', 'Storage Server / NAS'].some((t) =>
          (a.deviceType || '').toLowerCase().includes(t.toLowerCase())
        );
      if (isServer) {
        map['ServerTotal'] = (map['ServerTotal'] || 0) + 1;
      }

      // CCTV fleet count
      const isCctv =
        (a.category || '').toLowerCase().includes('cctv') ||
        (a.category || '').toLowerCase().includes('surveillance') ||
        (a.pcGroup || '').toUpperCase() === 'CCTV' ||
        (a.hostName || '').toLowerCase().includes('cctv') ||
        (a.userName || '').toLowerCase().includes('cctv') ||
        ['IP Camera', 'CCTV Camera', 'NVR', 'DVR', 'CCTV Monitor', 'CCTV Storage', 'Video Doorbell', 'CCTV'].some((t) =>
          (a.deviceType || '').toLowerCase().includes(t.toLowerCase())
        );
      if (isCctv) {
        map['CCTV'] = (map['CCTV'] || 0) + 1;
      }

      // Network fleet count
      const isNet =
        (a.category || '').toLowerCase().includes('network') ||
        (a.pcGroup || '').toLowerCase().includes('network') ||
        ['Network Switch', 'Router / Gateway', 'Firewall', 'Wireless Access Point', 'Switch', 'Router', 'Access Point', 'Network Appliance'].some((t) =>
          (a.deviceType || '').toLowerCase().includes(t.toLowerCase())
        );
      if (isNet) {
        map['Network'] = (map['Network'] || 0) + 1;
      }

      // Mobile & Handheld fleet count
      const isMobile =
        (a.category || '').toLowerCase().includes('mobile') ||
        ['Tablet', 'Smartphone', 'Keypad', 'Feature Phone', 'Mobile Phone', 'PDA', 'Barcode Terminal'].some((t) =>
          (a.deviceType || '').toLowerCase().includes(t.toLowerCase())
        );
      if (isMobile) {
        map['MobileTotal'] = (map['MobileTotal'] || 0) + 1;
      }

      // Power & Infrastructure fleet count
      const isPower =
        (a.category || '').toLowerCase().includes('power') ||
        ['UPS', 'Inverter', 'Battery', 'PDU', 'Stabilizer', 'Servo', 'Biometric'].some((t) =>
          (a.deviceType || '').toLowerCase().includes(t.toLowerCase())
        );
      if (isPower) {
        map['PowerTotal'] = (map['PowerTotal'] || 0) + 1;
      }

      // Printers & Imaging fleet count
      const isPrinter =
        (a.category || '').toLowerCase().includes('printer') ||
        ['Printer', 'Scanner', 'Multi-Function Copier', 'Barcode / Label Printer'].includes(a.deviceType);
      if (isPrinter) {
        map['PrinterTotal'] = (map['PrinterTotal'] || 0) + 1;
      }

      // Monitors & Displays fleet count
      const isMonitor =
        (a.category || '').toLowerCase() === 'displays' ||
        ['Monitor', 'TV Display', 'Interactive Display / Signage', 'Projector', 'Digital Display'].includes(a.deviceType);
      if (isMonitor) {
        map['MonitorTotal'] = (map['MonitorTotal'] || 0) + 1;
      }

      // Peripherals & Accessories fleet count
      const isPeripheral =
        (a.category || '').toLowerCase() === 'other' ||
        (a.category || '').toLowerCase() === 'other hardware' ||
        ['mouse', 'keyboard', 'headphone', 'headset', 'earphone', 'adapter', 'charger', 'hub', 'webcam'].some((t) =>
          (a.deviceType || '').toLowerCase().includes(t)
        );
      if (isPeripheral) {
        map['PeripheralsTotal'] = (map['PeripheralsTotal'] || 0) + 1;
      }

      if (['Retired', 'Disposed', 'Damaged', 'Lost', 'Stolen'].includes(a.status)) {
        map['RetiredTotal'] = (map['RetiredTotal'] || 0) + 1;
      }
    });
    return map;
  }, [assets]);

  const refreshAssetsAndStats = useCallback(async () => {
    try {
      const [assetsRes, statsRes] = await Promise.allSettled([
        api.getAssets(),
        api.getStatsSummary(),
      ]);
      if (assetsRes.status === 'fulfilled') {
        const val = assetsRes.value;
        setAssets(Array.isArray(val) ? val : val?.data || []);
      }
      if (statsRes.status === 'fulfilled') {
        const val = statsRes.value;
        setStats(val?.data || val);
      }
    } catch (err) {
      console.warn('Asset refresh error:', err);
    }
  }, []);

  // Immediate state update when any asset is modified, assigned, transferred, or returned
  const handleAssetUpdated = (updatedAsset) => {
    if (Array.isArray(updatedAsset)) {
      const idMap = new Map(updatedAsset.map((a) => [a._id, a]));
      setAssets((prev) => prev.map((a) => idMap.get(a._id) || a));
    } else if (updatedAsset && updatedAsset._id) {
      setAssets((prev) =>
        prev.map((a) => (a._id === updatedAsset._id ? { ...a, ...updatedAsset } : a))
      );
      if (selectedAssetForDetails && selectedAssetForDetails._id === updatedAsset._id) {
        setSelectedAssetForDetails((prev) => ({ ...prev, ...updatedAsset }));
      }
    }
    refreshAssetsAndStats();
  };

  // Asset deletion handler
  const handleDeleteAsset = (asset) => {
    setAssetToDelete(asset);
  };

  // Resolve partial custodian objects (e.g. from AssetTable rows) to canonical Employee record
  const openEmployeeProfile = useCallback(
    (empOrPartial) => {
      if (!empOrPartial) return;
      const rawId = empOrPartial._id || empOrPartial.id;
      const rawCode = (empOrPartial.employeeId || empOrPartial.empCode || '').trim().toLowerCase();
      const rawEmail = (empOrPartial.email || '').trim().toLowerCase();
      const rawName = (empOrPartial.name || '').trim().toLowerCase();
      const match = employees.find((e) => {
        if (rawId && (e._id === rawId || e.id === rawId)) return true;
        if (rawCode && ((e.employeeId || '').trim().toLowerCase() === rawCode || (e.empCode || '').trim().toLowerCase() === rawCode)) return true;
        if (rawEmail && (e.email || '').trim().toLowerCase() === rawEmail) return true;
        if (rawName && (e.name || '').trim().toLowerCase() === rawName) return true;
        return false;
      });
      setSelectedAssetForDetails(null);
      setSelectedEmployeeForProfile(match || empOrPartial);
    },
    [employees]
  );

  // Determine current active asset category filter based on page id
  const getAssetCategoryFilter = () => {
    switch (activePage) {
      case 'assets-laptops':
        return 'assets-laptops';
      case 'assets-desktops':
        return 'assets-desktops';
      case 'assets-servers':
        return 'assets-servers';
      case 'assets-monitors':
        return 'assets-monitors';
      case 'assets-network':
        return 'assets-network';
      case 'assets-cctv':
        return 'assets-cctv';
      case 'assets-printers':
        return 'assets-printers';
      case 'assets-tablets':
        return 'assets-tablets';
      case 'assets-power':
        return 'assets-power';
      case 'assets-peripherals':
        return 'assets-peripherals';
      default:
        return 'All';
    }
  };

  const getAssetCategoryLabel = () => {
    switch (activePage) {
      case 'assets-laptops':
        return 'Laptop';
      case 'assets-desktops':
        return 'Desktop';
      case 'assets-servers':
        return 'Server';
      case 'assets-monitors':
        return 'Monitor';
      case 'assets-network':
        return 'Network Infrastructure';
      case 'assets-cctv':
        return 'CCTV & Surveillance';
      case 'assets-printers':
        return 'Printer & Scanner';
      case 'assets-tablets':
        return 'Mobile & Tablet';
      case 'assets-power':
        return 'Power & Infrastructure';
      case 'assets-peripherals':
        return 'Peripherals & Accessories';
      default:
        return 'Hardware';
    }
  };

  const isAssetListingPage = activePage.startsWith('assets-');

  const sidebar = (
    <Sidebar
      activePage={activePage}
      setActivePage={setActivePage}
      stats={stats}
      countsByCategory={countsByCategory}
      employeesCount={employees.length}
      onCloseMobile={() => setMobileNavOpen(false)}
      onCloseSidebar={() => {
        setSidebarOpen(false);
        if (typeof window !== 'undefined') localStorage.setItem('itam_sidebar_open', 'false');
      }}
      onOpenBulkInward={() => setShowBulkImportModal(true)}
    />
  );

  const header = (
    <Header
      activePage={activePage}
      globalSearch={globalSearch}
      setGlobalSearch={setGlobalSearch}
      onRefresh={loadData}
      onOpenAddAsset={() => setActivePage('asset-add')}
      onOpenBulkInward={() => setShowBulkImportModal(true)}
      notifications={notifications}
      dbConnected={dbConnected}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={toggleSidebar}
      onToggleMobile={() => setMobileNavOpen((prev) => !prev)}
      assets={assets}
      employees={employees}
      onSelectAsset={(asset) => {
        setSelectedAssetForDetails(asset);
        setDetailsInitialTab('overview');
      }}
      onSelectEmployee={(emp) => {
        openEmployeeProfile(emp);
      }}
      onNavigate={(page) => setActivePage(page)}
    />
  );

  const content = (
    <>
      {/* DASHBOARD */}
      {activePage === 'dashboard' && (
        <Dashboard
          stats={stats}
          assets={assets}
          employees={employees}
          software={software}
          departments={departments}
          locations={locations}
          dbConnected={dbConnected}
          globalSearch={globalSearch}
          onRefresh={loadData}
          onOpenBulkInward={() => setShowBulkImportModal(true)}
          onNavigate={(page) => setActivePage(page)}
          onViewDetails={(asset, tab = 'overview') => {
            setSelectedAssetForDetails(asset);
            setDetailsInitialTab(tab);
          }}
          onViewEmployee={(emp) => openEmployeeProfile(emp)}
          onAssign={(asset) => setSelectedAssetForAssign(asset)}
          onAssignEmployee={(emp) => setSelectedEmployeeForAssign(emp)}
          onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
          onReturn={(asset) => setSelectedAssetForReturn(asset)}
          onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
          onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
          onEdit={(asset) => setSelectedAssetForEdit(asset)}
          onRetire={(asset) => setSelectedAssetForRetire(asset)}
          onDelete={(asset) => handleDeleteAsset(asset)}
        />
      )}

      {/* CENTRAL INVENTORY */}
      {activePage === 'inventory-all' && (
        <InventoryView
          assets={assets}
          departments={departments}
          locations={locations}
          onViewDetails={(asset, tab = 'overview') => {
            setSelectedAssetForDetails(asset);
            setDetailsInitialTab(tab);
          }}
          onAssign={(asset) => setSelectedAssetForAssign(asset)}
          onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
          onReturn={(asset) => setSelectedAssetForReturn(asset)}
          onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
          onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
          onReplace={(asset) => setSelectedAssetForReplace(asset)}
          onRetire={(asset) => setSelectedAssetForRetire(asset)}
          onInwardNew={() => setActivePage('asset-add')}
          onRefresh={loadData}
        />
      )}

      {/* INWARD & PROCUREMENT REGISTER */}
      {(activePage === 'inward-register' || activePage === 'procurement-all') && (
        <InwardRegister
          onNavigateToInventory={() => setActivePage('inventory-all')}
          onAssetCreated={() => loadData()}
          onRefresh={loadData}
          onOpenBulkInward={() => setShowBulkImportModal(true)}
        />
      )}

      {/* ASSET INVENTORY TABLES (Filtered by Category) */}
      {isAssetListingPage && (
        <div className="page-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                {activePage === 'assets-all' ? 'Hardware Inventory' : `${getAssetCategoryLabel()} Devices`}
              </h1>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Physical machines, hostnames, static IPs, and custodian assignments across corporate plants.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  downloadInwardExcelTemplate({ filename: 'Inward_Assets_Upload_Template.xlsx', includeSamples: true });
                  toast.success('Inward Excel Template downloaded successfully!');
                }}
                className="btn btn-outline btn-sm"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontWeight: 600,
                  borderColor: 'var(--status-assigned-border)',
                  color: 'var(--primary)',
                  backgroundColor: 'var(--primary-light)',
                }}
                title="Download 38-column Excel template with samples and guide"
              >
                <Download size={14} />
                <span>Excel Template</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePage('asset-add')}
                className="btn btn-primary btn-sm"
                style={{ fontWeight: 700 }}
              >
                <span>+ Inward Asset</span>
              </button>
            </div>
          </div>

          <AssetTable
            assets={assets}
            categoryFilter={getAssetCategoryFilter()}
            globalSearch={globalSearch}
            onViewDetails={(asset, tab = 'overview') => {
              setSelectedAssetForDetails(asset);
              setDetailsInitialTab(tab);
            }}
            onViewEmployee={(emp) => openEmployeeProfile(emp)}
            onPrintLabel={(asset) => setSelectedAssetForLabel(asset)}
            onAssign={(asset) => setSelectedAssetForAssign(asset)}
            onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
            onReturn={(asset) => setSelectedAssetForReturn(asset)}
            onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
            onReplace={(asset) => setSelectedAssetForReplace(asset)}
            onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
            onEdit={(asset) => setSelectedAssetForEdit(asset)}
            onRetire={(asset) => setSelectedAssetForRetire(asset)}
            onDelete={(asset) => handleDeleteAsset(asset)}
            onRefresh={loadData}
          />
        </div>
      )}

      {/* ADD / INWARD ASSET */}
      {activePage === 'asset-add' && (
        <Addasset
          onAssetCreated={(newAsset) => {
            if (newAsset) setAssets((prev) => [newAsset, ...prev]);
            loadData();
            setActivePage('assets-all');
          }}
          dbConnected={dbConnected}
          employees={employees}
          departments={departments}
          locations={locations}
          vendors={vendors}
          assets={assets}
          onOpenBulkInward={() => setShowBulkImportModal(true)}
        />
      )}

      {/* ASSIGN ASSET PAGE */}
      {activePage === 'asset-assign' && (
        <div className="page-container">
          <div style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Asset Allocation & Issuance
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Select an available in-stock system and issue it to an employee custodian.
            </p>
          </div>

          <AssetTable
            assets={assets}
            categoryFilter="All"
            globalSearch={globalSearch}
            onViewDetails={(asset) => {
              setSelectedAssetForDetails(asset);
              setDetailsInitialTab('assignment');
            }}
            onViewEmployee={(emp) => openEmployeeProfile(emp)}
            onPrintLabel={(asset) => setSelectedAssetForLabel(asset)}
            onAssign={(asset) => setSelectedAssetForAssign(asset)}
            onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
            onReturn={(asset) => setSelectedAssetForReturn(asset)}
            onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
            onReplace={(asset) => setSelectedAssetForReplace(asset)}
            onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
            onEdit={(asset) => setSelectedAssetForEdit(asset)}
            onRetire={(asset) => setSelectedAssetForRetire(asset)}
            onDelete={(asset) => handleDeleteAsset(asset)}
          />
        </div>
      )}

      {/* TRANSFER ASSET REGISTER */}
      {activePage === 'asset-transfer' && (
        <TransferRegister onRefresh={loadData} />
      )}

      {/* RETURN ASSET */}
      {activePage === 'asset-return' && (
        <div className="page-container">
          <div style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Asset Return & Stock Handover
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Check in returned hardware from departing employees back into active available inventory.
            </p>
          </div>

          <AssetTable
            assets={assets}
            categoryFilter="All"
            globalSearch={globalSearch}
            onViewDetails={(asset) => {
              setSelectedAssetForDetails(asset);
              setDetailsInitialTab('assignment');
            }}
            onViewEmployee={(emp) => openEmployeeProfile(emp)}
            onPrintLabel={(asset) => setSelectedAssetForLabel(asset)}
            onAssign={(asset) => setSelectedAssetForAssign(asset)}
            onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
            onReturn={(asset) => setSelectedAssetForReturn(asset)}
            onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
            onReplace={(asset) => setSelectedAssetForReplace(asset)}
            onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
            onEdit={(asset) => setSelectedAssetForEdit(asset)}
            onRetire={(asset) => setSelectedAssetForRetire(asset)}
            onDelete={(asset) => handleDeleteAsset(asset)}
          />
        </div>
      )}

      {/* MAINTENANCE & REPAIRS */}
      {activePage === 'asset-maintenance' && (
        <MaintenanceRegister />
      )}

      {/* WARRANTY TRACKER */}
      {activePage === 'asset-warranty' && (
        <WarrantyView
          assets={assets}
          onViewDetails={(asset, tab = 'warranty') => {
            setSelectedAssetForDetails(asset);
            setDetailsInitialTab(tab);
          }}
          onEditAsset={(asset) => setSelectedAssetForEdit(asset)}
        />
      )}

      {/* DELETED & RETIRED SYSTEMS */}
      {activePage === 'asset-retired' && (
        <RetiredDeletedView
          assets={assets}
          onViewDetails={(asset, tab = 'overview') => {
            setSelectedAssetForDetails(asset);
            setDetailsInitialTab(tab);
          }}
          onDelete={(asset) => handleDeleteAsset(asset)}
          onRefresh={loadData}
        />
      )}

      {/* ORGANIZATION DIRECTORIES */}
      {activePage === 'org-employees' && (
        <OrganizationView
          type="employees"
          employees={employees}
          departments={departments}
          locations={locations}
          vendors={vendors}
          assets={assets}
          globalSearch={globalSearch}
          onSuccess={loadData}
          onViewAsset={(asset) => setSelectedAssetForDetails(asset)}
          onAssign={(asset) => setSelectedAssetForAssign(asset)}
          onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
          onReturn={(asset) => setSelectedAssetForReturn(asset)}
        />
      )}

      {/* EMPLOYEE SELF SERVICE DESK */}
      {activePage === 'employee-self-service' && (
        <EmployeeSelfService />
      )}

      {activePage === 'org-departments' && (
        <OrganizationView
          type="departments"
          employees={employees}
          departments={departments}
          locations={locations}
          vendors={vendors}
          assets={assets}
          globalSearch={globalSearch}
        />
      )}

      {activePage === 'org-locations' && (
        <OrganizationView
          type="locations"
          employees={employees}
          departments={departments}
          locations={locations}
          vendors={vendors}
          assets={assets}
        />
      )}

      {activePage === 'org-vendors' && (
        <OrganizationView
          type="vendors"
          employees={employees}
          departments={departments}
          locations={locations}
          vendors={vendors}
          assets={assets}
        />
      )}

      {/* SOFTWARE ASSET MANAGEMENT (SAM) */}
      {(activePage === 'software-inventory' || activePage === 'software-licenses') && (
        <SoftwareManagement
          software={software}
          onRefresh={loadData}
        />
      )}

      {/* NETWORK INFRASTRUCTURE */}
      {activePage === 'network-devices' && (
        <NetworkManagement
          devices={networkDevices}
          onRefresh={loadData}
        />
      )}

      {/* COMPLIANCE & EXPORT REPORTS */}
      {activePage === 'reports' && (
        <ReportsView
          assets={assets}
          software={software}
          maintenance={[]}
        />
      )}

      {/* AUDIT LOGS */}
      {activePage === 'audit-logs' && (
        <AuditLogView />
      )}

      {/* USER & ROLE MANAGEMENT */}
      {activePage === 'user-management' && (
        canManageUsers ? (
          <UserManagement />
        ) : (
          <div className="page-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div
              style={{
                maxWidth: '420px',
                margin: '0 auto',
                backgroundColor: 'var(--bg-surface)',
                padding: '2.5rem 2rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.25rem',
                }}
              >
                <ShieldAlert size={30} />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                Access Denied
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                User and Role Management requires Super Admin privileges. Please contact your system administrator.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActivePage(isUserOnly ? 'employee-self-service' : 'dashboard')}
              >
                Return to {isUserOnly ? 'My Assets' : 'Dashboard'}
              </button>
            </div>
          </div>
        )
      )}

      {/* MASTER SETTINGS */}
      {activePage === 'settings-master' && (
        isSuperAdmin ? (
          <SettingsView onRefreshMaster={loadData} />
        ) : (
          <div className="page-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div
              style={{
                maxWidth: '420px',
                margin: '0 auto',
                backgroundColor: 'var(--bg-surface)',
                padding: '2.5rem 2rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.25rem',
                }}
              >
                <ShieldAlert size={30} />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                Super Admin Restricted
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                System Master Settings can only be configured by Super Administrators.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActivePage(isUserOnly ? 'employee-self-service' : 'dashboard')}
              >
                Return to {isUserOnly ? 'My Assets' : 'Dashboard'}
              </button>
            </div>
          </div>
        )
      )}

      {/* FALLBACK FOR UNKNOWN PAGE */}
      {![
        'dashboard',
        'inventory-all',
        'inward-register',
        'procurement-all',
        'asset-add',
        'asset-assign',
        'asset-transfer',
        'asset-return',
        'asset-maintenance',
        'asset-warranty',
        'asset-retired',
        'org-employees',
        'employee-self-service',
        'org-departments',
        'org-locations',
        'org-vendors',
        'software-inventory',
        'software-licenses',
        'network-devices',
        'reports',
        'audit-logs',
        'settings-master',
        'user-management',
      ].includes(activePage) && !isAssetListingPage && (
        <Dashboard
          stats={stats}
          assets={assets}
          employees={employees}
          globalSearch={globalSearch}
          onNavigate={(page) => setActivePage(page)}
          onViewDetails={(asset, tab = 'overview') => {
            setSelectedAssetForDetails(asset);
            setDetailsInitialTab(tab);
          }}
          onViewEmployee={(emp) => openEmployeeProfile(emp)}
          onAssign={(asset) => setSelectedAssetForAssign(asset)}
          onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
          onReturn={(asset) => setSelectedAssetForReturn(asset)}
          onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
          onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
          onEdit={(asset) => setSelectedAssetForEdit(asset)}
          onRetire={(asset) => setSelectedAssetForRetire(asset)}
          onDelete={(asset) => handleDeleteAsset(asset)}
        />
      )}
    </>
  );

  return (
    <>
      <TopProgressBar active={loading && hasLoadedOnce} />
      {loading && !hasLoadedOnce && (
        <FullScreenLoader
          title="Loading AssetFlow Workspace"
          subtitle="Synchronizing hardware inventory, custody records, and telemetry..."
        />
      )}
      <AppLayout
        sidebar={sidebar}
        header={header}
        sidebarOpen={sidebarOpen}
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
      >
        {content}
      </AppLayout>

      {/* Global Action Modals */}
      {selectedEmployeeForProfile && (
        <EmployeeProfileModal
          employee={selectedEmployeeForProfile}
          assets={assets}
          allEmployees={employees}
          onClose={() => setSelectedEmployeeForProfile(null)}
          onViewAsset={(asset) => {
            setSelectedEmployeeForProfile(null);
            setSelectedAssetForDetails(asset);
            setDetailsInitialTab('overview');
          }}
          onSuccess={loadData}
        />
      )}

      {selectedAssetForDetails && (
        <AssetDetailsModal
          asset={selectedAssetForDetails}
          assets={assets}
          initialTab={detailsInitialTab}
          employees={employees}
          onClose={() => setSelectedAssetForDetails(null)}
          onSelectAsset={(target) => {
            setSelectedAssetForDetails(target);
            setDetailsInitialTab('overview');
          }}
          onInspectUser={(emp) => openEmployeeProfile(emp)}
          onAssign={(asset) => setSelectedAssetForAssign(asset)}
          onTransfer={(asset) => setSelectedAssetForTransfer(asset)}
          onReturn={(asset) => setSelectedAssetForReturn(asset)}
          onMaintenance={(asset) => setSelectedAssetForMaintenance(asset)}
          onMaintenanceReturn={(asset) => setSelectedAssetForMaintenanceReturn(asset)}
          onReplace={(asset) => setSelectedAssetForReplace(asset)}
          onRetire={(asset) => setSelectedAssetForRetire(asset)}
          onEdit={(asset) => setSelectedAssetForEdit(asset)}
          onDelete={(asset) => handleDeleteAsset(asset)}
          onUpdate={handleAssetUpdated}
        />
      )}

      {(selectedAssetForAssign || selectedEmployeeForAssign) && (
        <AssetAllocationModal
          initialEmployee={selectedEmployeeForAssign}
          initialAsset={selectedAssetForAssign?._id ? selectedAssetForAssign : null}
          initialAssets={Array.isArray(selectedAssetForAssign) ? selectedAssetForAssign : (selectedAssetForAssign?._id ? [selectedAssetForAssign] : [])}
          employees={employees}
          assets={assets}
          departments={departments}
          locations={locations}
          onClose={() => {
            setSelectedAssetForAssign(null);
            setSelectedEmployeeForAssign(null);
          }}
          onSuccess={(allocated) => {
            setSelectedAssetForAssign(null);
            setSelectedEmployeeForAssign(null);
            handleAssetUpdated(allocated);
          }}
        />
      )}

      {selectedAssetForTransfer && (
        <TransferForm
          initialAsset={selectedAssetForTransfer}
          assets={assets}
          employees={employees}
          departments={departments}
          locations={locations}
          onClose={() => setSelectedAssetForTransfer(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {selectedAssetForReturn && (
        <ReturnModal
          asset={selectedAssetForReturn}
          onClose={() => setSelectedAssetForReturn(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {selectedAssetForEdit && (
        <EditAssetModal
          asset={selectedAssetForEdit}
          assets={assets}
          employees={employees}
          departments={departments}
          locations={locations}
          onClose={() => setSelectedAssetForEdit(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {selectedAssetForMaintenance && (
        <QuickMaintenanceModal
          asset={selectedAssetForMaintenance}
          onClose={() => setSelectedAssetForMaintenance(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {selectedAssetForMaintenanceReturn && (
        <MaintenanceReturnModal
          asset={selectedAssetForMaintenanceReturn}
          onClose={() => setSelectedAssetForMaintenanceReturn(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {selectedAssetForRetire && (
        <RetireAssetModal
          asset={selectedAssetForRetire}
          onClose={() => setSelectedAssetForRetire(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {selectedAssetForReplace && (
        <ReplaceAssetModal
          asset={selectedAssetForReplace}
          assets={assets}
          onClose={() => setSelectedAssetForReplace(null)}
          onSuccess={handleAssetUpdated}
        />
      )}

      {assetToDelete && (
        <div className="modal-overlay" onClick={() => setAssetToDelete(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f87171' }}>Delete Asset Record</h3>
              <button type="button" onClick={() => setAssetToDelete(null)} className="btn btn-ghost btn-icon btn-xs">
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-primary)', fontSize: '0.88rem', fontWeight: 500 }}>
                Are you sure you want to delete <strong>{assetToDelete.make} {assetToDelete.model}</strong>?
              </p>
              <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: '#818cf8', fontFamily: 'var(--font-mono)' }}>
                Tag: {assetToDelete.assetNo || 'N/A'} • S/N: {assetToDelete.sr}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '0.65rem', lineHeight: 1.5 }}>
                This will permanently remove the asset and its history logs from the database. This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setAssetToDelete(null)} className="btn btn-outline btn-sm">
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await api.deleteAsset(assetToDelete._id);
                    toast.success('Asset record permanently removed', 'Asset Deleted');
                    setAssetToDelete(null);
                    refreshAssetsAndStats();
                  } catch (err) {
                    toast.error(err.message, 'Delete Failed');
                  }
                }}
                className="btn btn-danger btn-sm"
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
      {selectedAssetForLabel && (
        <AssetLabelModal
          isOpen={!!selectedAssetForLabel}
          asset={selectedAssetForLabel}
          allAssets={assets}
          onClose={() => setSelectedAssetForLabel(null)}
        />
      )}
      <BulkImportExportModal
        isOpen={showBulkImportModal}
        onClose={() => setShowBulkImportModal(false)}
        onImportSuccess={loadData}
      />
    </>
  );
}

function AppContent() {
  const { user, initializing } = useAuth();
  if (initializing) {
    return (
      <FullScreenLoader
        title="Verifying Session"
        subtitle="Restoring your AssetFlow workspace..."
      />
    );
  }
  if (!user) {
    return <LoginPage />;
  }
  return <ITAMApp />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
