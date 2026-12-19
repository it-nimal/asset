import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  QrCode,
  Printer,
  Download,
  Copy,
  Check,
  Smartphone,
  AlertCircle,
} from 'lucide-react';
import QRCode from 'qrcode';
import logo from '../photos/VitromedLogo.png';
import { buildUserAssetsOnlyQrText } from '../../utils/inventoryQr';

const toSafeFileName = (value) =>
  String(value || 'employee').replace(/[^a-zA-Z0-9_-]/g, '_');

export default function UserAssetsQrModal({
  isOpen,
  onClose,
  employeeName = '',
  empCode = '',
  assets = [],
}) {
  const [headerLogoHeight, setHeaderLogoHeight] = useState(22); // 14px - 36px
  const [qrDisplaySize, setQrDisplaySize] = useState(260); // 160px - 420px
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [usedEcl, setUsedEcl] = useState('M');
  const [qrError, setQrError] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const qrInfo = useMemo(
    () =>
      buildUserAssetsOnlyQrText({
        userName: employeeName,
        empCode,
        assets,
      }),
    [employeeName, empCode, assets]
  );

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setQrDataUrl('');
    setQrError('');

    const defaultEcl = qrInfo.errorCorrectionLevel || 'M';
    const opts = {
      scale: 6,
      margin: 2,
      errorCorrectionLevel: defaultEcl,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    };

    QRCode.toDataURL(qrInfo.text, opts)
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
          setUsedEcl(defaultEcl);
        }
      })
      .catch(() =>
        QRCode.toDataURL(qrInfo.text, { ...opts, errorCorrectionLevel: 'L' }).then((url) => {
          if (!cancelled) {
            setQrDataUrl(url);
            setUsedEcl('L');
          }
        })
      )
      .catch((err) => {
        console.error('User assets QR generation error:', err);
        if (!cancelled) setQrError(err?.message || 'Failed to generate QR code.');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, qrInfo.text, qrInfo.errorCorrectionLevel]);

  if (!isOpen) return null;

  const userDisplay = empCode ? `${employeeName || 'Employee'} (${empCode})` : employeeName || 'Employee';

  const handleCopy = async () => {
    if (!qrInfo.text) return;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(qrInfo.text);
        ok = true;
      }
    } catch {
      // Fallback below
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = qrInfo.text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
    if (ok) {
      setCopied(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `Vitromed_UserQR_${toSafeFileName(empCode || employeeName)}.png`;
    a.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div
      className="modal-overlay print-modal-overlay user-assets-qr-overlay"
      style={{ zIndex: 1300 }}
      onClick={onClose}
    >
      <style>{`
        @media print {
          @page {
            size: auto;
            margin: 10mm;
          }
          body, html, #root {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .app-main-layout,
          .no-print,
          .modal-overlay:not(.user-assets-qr-overlay) {
            display: none !important;
          }
          .user-assets-qr-overlay {
            position: static !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
            inset: auto !important;
            width: 100% !important;
            height: auto !important;
          }
          .user-assets-qr-overlay .modal-content,
          .user-assets-qr-overlay .modal-body {
            max-width: none !important;
            max-height: none !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
          }
          .user-assets-qr-card {
            border: 2px solid #000000 !important;
            margin: 0 auto !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '720px',
          width: '95vw',
          maxHeight: 'calc(100vh - 2.5rem)',
          margin: 'auto',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          className="modal-header no-print"
          style={{
            padding: '0.95rem 1.25rem',
            borderBottom: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-surface-raised)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'rgba(2, 132, 199, 0.12)',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <QrCode size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                {employeeName || 'Employee'} — Assigned Assets QR
              </h2>
              <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', margin: 0 }}>
                {assets.length} assigned {assets.length === 1 ? 'asset' : 'assets'} • Offline plain-text QR ({qrInfo.levelLabel})
              </p>
            </div>
          </div>

          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon btn-xs" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div
          className="modal-body"
          style={{
            padding: '1.1rem 1.25rem',
            overflowY: 'auto',
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          {/* Size Controls */}
          <div
            className="no-print"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.55rem 1rem',
              padding: '0.6rem 0.85rem',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-surface-raised)',
              border: '1px solid var(--border-default)',
              fontSize: '0.72rem',
            }}
          >
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>VITROMED LOGO:</span>
              <input
                type="range"
                min={14}
                max={36}
                step={1}
                value={headerLogoHeight}
                onChange={(e) => setHeaderLogoHeight(Number(e.target.value))}
                style={{ width: '90px' }}
              />
              <span style={{ minWidth: '34px', fontFamily: 'monospace', fontWeight: 700 }}>{headerLogoHeight}px</span>
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>QR SIZE:</span>
              <input
                type="range"
                min={160}
                max={420}
                step={10}
                value={qrDisplaySize}
                onChange={(e) => setQrDisplaySize(Number(e.target.value))}
                style={{ width: '100px' }}
              />
              <span style={{ minWidth: '38px', fontFamily: 'monospace', fontWeight: 700 }}>{qrDisplaySize}px</span>
            </label>
          </div>

          {qrInfo.truncated && (
            <div
              className="no-print"
              style={{
                padding: '0.45rem 0.7rem',
                borderRadius: '6px',
                backgroundColor: 'var(--status-pending-bg)',
                border: '1px solid var(--status-pending-border)',
                color: 'var(--status-pending-text)',
                fontSize: '0.72rem',
              }}
            >
              QR max capacity reached — showing {qrInfo.packedCount} of {qrInfo.totalCount} assigned assets.
            </div>
          )}

          {qrError && (
            <div
              className="no-print"
              style={{
                padding: '0.6rem 0.8rem',
                borderRadius: '6px',
                backgroundColor: 'var(--status-lost-bg)',
                border: '1px solid var(--status-lost-border)',
                color: 'var(--status-lost-text)',
                fontSize: '0.76rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <AlertCircle size={15} />
              <span>{qrError}</span>
            </div>
          )}

          {/* Side-by-side QR Card & Offline Text Preview */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '0.9rem',
              alignItems: 'stretch',
            }}
          >
            {/* Printable QR Card */}
            <div
              className="user-assets-qr-card"
              style={{
                backgroundColor: '#ffffff',
                color: '#0f172a',
                borderRadius: '10px',
                border: '1.5px solid #cbd5e1',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <img
                src={logo}
                alt="Vitromed"
                style={{ height: `${headerLogoHeight}px`, width: 'auto', objectFit: 'contain' }}
              />
              <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#0f172a', textAlign: 'center' }}>
                {userDisplay}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: '#0284c7',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                <Smartphone size={13} />
                <span>Scan With Phone Camera</span>
              </div>

              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Assigned Assets QR for ${userDisplay}`}
                  style={{
                    width: `min(${qrDisplaySize}px, 100%)`,
                    height: 'auto',
                    aspectRatio: '1 / 1',
                    objectFit: 'contain',
                    imageRendering: 'pixelated',
                    border: '1px solid #e2e8f0',
                    borderRadius: '4px',
                    padding: '2px',
                    backgroundColor: '#ffffff',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: `min(${qrDisplaySize}px, 100%)`,
                    aspectRatio: '1 / 1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #e2e8f0',
                    borderRadius: '4px',
                    color: '#64748b',
                    fontSize: '0.78rem',
                  }}
                >
                  {qrError ? 'Error' : 'Generating QR...'}
                </div>
              )}

              <div style={{ fontSize: '0.68rem', color: '#475569', textAlign: 'center' }}>
                <strong>{qrInfo.assetCount}</strong> {qrInfo.assetCount === 1 ? 'asset' : 'assets'} • {qrInfo.byteLength} bytes • ECL {usedEcl}
              </div>

              <div className="no-print" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.2rem' }}>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!qrDataUrl}
                  className="btn btn-outline btn-xs"
                  style={{ color: '#0f172a', borderColor: '#cbd5e1', backgroundColor: '#f8fafc' }}
                >
                  <Download size={12} />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn btn-outline btn-xs"
                  style={{ color: '#0f172a', borderColor: '#cbd5e1', backgroundColor: '#f8fafc' }}
                >
                  {copied ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
              </div>
            </div>

            {/* Encoded Text Preview */}
            <div
              className="no-print"
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '10px',
                border: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface-raised)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '0.55rem 0.8rem',
                  borderBottom: '1px solid var(--border-default)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                <span>Offline Text Shown On Phone</span>
                <span style={{ fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {qrInfo.byteLength} B
                </span>
              </div>
              <pre
                style={{
                  margin: 0,
                  padding: '0.7rem 0.8rem',
                  fontSize: '0.7rem',
                  lineHeight: 1.45,
                  fontFamily: 'var(--font-mono, monospace)',
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowY: 'auto',
                  maxHeight: '320px',
                  flex: 1,
                }}
              >
                {qrInfo.text}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="modal-footer no-print"
          style={{
            padding: '0.8rem 1.25rem',
            borderTop: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-surface-raised)',
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
            100% Offline Plain-Text QR • Phone Camera Compatible
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-outline btn-sm">
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={!qrDataUrl}
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700 }}
            >
              <Printer size={14} />
              <span>Print QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
