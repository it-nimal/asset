import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  QrCode,
  Smartphone,
  Printer,
  Download,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  AlertCircle,
} from 'lucide-react';
import QRCode from 'qrcode';
import {
  QR_DENSITY_PRESETS,
  buildInventoryQrChunks,
  summarizeAssetCounts,
} from '../../utils/inventoryQr';

export default function InventoryQrModal({
  isOpen,
  onClose,
  filteredAssets = [],
  selectedAssets = [],
  allAssets = [],
  filterSummary = 'All Inventory',
  initialScope = 'auto', // 'auto' | 'selected' | 'filtered'
}) {
  const hasSelection = selectedAssets.length > 0;
  const [scope, setScope] = useState(() => {
    if (initialScope === 'selected' && hasSelection) return 'selected';
    if (initialScope === 'filtered') return 'filtered';
    return hasSelection ? 'selected' : 'filtered';
  });

  const [includeCore, setIncludeCore] = useState(true);
  const [includeCustody, setIncludeCustody] = useState(true);
  const [includeSpecs, setIncludeSpecs] = useState(true);
  const [includeWarrantyPo, setIncludeWarrantyPo] = useState(true);
  const [compact, setCompact] = useState(false);
  const [density, setDensity] = useState('phone');
  const [viewMode, setViewMode] = useState('single'); // 'single' | 'all'
  const [activeIndex, setActiveIndex] = useState(0);
  const [qrUrls, setQrUrls] = useState([]);
  const [qrError, setQrError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Keep scope valid if modal opens with/without selection
  useEffect(() => {
    if (!isOpen) return;
    if (initialScope === 'selected' && selectedAssets.length > 0) {
      setScope('selected');
    } else if (initialScope === 'filtered') {
      setScope('filtered');
    } else {
      setScope(selectedAssets.length > 0 ? 'selected' : 'filtered');
    }
    setActiveIndex(0);
  }, [isOpen, initialScope, selectedAssets.length]);

  const targetAssets = useMemo(() => {
    if (scope === 'selected' && selectedAssets.length > 0) return selectedAssets;
    return filteredAssets;
  }, [scope, selectedAssets, filteredAssets]);

  const effectiveFilterSummary = useMemo(() => {
    if (scope === 'selected' && selectedAssets.length > 0) {
      return `Selected (${selectedAssets.length}) from ${filterSummary || 'Inventory'}`;
    }
    return filterSummary || 'All Inventory';
  }, [scope, selectedAssets.length, filterSummary]);

  const counts = useMemo(() => summarizeAssetCounts(targetAssets), [targetAssets]);

  const chunks = useMemo(() => {
    return buildInventoryQrChunks({
      assets: targetAssets,
      allAssets: allAssets.length > 0 ? allAssets : targetAssets,
      filterSummary: effectiveFilterSummary,
      options: {
        includeCore,
        includeCustody,
        includeSpecs,
        includeWarrantyPo,
        compact,
      },
      density,
    });
  }, [
    targetAssets,
    allAssets,
    effectiveFilterSummary,
    includeCore,
    includeCustody,
    includeSpecs,
    includeWarrantyPo,
    compact,
    density,
  ]);

  useEffect(() => {
    if (activeIndex >= chunks.length) {
      setActiveIndex(0);
    }
  }, [chunks.length, activeIndex]);

  // Generate QR PNG data URLs for all chunks
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setQrError('');

    Promise.all(
      chunks.map((chunk) =>
        QRCode.toDataURL(chunk.text, {
          width: 420,
          margin: 2,
          errorCorrectionLevel: chunk.errorCorrectionLevel || 'M',
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
        })
      )
    )
      .then((urls) => {
        if (!cancelled) setQrUrls(urls);
      })
      .catch((err) => {
        console.error('Inventory QR generation error:', err);
        if (!cancelled) {
          setQrUrls([]);
          setQrError(err?.message || 'Failed to encode QR code.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, chunks]);

  if (!isOpen) return null;

  const activeChunk = chunks[activeIndex] || chunks[0];
  const activeQrUrl = qrUrls[activeIndex] || '';

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleDownloadPng = (url, partNum, totalParts) => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    const suffix = totalParts > 1 ? `_Part_${partNum}_of_${totalParts}` : '';
    a.download = `Vitromed_Inventory_QR_${targetAssets.length}Assets${suffix}.png`;
    a.click();
  };

  const handleDownloadAllPngs = () => {
    qrUrls.forEach((url, idx) => {
      setTimeout(() => {
        handleDownloadPng(url, idx + 1, qrUrls.length);
      }, idx * 180);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay print-modal-overlay" onClick={onClose}>
      <style>{`
        @media print {
          @page {
            size: auto;
            margin: 12mm;
          }
          body, html, #root {
            background: #ffffff !important;
            color: #000000 !important;
          }
          .app-main-layout,
          .no-print {
            display: none !important;
          }
          .inventory-qr-print-grid {
            display: grid !important;
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) !important;
            gap: 16px !important;
          }
          .inventory-qr-print-card {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            border: 1.5px solid #0f172a !important;
            background: #ffffff !important;
            color: #0f172a !important;
          }
        }
      `}</style>

      <div
        className="modal-content print-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '940px',
          width: '96vw',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          className="modal-header no-print"
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            backgroundColor: 'var(--bg-surface-raised)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: 'rgba(2, 132, 199, 0.14)',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <QrCode size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Offline Phone-Scannable Inventory QR
              </h2>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: 0 }}>
                Embeds asset count & full details directly in QR text • Scan with any phone camera (no internet/app needed)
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
            display: 'flex',
            flexDirection: 'column',
            gap: '0.95rem',
          }}
        >
          {/* Summary Banner (visible in both screen and print) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.65rem',
              padding: '0.75rem 0.95rem',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-surface-raised)',
              border: '1px solid var(--border-default)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Total Assets in QR: <span style={{ color: '#0284c7' }}>{counts.total}</span>
                {chunks.length > 1 && (
                  <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                    ({chunks.length} QR codes auto-split for phone camera readability)
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Scope: <strong>{effectiveFilterSummary}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', fontSize: '0.7rem', fontWeight: 700 }}>
              <span style={{ padding: '0.2rem 0.5rem', borderRadius: '999px', backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#a78bfa' }}>
                Assigned: {counts.assigned}
              </span>
              <span style={{ padding: '0.2rem 0.5rem', borderRadius: '999px', backgroundColor: 'rgba(16, 185, 129, 0.14)', color: '#34d399' }}>
                Available: {counts.available}
              </span>
              <span style={{ padding: '0.2rem 0.5rem', borderRadius: '999px', backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#fbbf24' }}>
                Maint/QC: {counts.maintenance}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div
            className="no-print"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
              padding: '0.75rem 0.95rem',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle, var(--border-default))',
            }}
          >
            {/* Scope + Layout + Density */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem' }}>
              {hasSelection && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>SOURCE:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setScope('selected');
                      setActiveIndex(0);
                    }}
                    className={scope === 'selected' ? 'btn btn-primary btn-xs' : 'btn btn-outline btn-xs'}
                  >
                    Selected ({selectedAssets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScope('filtered');
                      setActiveIndex(0);
                    }}
                    className={scope === 'filtered' ? 'btn btn-primary btn-xs' : 'btn btn-outline btn-xs'}
                  >
                    All Filtered ({filteredAssets.length})
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>FORMAT:</span>
                <button
                  type="button"
                  onClick={() => setCompact(false)}
                  className={!compact ? 'btn btn-primary btn-xs' : 'btn btn-outline btn-xs'}
                >
                  Full Details
                </button>
                <button
                  type="button"
                  onClick={() => setCompact(true)}
                  className={compact ? 'btn btn-primary btn-xs' : 'btn btn-outline btn-xs'}
                >
                  Compact (More/QR)
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>DENSITY:</span>
                <select
                  value={density}
                  onChange={(e) => setDensity(e.target.value)}
                  className="form-select"
                  style={{ padding: '0.2rem 1.6rem 0.2rem 0.5rem', fontSize: '0.74rem', width: 'auto' }}
                >
                  {Object.values(QR_DENSITY_PRESETS).map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Detail Field Toggles */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>INCLUDE INFO:</span>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={includeCore} onChange={(e) => setIncludeCore(e.target.checked)} />
                <span>Tag, Model, S/N, Status</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={includeCustody} onChange={(e) => setIncludeCustody(e.target.checked)} />
                <span>Employee, Dept & Plant</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', opacity: compact ? 0.5 : 1 }}>
                <input
                  type="checkbox"
                  checked={includeSpecs}
                  disabled={compact}
                  onChange={(e) => setIncludeSpecs(e.target.checked)}
                />
                <span>Specs & Peripherals</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={includeWarrantyPo} onChange={(e) => setIncludeWarrantyPo(e.target.checked)} />
                <span>Warranty & PO/Vendor</span>
              </label>
            </div>
          </div>

          {qrError && (
            <div
              className="no-print"
              style={{
                padding: '0.65rem 0.9rem',
                borderRadius: '6px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#ef4444',
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <AlertCircle size={15} />
              <span>{qrError}</span>
            </div>
          )}

          {/* Multi-QR Navigation Bar */}
          {chunks.length > 1 && (
            <div
              className="no-print"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="btn btn-outline btn-xs"
                >
                  <ChevronLeft size={14} />
                </button>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-primary)', padding: '0 0.3rem' }}>
                  QR {activeIndex + 1} of {chunks.length} (Assets #{activeChunk.startNum}–#{activeChunk.endNum})
                </span>
                <button
                  type="button"
                  disabled={activeIndex >= chunks.length - 1}
                  onClick={() => setActiveIndex((i) => Math.min(chunks.length - 1, i + 1))}
                  className="btn btn-outline btn-xs"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'single' ? 'all' : 'single'))}
                className="btn btn-outline btn-xs"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Layers size={13} />
                <span>{viewMode === 'single' ? `Show All ${chunks.length} QRs` : 'Single QR Preview'}</span>
              </button>
            </div>
          )}

          {/* QR Display: Single Preview with Text Side-by-Side OR All QR Cards Grid */}
          {viewMode === 'single' ? (
            <div
              className="no-print"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1rem',
                alignItems: 'stretch',
              }}
            >
              {/* QR Card */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  borderRadius: '10px',
                  border: '2px solid #cbd5e1',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', fontWeight: 800, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <Smartphone size={14} />
                  <span>Scan With Phone Camera</span>
                </div>

                {activeQrUrl ? (
                  <img
                    src={activeQrUrl}
                    alt={`Inventory QR ${activeChunk.partIndex} of ${activeChunk.totalParts}`}
                    style={{
                      width: '280px',
                      height: '280px',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      backgroundColor: '#ffffff',
                    }}
                  />
                ) : (
                  <div style={{ width: '280px', height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '0.8rem' }}>
                    Generating QR...
                  </div>
                )}

                <div style={{ textAlign: 'center', fontSize: '0.74rem', color: '#334155' }}>
                  <strong>
                    {activeChunk.totalParts > 1
                      ? `Part ${activeChunk.partIndex}/${activeChunk.totalParts} • `
                      : ''}
                    {activeChunk.assetCount} {activeChunk.assetCount === 1 ? 'asset' : 'assets'} in this QR
                  </strong>
                  <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '2px' }}>
                    {activeChunk.byteLength} bytes • ECL {activeChunk.errorCorrectionLevel}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(activeQrUrl, activeChunk.partIndex, activeChunk.totalParts)}
                    disabled={!activeQrUrl}
                    className="btn btn-outline btn-xs"
                    style={{ color: '#0f172a', borderColor: '#cbd5e1', backgroundColor: '#f8fafc' }}
                  >
                    <Download size={13} />
                    <span>Download PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeChunk.text, 'active')}
                    className="btn btn-outline btn-xs"
                    style={{ color: '#0f172a', borderColor: '#cbd5e1', backgroundColor: '#f8fafc' }}
                  >
                    {copiedKey === 'active' ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
                    <span>{copiedKey === 'active' ? 'Copied' : 'Copy QR Text'}</span>
                  </button>
                </div>
              </div>

              {/* Plain-Text Payload Preview */}
              <div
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
                    padding: '0.6rem 0.85rem',
                    borderBottom: '1px solid var(--border-default)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>Offline Text Shown On Phone</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {activeChunk.byteLength} bytes
                  </span>
                </div>
                <pre
                  style={{
                    margin: 0,
                    padding: '0.75rem 0.85rem',
                    fontSize: '0.72rem',
                    lineHeight: 1.45,
                    fontFamily: 'var(--font-mono, monospace)',
                    color: 'var(--text-secondary)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    overflowY: 'auto',
                    maxHeight: '340px',
                    flex: 1,
                  }}
                >
                  {activeChunk.text}
                </pre>
              </div>
            </div>
          ) : null}

          {/* Printable / All-Cards Grid (always rendered for print; visible on screen when viewMode === 'all') */}
          <div
            className={`inventory-qr-print-grid ${viewMode === 'single' ? 'print-only-grid' : ''}`}
            style={{
              display: viewMode === 'all' ? 'grid' : 'none',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '0.85rem',
            }}
          >
            {chunks.map((chunk, idx) => (
              <div
                key={chunk.partIndex}
                className="inventory-qr-print-card"
                style={{
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#0284c7' }}>
                  {chunk.totalParts > 1 ? `QR ${chunk.partIndex} / ${chunk.totalParts}` : 'INVENTORY QR'} • Assets #{chunk.startNum}–#{chunk.endNum}
                </div>
                {qrUrls[idx] && (
                  <img
                    src={qrUrls[idx]}
                    alt={`Inventory QR Part ${chunk.partIndex}`}
                    style={{ width: '220px', height: '220px', objectFit: 'contain' }}
                  />
                )}
                <div style={{ fontSize: '0.68rem', color: '#475569', textAlign: 'center' }}>
                  Total: {counts.total} • This QR: {chunk.assetCount} ({chunk.byteLength} B)
                </div>
                <div className="no-print" style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(qrUrls[idx], chunk.partIndex, chunk.totalParts)}
                    className="btn btn-outline btn-xs"
                    style={{ color: '#0f172a', borderColor: '#cbd5e1' }}
                  >
                    <Download size={12} />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(chunk.text, `part-${chunk.partIndex}`)}
                    className="btn btn-outline btn-xs"
                    style={{ color: '#0f172a', borderColor: '#cbd5e1' }}
                  >
                    {copiedKey === `part-${chunk.partIndex}` ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                    <span>Text</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <style>{`
            @media print {
              .print-only-grid {
                display: grid !important;
              }
            }
          `}</style>
        </div>

        {/* Footer */}
        <div
          className="modal-footer no-print"
          style={{
            padding: '0.85rem 1.25rem',
            borderTop: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            backgroundColor: 'var(--bg-surface-raised)',
          }}
        >
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            100% Offline Plain-Text QR • Phone Camera Compatible
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {chunks.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadAllPngs}
                disabled={qrUrls.length === 0}
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Download size={14} />
                <span>Download All ({chunks.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              disabled={qrUrls.length === 0}
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700 }}
            >
              <Printer size={14} />
              <span>Print QR {chunks.length > 1 ? `Sheet (${chunks.length})` : ''}</span>
            </button>
            <button type="button" onClick={onClose} className="btn btn-outline btn-sm">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
