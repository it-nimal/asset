import React from 'react';
import {
  LayoutDashboard,
  Laptop,
  Monitor,
  Server,
  Printer,
  Radio,
  Tablet,
  FolderTree,
  UserCheck,
  ArrowRightLeft,
  Undo2,
  Wrench,
  ShieldCheck,
  Users,
  Building2,
  MapPin,
  Truck,
  Layers,
  KeyRound,
  FileText,
  Activity,
  X,
  Boxes,
  Receipt,
  Settings,
  Video,
  Zap,
  Package,
  Archive,
} from 'lucide-react';
import logo from '../photos/VitromedLogo.png';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({
  activePage,
  setActivePage,
  stats,
  countsByCategory,
  employeesCount,
  onCloseMobile,
  onCloseSidebar,
  onOpenBulkInward,
}) {
  const { user, isSuperAdmin, isAdmin, isUserOnly, canManageUsers, canViewAuditLogs } = useAuth();

  const handleCloseMenu = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
      if (onCloseMobile) onCloseMobile();
    } else {
      if (onCloseSidebar) onCloseSidebar();
      else if (onCloseMobile) onCloseMobile();
    }
  };

  const handleSelect = (id) => {
    if (id === 'assets-bulk') {
      if (onOpenBulkInward) {
        onOpenBulkInward();
        if (onCloseMobile) onCloseMobile();
        return;
      }
    }
    setActivePage(id);
    if (onCloseMobile) onCloseMobile();
  };

  const navSections = isUserOnly
    ? [
        {
          title: 'My Workspace',
          items: [
            { id: 'dashboard', label: 'My Workspace Dashboard', icon: LayoutDashboard },
            { id: 'employee-self-service', label: 'My Assigned Assets', icon: Laptop },
            { id: 'audit-logs', label: 'My Activity History', icon: Activity },
          ],
        },
      ]
    : [
        {
          title: 'Overview',
          items: [
            { id: 'dashboard', label: 'Command Dashboard', icon: LayoutDashboard },
          ],
        },
        {
          title: 'User & Employee Workspaces',
          items: [
            { id: 'org-employees', label: 'All Users & Workstations', icon: Users, count: employeesCount || stats?.totalEmployees },
            { id: 'employee-self-service', label: 'My Assigned Assets (Staff)', icon: Laptop },
            { id: 'asset-assign', label: 'Allocate Workstation Bundle', icon: UserCheck, isAction: true },
            { id: 'asset-transfer', label: 'User-to-User Transfer', icon: ArrowRightLeft },
            { id: 'asset-return', label: 'Offboarding & Return', icon: Undo2 },
            { id: 'org-departments', label: 'Department User Rosters', icon: Building2 },
            { id: 'org-locations', label: 'Plant & Site Workspaces', icon: MapPin },
          ],
        },
        {
          title: 'Hardware Depot & Stock',
          items: [
            { id: 'inventory-all', label: 'Central Inventory Depot', icon: Boxes, count: stats?.total },
            { id: 'assets-all', label: 'Hardware Master Fleet', icon: FolderTree, count: stats?.total },
            { id: 'assets-laptops', label: 'Laptops', icon: Laptop, count: countsByCategory?.Laptop },
            { id: 'assets-desktops', label: 'Desktops', icon: Monitor, count: (countsByCategory?.Desktop || 0) + (countsByCategory?.['All in One Desktop'] || 0) },
            { id: 'assets-servers', label: 'Servers', icon: Server, count: countsByCategory?.ServerTotal ?? countsByCategory?.Server ?? 0 },
            { id: 'assets-monitors', label: 'Monitors', icon: Monitor, count: countsByCategory?.MonitorTotal ?? countsByCategory?.Monitor },
            { id: 'assets-network', label: 'Network', icon: Radio, count: (countsByCategory?.['Network'] || countsByCategory?.['Network Switch'] || 0) },
            { id: 'assets-cctv', label: 'CCTV & Surveillance', icon: Video, count: countsByCategory?.['CCTV'] || 0 },
            { id: 'assets-printers', label: 'Printers', icon: Printer, count: countsByCategory?.PrinterTotal ?? countsByCategory?.Printer },
            { id: 'assets-tablets', label: 'Mobiles / Tablets', icon: Tablet, count: countsByCategory?.MobileTotal ?? countsByCategory?.Tablet },
            { id: 'assets-power', label: 'Power & Infrastructure', icon: Zap, count: countsByCategory?.PowerTotal || 0 },
            { id: 'assets-peripherals', label: 'Peripherals & Accessories', icon: Package, count: countsByCategory?.PeripheralsTotal || 0 },
            { id: 'asset-maintenance', label: 'Repairs & Maintenance', icon: Wrench, count: stats?.maintenance, badgeColor: '#fbbf24' },
            { id: 'asset-warranty', label: 'OEM Warranty Monitor', icon: ShieldCheck, count: stats?.warrantyExpiringSoon, badgeColor: '#f87171' },
            { id: 'asset-retired', label: 'Deleted & Retired Systems', icon: Archive, count: countsByCategory?.RetiredTotal ?? stats?.retiredAssets ?? 0, badgeColor: '#94a3b8' },
          ],
        },
        {
          title: 'Procurement & Vendors',
          items: [
            { id: 'inward-register', label: 'Inward / Receiving Register', icon: Receipt },
            { id: 'org-vendors', label: 'Vendors & OEM Suppliers', icon: Truck },
          ],
        },
        {
          title: 'Software & Digital Licenses',
          items: [
            { id: 'software-inventory', label: 'Software Portfolio', icon: Layers },
            { id: 'software-licenses', label: 'SAM License Keys', icon: KeyRound },
          ],
        },
        {
          title: 'Compliance & Administration',
          items: [
            { id: 'reports', label: 'User Allocation Reports', icon: FileText },
            ...(canViewAuditLogs
              ? [{ id: 'audit-logs', label: 'Audit Trail & Custody Log', icon: Activity }]
              : []),
            ...(canManageUsers
              ? [{ id: 'user-management', label: 'User & Role Access', icon: ShieldCheck }]
              : []),
            ...(isSuperAdmin
              ? [{ id: 'settings-master', label: 'System Master Settings', icon: Settings }]
              : []),
          ],
        },
      ];

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-default)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        userSelect: 'none',
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          padding: '1.1rem 1.25rem',
          borderBottom: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--bg-surface-raised)',
        }}
      >
        <a
          href="#dashboard"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('dashboard');
          }}
          title="Go to Home Dashboard"
          aria-label="Go to Home Dashboard"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            textDecoration: 'none',
            cursor: 'pointer',
          }}
        >
          <img
            src={logo}
            alt="Vitromed Logo"
            style={{
              height: '30px',
              width: 'auto',
              objectFit: 'contain',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              AssetFlow
            </span>
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              ITAM Suite
            </span>
          </div>
        </a>

        {/* Sidebar Hide / Close Button (works on both Desktop and Mobile) */}
        {(onCloseSidebar || onCloseMobile) && (
          <button
            type="button"
            onClick={handleCloseMenu}
            className="btn btn-ghost btn-icon sidebar-close-btn"
            title="Hide Sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav Menu Scrollable Area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.85rem 0.65rem',
        }}
      >
        {navSections.map((section, sIdx) => (
          <div key={sIdx} style={{ marginBottom: '1.25rem' }}>
            <div
              style={{
                fontSize: '0.66rem',
                fontWeight: 700,
                color: 'var(--text-faint)',
                letterSpacing: '0.08em',
                padding: '0 0.65rem 0.4rem',
                textTransform: 'uppercase',
              }}
            >
              {section.title}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '0.48rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                      borderTop: 'none',
                      borderRight: 'none',
                      borderBottom: 'none',
                      backgroundColor: isActive
                        ? 'var(--primary-light)'
                        : 'transparent',
                      color: isActive
                        ? 'var(--primary)'
                        : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: isActive ? 600 : 500,
                      textAlign: 'left',
                      transition: 'all 0.12s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'var(--bg-surface-raised)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <Icon
                        size={15}
                        color={
                          isActive
                            ? 'var(--primary)'
                            : item.isAction
                            ? 'var(--primary)'
                            : 'var(--text-muted)'
                        }
                      />
                      <span>{item.label}</span>
                    </div>

                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          padding: '0.08rem 0.42rem',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isActive
                            ? 'var(--bg-surface)'
                            : 'var(--bg-surface-elevated)',
                          color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                          border: '1px solid var(--border-default)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Profile Card */}
      <div
        style={{
          padding: '0.85rem 1rem',
          borderTop: '1px solid var(--border-default)',
          backgroundColor: 'var(--bg-surface-raised)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.65rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: '0.78rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.name || 'Administrator'}
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {user?.email || 'user@vitromed.com'}
            </div>
          </div>
        </div>

        <span
          style={{
            fontSize: '0.65rem',
            padding: '0.18rem 0.45rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor:
              user?.role === 'Super Admin'
                ? 'rgba(139, 92, 246, 0.14)'
                : user?.role === 'Admin' || user?.role === 'IT Admin'
                ? 'var(--primary-light)'
                : 'var(--bg-surface-elevated)',
            color:
              user?.role === 'Super Admin'
                ? '#8b5cf6'
                : user?.role === 'Admin' || user?.role === 'IT Admin'
                ? 'var(--primary)'
                : 'var(--text-secondary)',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            border: `1px solid ${
              user?.role === 'Super Admin'
                ? 'rgba(139, 92, 246, 0.3)'
                : user?.role === 'Admin' || user?.role === 'IT Admin'
                ? 'var(--status-assigned-border)'
                : 'var(--border-default)'
            }`,
          }}
        >
          {user?.role || 'User'}
        </span>
      </div>
    </aside>
  );
}