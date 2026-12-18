import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Printer,
  Barcode,
  QrCode,
  Check,
  Copy,
  Download,
} from 'lucide-react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import logo from '../photos/VitromedLogo.png';
import {
  buildCompactAssetQrText,
  buildSingleAssetQrText,
  buildUserAssetsOnlyQrText,
  getUserAssignedAssetsForAsset,
} from '../../utils/inventoryQr';

export default function AssetLabelModal({ asset, allAssets = [], onClose }) {
  // 'barcode' (Default 1D Barcode) | 'qr' (2D QR Code)
  const [codeType, setCodeType] = useState('barcode');
  // 'tag' (Asset Tag) | 'sn' (Hardware S/N)
  const [barcodeSource, setBarcodeSource] = useState('tag');
  // 'compact' (Fast-scanning sticker QR) | 'full' (All specs & warranty QR)
  const [qrMode, setQrMode] = useState('compact');
  // 'standard' (2.25" × 1.25") | 'wide' (3.5" × 2") | 'mini' (2" × 0.8")
  const [labelSize, setLabelSize] = useState('standard');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');
  const [copied, setCopied] = useState(false);

  const barcodeSvgRef = useRef(null);
  const printAreaRef = useRef(null);

  const assetTag = asset?.assetNo || asset?.assetTag || 'NO-TAG';
  const serialNo = asset?.sr || asset?.serialNumber || 'N/A';
  const modelName =
    [asset?.make, asset?.model].filter(Boolean).join(' ') ||
    asset?.model ||
    asset?.assetName ||
    asset?.deviceType ||
    asset?.category ||
    'Hardware Asset';
  const department =
    asset?.department || asset?.dept || (asset?.currentAssignment && asset?.currentAssignment.department) || '';
  const custodian =
    asset?.userName || (asset?.currentAssignment && asset?.currentAssignment.employeeName) || '';

  const barcodeValue = barcodeSource === 'sn' && serialNo !== 'N/A' ? serialNo : assetTag;

  const userAssignedAssets = useMemo(
    () => (asset ? getUserAssignedAssetsForAsset(asset, allAssets) : []),
    [asset, allAssets]
  );

  // Default to user_assets when asset is assigned to a user so scanning shows all their assigned assets
  useEffect(() => {
    if (!asset) return;
    if (userAssignedAssets.length > 0 && custodian && custodian !== 'Unassigned') {
      setQrMode('user_assets');
    } else {
      setQrMode('compact');
    }
  }, [asset, userAssignedAssets.length, custodian]);

  const qrPayload = useMemo(() => {
    if (!asset) return '';
    if (qrMode === 'user_assets' && userAssignedAssets.length > 0) {
      return buildUserAssetsOnlyQrText({
        userName: custodian,
        empCode: asset?.empCode || asset?.currentAssignment?.empCode || '',
        assets: userAssignedAssets,
      }).text;
    }
    return qrMode === 'full'
      ? buildSingleAssetQrText(asset, allAssets)
      : buildCompactAssetQrText(asset, allAssets);
  }, [asset, allAssets, qrMode, userAssignedAssets, custodian]);

  // 1. Render 1D Barcode (Code 128)
  useEffect(() => {
    if (!asset || codeType !== 'barcode') return;
    if (barcodeSvgRef.current && barcodeValue) {
      try {
        JsBarcode(barcodeSvgRef.current, barcodeValue, {
          format: 'CODE128',
          width: labelSize === 'mini' ? 1.35 : labelSize === 'wide' ? 1.9 : 1.6,
          height: labelSize === 'mini' ? 28 : labelSize === 'wide' ? 48 : 36,
          displayValue: true,
          font: 'monospace',
          fontSize: labelSize === 'mini' ? 9 : labelSize === 'wide' ? 11 : 10,
          textMargin: 2,
          margin: 0,
          lineColor: '#000000',
          background: 'transparent',
        });
      } catch (err) {
        console.error('Barcode rendering error:', err);
      }
    }
  }, [asset, barcodeValue, labelSize, codeType]);

  // 2. Render 2D QR Code as secondary option (offline phone-readable plain text)
  useEffect(() => {
    if (!asset || codeType !== 'qr') return;
    let cancelled = false;
    setQrDataUrl('');
    setQrError('');

    const opts = {
      scale: 6,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    };

    QRCode.toDataURL(qrPayload, opts)
      .catch(() => QRCode.toDataURL(qrPayload, { ...opts, errorCorrectionLevel: 'L' }))
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR Generation failed:', err);
        if (!cancelled) setQrError(err?.message || 'Failed to generate QR code');
      });

    return () => {
      cancelled = true;
    };
  }, [asset, codeType, qrPayload]);

  if (!asset) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyTag = async () => {
    const textToCopy = codeType === 'qr' ? qrPayload : barcodeValue;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = textToCopy;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    if (codeType === 'barcode') {
      const canvas = document.createElement('canvas');
      try {
        JsBarcode(canvas, barcodeValue, {
          format: 'CODE128',
          width: 2.4,
          height: 64,
          displayValue: true,
          font: 'monospace',
          fontSize: 13,
          textMargin: 3,
          margin: 10,
          lineColor: '#000000',
          background: '#ffffff',
        });
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `Barcode_${barcodeValue.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
        a.click();
      } catch (err) {
        console.error('Barcode download error:', err);
      }
    } else {
      if (!qrDataUrl) return;
      const a = document.createElement('a');
      a.href = qrDataUrl;
      a.download = `QR_${assetTag.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
      a.click();
    }
  };

  return createPortal(
    <div
      className="modal-overlay asset-label-modal-overlay print-modal-overlay"
      style={{ zIndex: 1300 }}
      onClick={onClose}
    >
      <style>{`
        @media print {
          @page {
            size: auto;
            margin: 0;
          }

          body, html, #root {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Hide all application chrome, parent modals, and screen elements */
          .app-main-layout,
          .no-print,
          .modal-overlay:not(.asset-label-modal-overlay),
          .sidebar,
          .app-header,
          .toast-container,
          .modal-header,
          .label-controls-bar,
          .print-instructions-tip,
          .modal-footer,
          .modal-close-btn {
            display: none !important;
          }

          .modal-overlay.asset-label-modal-overlay {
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

          .modal-dialog.print-modal-dialog,
          .modal-body.print-modal-body,
          .sticker-preview-wrapper {
            padding: 0 !important;
            margin: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            border: none !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
          }

          .asset-physical-sticker {
            box-shadow: none !important;
            border: 2px solid #000000 !important;
            margin: 0 auto !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div
        className="modal-dialog print-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '580px',
          width: '95vw',
          backgroundColor: 'var(--bg-surface, #ffffff)',
          borderRadius: '12px',
          border: '1px solid var(--border-default, #cbd5e1)',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Modal Header */}
        <div
          className="modal-header no-print"
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--border-default, #e2e8f0)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-surface-raised, #f8fafc)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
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
              }}
            >
              {codeType === 'qr' ? <QrCode size={22} /> : <Barcode size={22} />}
            </div>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                {codeType === 'qr' ? 'Print Asset QR Code Sticker' : 'Print Asset Barcode Tag Sticker'}
              </h2>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: 0 }}>
                {codeType === 'qr' ? '2D Phone-Scannable QR' : '1D Code 128 Laser Barcode'} • #{assetTag} • {modelName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-icon btn-xs"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div
          className="modal-body print-modal-body"
          style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
        >
          {/* Controls Bar 1: Code Format & Source */}
          <div
            className="label-controls-bar no-print"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.65rem',
              backgroundColor: 'var(--bg-surface-raised, #f8fafc)',
              padding: '0.55rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle, #e2e8f0)',
            }}
          >
            {/* Format: 1D Barcode vs 2D QR */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                }}
              >
                Type:
              </span>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button
                  type="button"
                  style={{
                    padding: '0.22rem 0.55rem',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    borderRadius: '4px',
                    border: codeType === 'barcode' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                    backgroundColor: codeType === 'barcode' ? '#0284c7' : 'var(--bg-surface)',
                    color: codeType === 'barcode' ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                  onClick={() => setCodeType('barcode')}
                >
                  <Barcode size={13} />
                  <span>1D Barcode</span>
                </button>
                <button
                  type="button"
                  style={{
                    padding: '0.22rem 0.55rem',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    borderRadius: '4px',
                    border: codeType === 'qr' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                    backgroundColor: codeType === 'qr' ? '#0284c7' : 'var(--bg-surface)',
                    color: codeType === 'qr' ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                  onClick={() => setCodeType('qr')}
                >
                  <QrCode size={13} />
                  <span>2D QR Code</span>
                </button>
              </div>
            </div>

            {/* Source: Asset Tag vs Serial Number (Barcode) OR Compact vs Full Info (QR) */}
            {codeType === 'barcode' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  Encodes:
                </span>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button
                    type="button"
                    style={{
                      padding: '0.22rem 0.5rem',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      borderRadius: '4px',
                      border: barcodeSource === 'tag' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                      backgroundColor: barcodeSource === 'tag' ? 'rgba(2, 132, 199, 0.12)' : 'var(--bg-surface)',
                      color: barcodeSource === 'tag' ? '#0284c7' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                    onClick={() => setBarcodeSource('tag')}
                  >
                    Tag (#{assetTag})
                  </button>
                  {serialNo !== 'N/A' && (
                    <button
                      type="button"
                      style={{
                        padding: '0.22rem 0.5rem',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        borderRadius: '4px',
                        border: barcodeSource === 'sn' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                        backgroundColor: barcodeSource === 'sn' ? 'rgba(2, 132, 199, 0.12)' : 'var(--bg-surface)',
                        color: barcodeSource === 'sn' ? '#0284c7' : 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                      onClick={() => setBarcodeSource('sn')}
                    >
                      S/N ({serialNo})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  QR Data:
                </span>
                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                  {userAssignedAssets.length > 0 && custodian && custodian !== 'Unassigned' && (
                    <button
                      type="button"
                      style={{
                        padding: '0.22rem 0.5rem',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        borderRadius: '4px',
                        border: qrMode === 'user_assets' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                        backgroundColor: qrMode === 'user_assets' ? 'rgba(2, 132, 199, 0.12)' : 'var(--bg-surface)',
                        color: qrMode === 'user_assets' ? '#0284c7' : 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                      onClick={() => setQrMode('user_assets')}
                      title={`List only all ${userAssignedAssets.length} assets assigned to ${custodian} in 1 offline QR`}
                    >
                      User Assets ({userAssignedAssets.length})
                    </button>
                  )}
                  <button
                    type="button"
                    style={{
                      padding: '0.22rem 0.5rem',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      borderRadius: '4px',
                      border: qrMode === 'compact' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                      backgroundColor: qrMode === 'compact' ? 'rgba(2, 132, 199, 0.12)' : 'var(--bg-surface)',
                      color: qrMode === 'compact' ? '#0284c7' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                    onClick={() => setQrMode('compact')}
                    title="Crisp low-density QR for easy scanning on small stickers"
                  >
                    This Asset
                  </button>
                  <button
                    type="button"
                    style={{
                      padding: '0.22rem 0.5rem',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      borderRadius: '4px',
                      border: qrMode === 'full' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                      backgroundColor: qrMode === 'full' ? 'rgba(2, 132, 199, 0.12)' : 'var(--bg-surface)',
                      color: qrMode === 'full' ? '#0284c7' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                    onClick={() => setQrMode('full')}
                    title="Includes full specs, peripherals, warranty, and PO details"
                  >
                    Full Info
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Controls Bar 2: Size & Actions */}
          <div
            className="label-controls-bar no-print"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.65rem',
              backgroundColor: 'var(--bg-surface-raised, #f8fafc)',
              padding: '0.55rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle, #e2e8f0)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                }}
              >
                Size:
              </span>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button
                  type="button"
                  style={{
                    padding: '0.22rem 0.55rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    borderRadius: '4px',
                    border: labelSize === 'standard' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                    backgroundColor: labelSize === 'standard' ? '#0284c7' : 'var(--bg-surface)',
                    color: labelSize === 'standard' ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                  onClick={() => setLabelSize('standard')}
                >
                  Standard (2.25" × 1.25")
                </button>
                <button
                  type="button"
                  style={{
                    padding: '0.22rem 0.55rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    borderRadius: '4px',
                    border: labelSize === 'wide' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                    backgroundColor: labelSize === 'wide' ? '#0284c7' : 'var(--bg-surface)',
                    color: labelSize === 'wide' ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                  onClick={() => setLabelSize('wide')}
                >
                  Wide (3.5" × 2")
                </button>
                <button
                  type="button"
                  style={{
                    padding: '0.22rem 0.55rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    borderRadius: '4px',
                    border: labelSize === 'mini' ? '1px solid #0284c7' : '1px solid var(--border-default)',
                    backgroundColor: labelSize === 'mini' ? '#0284c7' : 'var(--bg-surface)',
                    color: labelSize === 'mini' ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                  onClick={() => setLabelSize('mini')}
                >
                  Mini (2" × 0.8")
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={handleCopyTag}
                className="btn btn-outline btn-xs"
                title={codeType === 'qr' ? 'Copy Encoded QR Text to Clipboard' : 'Copy Encoded Value to Clipboard'}
                style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
              >
                {copied ? <Check size={12} style={{ color: '#10b981' }} /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : codeType === 'qr' ? 'Copy QR Text' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCode}
                disabled={codeType === 'qr' && !qrDataUrl}
                className="btn btn-outline btn-xs"
                title={`Download high-resolution ${codeType === 'barcode' ? 'Barcode' : 'QR Code'} PNG`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
              >
                <Download size={12} />
                <span>{codeType === 'barcode' ? 'Barcode PNG' : 'QR PNG'}</span>
              </button>
            </div>
          </div>

          {/* Sticker Live Preview Box */}
          <div
            className="sticker-preview-wrapper"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '1.25rem',
              backgroundColor: '#f1f5f9',
              borderRadius: '8px',
              border: '1px dashed #cbd5e1',
              minHeight: '210px',
            }}
          >
            <div
              ref={printAreaRef}
              id="printable-asset-tag"
              className={`asset-physical-sticker label-size-${labelSize}`}
              style={{
                width: labelSize === 'wide' ? '370px' : labelSize === 'mini' ? '250px' : '310px',
                minHeight: labelSize === 'wide' ? '195px' : labelSize === 'mini' ? '105px' : '150px',
                backgroundColor: '#ffffff',
                border: '1.5px solid #0f172a',
                borderRadius: '6px',
                padding: labelSize === 'mini' ? '5px 8px' : '8px 12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                color: '#0f172a',
              }}
            >
              {/* Header inside sticker */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid #0f172a',
                  paddingBottom: '3px',
                  marginBottom: '3px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <img
                    src={logo}
                    alt="Vitromed"
                    style={{
                      height: labelSize === 'mini' ? '13px' : '16px',
                      width: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                  <span
                    style={{
                      fontSize: labelSize === 'mini' ? '0.58rem' : '0.68rem',
                      fontWeight: 900,
                      letterSpacing: '0.02em',
                      color: '#0f172a',
                    }}
                  >
                    VITROMED HEALTHCARE
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '0.52rem',
                    fontWeight: 800,
                    color: '#0284c7',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  IT ASSET
                </span>
              </div>

              {/* Body: Barcode or QR Code Mode */}
              {codeType === 'barcode' ? (
                /* 1D BARCODE LAYOUT (Universal Scanner Standard) */
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, justifyContent: 'center' }}>
                  {/* Center Horizontal Barcode */}
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      padding: '2px 0',
                    }}
                  >
                    <svg
                      ref={barcodeSvgRef}
                      style={{
                        maxWidth: '100%',
                        height: 'auto',
                        display: 'block',
                      }}
                    />
                  </div>

                  {/* Metadata line below barcode */}
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: labelSize === 'mini' ? '0.52rem' : '0.62rem',
                      color: '#334155',
                      marginTop: '2px',
                      borderTop: '1px dashed #e2e8f0',
                      paddingTop: '3px',
                    }}
                  >
                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '60%' }}>
                      <strong>S/N:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{serialNo}</span>
                    </div>
                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '40%', textAlign: 'right' }}>
                      {department || custodian || modelName}
                    </div>
                  </div>

                  {labelSize === 'wide' && (
                    <div
                      style={{
                        width: '100%',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '2px 8px',
                        fontSize: '0.6rem',
                        color: '#475569',
                        marginTop: '3px',
                      }}
                    >
                      <div><strong>Model:</strong> {modelName}</div>
                      <div><strong>Custodian:</strong> {custodian || 'Unassigned'}</div>
                      <div><strong>Facility:</strong> {asset.plant || 'Vitromed'}</div>
                      <div><strong>Status:</strong> {asset.status || 'Active'}</div>
                    </div>
                  )}
                </div>
              ) : (
                /* 2D QR CODE LAYOUT */
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flex: 1 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: labelSize === 'wide' ? '1.05rem' : labelSize === 'mini' ? '0.78rem' : '0.92rem',
                        fontWeight: 900,
                        fontFamily: 'monospace',
                        color: '#0284c7',
                        letterSpacing: '-0.02em',
                        lineHeight: 1.1,
                      }}
                    >
                      #{assetTag}
                    </div>

                    <div style={{ fontSize: labelSize === 'mini' ? '0.55rem' : '0.64rem', color: '#334155', display: 'flex', gap: '3px' }}>
                      <strong>S/N:</strong>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{serialNo}</span>
                    </div>

                    <div style={{ fontSize: labelSize === 'mini' ? '0.55rem' : '0.64rem', color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <strong>Model:</strong> {modelName}
                    </div>

                    {department && (
                      <div style={{ fontSize: labelSize === 'mini' ? '0.55rem' : '0.62rem', color: '#64748b' }}>
                        <strong>Dept:</strong> {department}
                      </div>
                    )}

                    {custodian && custodian !== 'Unassigned' && (
                      <div style={{ fontSize: labelSize === 'mini' ? '0.52rem' : '0.6rem', color: '#059669', fontWeight: 600 }}>
                        <strong>User:</strong> {custodian}
                      </div>
                    )}
                  </div>

                  {/* QR Image */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt="Asset QR Code"
                        style={{
                          width: labelSize === 'wide' ? '108px' : labelSize === 'mini' ? '60px' : '84px',
                          height: labelSize === 'wide' ? '108px' : labelSize === 'mini' ? '60px' : '84px',
                          objectFit: 'contain',
                          imageRendering: 'pixelated',
                          backgroundColor: '#ffffff',
                          borderRadius: '2px',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: labelSize === 'wide' ? '108px' : labelSize === 'mini' ? '60px' : '84px',
                          height: labelSize === 'wide' ? '108px' : labelSize === 'mini' ? '60px' : '84px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.6rem',
                          color: qrError ? '#ef4444' : '#94a3b8',
                          textAlign: 'center',
                        }}
                      >
                        {qrError ? 'Error' : '...'}
                      </div>
                    )}
                    <span style={{ fontSize: '0.45rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.04em', marginTop: '1px' }}>
                      SCAN ME
                    </span>
                  </div>
                </div>
              )}

              {/* Security notice footer */}
              <div
                style={{
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '2px',
                  marginTop: '3px',
                  textAlign: 'center',
                  fontSize: labelSize === 'mini' ? '0.46rem' : '0.54rem',
                  fontWeight: 700,
                  color: '#64748b',
                  letterSpacing: '0.04em',
                }}
              >
                PROPERTY OF VITROMED • DO NOT REMOVE
              </div>
            </div>
          </div>

          {codeType === 'qr' && qrPayload && (
            <details
              open
              className="no-print"
              style={{
                fontSize: '0.73rem',
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-surface-raised, #f8fafc)',
                border: '1px solid var(--border-subtle, #e2e8f0)',
                borderRadius: '6px',
                padding: '0.5rem 0.75rem',
              }}
            >
              <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--text-primary)' }}>
                {userAssignedAssets.length > 0 && custodian && custodian !== 'Unassigned'
                  ? `QR Encoded Text (includes all ${userAssignedAssets.length} ${userAssignedAssets.length === 1 ? 'asset' : 'assets'} assigned to ${custodian})`
                  : 'Preview QR Encoded Text'}
              </summary>
              <pre
                style={{
                  margin: '0.45rem 0 0',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  backgroundColor: 'var(--bg-surface, #ffffff)',
                  border: '1px solid var(--border-default, #e2e8f0)',
                  fontSize: '0.7rem',
                  lineHeight: 1.4,
                  fontFamily: 'var(--font-mono, monospace)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  maxHeight: '140px',
                  overflowY: 'auto',
                }}
              >
                {qrPayload}
              </pre>
            </details>
          )}

          <div
            className="print-instructions-tip no-print"
            style={{
              fontSize: '0.74rem',
              color: 'var(--text-muted)',
              backgroundColor: 'rgba(2, 132, 199, 0.06)',
              border: '1px solid rgba(2, 132, 199, 0.15)',
              borderRadius: '6px',
              padding: '0.55rem 0.75rem',
            }}
          >
            <strong>Printing Tip:</strong> In the print dialog, select your thermal barcode label printer (e.g. TSC, Zebra, Dymo) or office printer. Set margins to <em>None</em> for 1:1 hardware sticker alignment.
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className="modal-footer no-print"
          style={{
            padding: '0.85rem 1.25rem',
            borderTop: '1px solid var(--border-default, #e2e8f0)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--bg-surface-raised, #f8fafc)',
          }}
        >
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {codeType === 'qr'
              ? 'Offline Plain-Text QR • Scans with any Phone Camera or 2D Reader'
              : 'Code 128 Laser Compatible • Scans with any 1D/2D Reader'}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-outline btn-sm">
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={codeType === 'qr' && !qrDataUrl}
              className="btn btn-primary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700 }}
            >
              <Printer size={15} />
              <span>{codeType === 'qr' ? 'Print QR Sticker' : 'Print Barcode Sticker'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
