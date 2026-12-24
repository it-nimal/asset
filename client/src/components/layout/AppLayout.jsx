import React from 'react';

export default function AppLayout({ sidebar, header, children, sidebarOpen = true, mobileNavOpen, setMobileNavOpen }) {
  return (
    <div
      className="app-main-layout"
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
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
        className="app-main-pane"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          minHeight: 0,
          overflow: 'hidden',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        {header}
        <main
          className="app-main-content"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            background: 'transparent',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
