import React from 'react';
import logo from '../photos/VitromedLogo.png';
import './LoadingAnimation.css';

export function TopProgressBar({ active = false }) {
  if (!active) return null;
  return (
    <div className="itam-top-progress" role="progressbar" aria-busy="true" aria-label="Loading data">
      <div className="itam-top-progress-bar" />
    </div>
  );
}

export function FullScreenLoader({
  title = 'Loading AssetFlow Workspace',
  subtitle = 'Synchronizing hardware inventory and permissions...',
}) {
  return (
    <div className="itam-fullscreen-loader" role="status" aria-live="polite">
      <div className="itam-orbital-wrapper">
        <div className="itam-orbital-ring" />
        <div className="itam-orbital-ring itam-orbital-ring--inner" />
        <div className="itam-orbital-core">
          <img src={logo} alt="Vitromed" />
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div className="itam-loader-title">
          {title}
          <span className="itam-loading-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </div>
        <div className="itam-loader-sub">{subtitle}</div>
      </div>

      <div className="itam-loader-track" aria-hidden="true">
        <div className="itam-loader-track-fill" />
      </div>
    </div>
  );
}

export function LoadingSpinner({
  message = 'Loading records',
  padding = '2.75rem 1.25rem',
}) {
  return (
    <div className="itam-inline-loader" style={{ padding }} role="status" aria-live="polite">
      <div className="itam-dual-ring" aria-hidden="true" />
      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
        <span>{message}</span>
        <span className="itam-loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
}

export default LoadingSpinner;
