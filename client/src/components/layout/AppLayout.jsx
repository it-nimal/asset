import React from 'react';

export default function AppLayout({ sidebar, header, children, sidebarOpen = true, mobileNavOpen, setMobileNavOpen }) {
  return (
    <div
      className="app-main-layout"
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Sidebar container with desktop collapse & mobile drawer support */}
      <div className={`sidebar-wrapper ${sidebarOpen ? '' : 'sidebar-collapsed'} ${mobileNavOpen ? 'mobile-open' : ''}`}>
        {sidebar}
      </div>

      {/* Mobile Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen && setMobileNavOpen(false)}
          className="mobile-backdrop"
          aria-hidden="true"
        />
      )}

      {/* Main Content Pane */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflowX: 'hidden',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        {header}
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            background: 'transparent',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
