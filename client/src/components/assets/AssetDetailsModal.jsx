import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Laptop,
  User,
  History,
  Wrench,
  ShieldCheck,
  FileText,
  Cpu,
  CheckCircle2,
  Layers,
  UserCheck,
  ArrowRightLeft,
  Undo2,
  Edit3,
  Trash2,
  Printer,
  Key,
  Wifi,
  Mail,
  Phone,
  Tag,
  Upload,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Receipt,
  Image as ImageIcon,
  Check,
  Eye,
  EyeOff,
  Barcode,
  Paperclip,
  RefreshCw,
} from 'lucide-react';
import { STATUS_COLORS } from './AssetTable';
import { useToast } from '../common/Toast';
import { api } from '../../services/api';
import { resolveCanonicalEmployee } from '../../utils/employeeAssets';
import logo from '../photos/VitromedLogo.png';
import AssetLabelModal from './AssetLabelModal';
import {
  isNetworkDevice,
  isComputingDevice,
  hasSoftwareLicensing,
  hasMachineCredentials,
} from '../../constants/specifications';
import { openAttachmentDocument } from '../../utils/format';
import { renderPdfToImageDataUrl, printBillDirectly } from '../../utils/pdfRender';
import JsBarcode from 'jsbarcode';

export default function AssetDetailsModal({
  asset,
  assets = [],
  onClose,
  onSelectAsset,
  initialTab = 'overview',
  employees = [],
  onInspectUser,
  onAssign,
  onTransfer,
  onReturn,
  onMaintenanceReturn,
  onReplace,
  onEdit,
  onMaintenance,
  onRetire,
  onDelete,
  onUpdate,
}) {
  const toast = useToast();
  // Local state for dynamic updates (e.g. uploading/removing bill image)
  const [currentAsset, setCurrentAsset] = useState(asset);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [uploadingBill, setUploadingBill] = useState(false);
  const [pdfPreviewImage, setPdfPreviewImage] = useState(null);
  const [renderingPdf, setRenderingPdf] = useState(false);
  const billFileInputRef = useRef(null);
  const docBarcodeRef = useRef(null);

  useEffect(() => {
    setCurrentAsset(asset);
  }, [asset]);

  const pairedParentId = currentAsset?.specifications?.pairedWithAssetId || '';
  const pairedParentNo = currentAsset?.specifications?.pairedWithAssetNo || '';
  const pairedParent = (pairedParentId || pairedParentNo)
    ? (assets || []).find(
        (a) =>
          (pairedParentId && (a._id === pairedParentId || a.id === pairedParentId)) ||
          (pairedParentNo && a.assetNo && a.assetNo.toUpperCase() === pairedParentNo.toUpperCase())
      ) || null
    : null;

  const isParentWorkstation =
    ['computing', 'servers'].includes((currentAsset?.category || '').toLowerCase()) ||
    ['laptop', 'desktop', 'all in one', 'workstation', 'mini', 'server', 'eto machine'].some((t) =>
      (currentAsset?.deviceType || '').toLowerCase().includes(t)
    );

  const associatedPeripherals = isParentWorkstation
    ? (assets || []).filter((a) => {
        if (a._id === currentAsset?._id) return false;
        if (['Retired', 'Disposed'].includes(a.status)) return false;
        const pId = a.specifications?.pairedWithAssetId;
        const pNo = a.specifications?.pairedWithAssetNo;
        return (
          (pId && (pId === currentAsset?._id || pId === currentAsset?.id)) ||
          (pNo && currentAsset?.assetNo && pNo.toUpperCase() === currentAsset.assetNo.toUpperCase())
        );
      })
    : [];

  const handleInspectCustodian = () => {
    const target = currentAsset || asset;
    if (!target?.userName || target.userName === 'Unassigned') return;
    const emp = resolveCanonicalEmployee(
      {
        _id: target.assignedEmployeeId || undefined,
        name: target.userName,
        employeeId: target.empCode || '',
        email: target.mailId || '',
      },
      employees
    ) || {
      name: target.userName,
      employeeId: target.empCode || '',
      email: target.mailId || '',
      department: target.department || 'General',
      location: target.plant || 'Vitromed',
      phone: target.officialNumber || '',
      status: target.userStatus || 'Active',
    };
    if (onInspectUser) {
      onInspectUser(emp);
    }
  };

  // Default to 'single-page' to show all details in one page!
  const [viewMode, setViewMode] = useState('single-page'); // 'single-page' | 'tabs'
  const [tab, setTab] = useState(initialTab === 'overview' ? 'overview' : initialTab);
  const [includeBillInPrint, setIncludeBillInPrint] = useState(Boolean(asset?.invoiceImage));
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState({
    windowsKey: false,
    officeKey: false,
    loginPassword: false,
    vncPassword: false,
  });

  const toggleReveal = (field) => {
    setRevealedKeys((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  useEffect(() => {
    if (currentAsset?.invoiceImage) {
      setIncludeBillInPrint(true);
    } else {
      setIncludeBillInPrint(false);
    }
  }, [currentAsset?.invoiceImage]);

  const isPdfDocument = currentAsset?.invoiceImage?.startsWith('data:application/pdf');

  // Automatically render PDF to high-resolution image whenever a PDF invoice is loaded
  useEffect(() => {
    let isMounted = true;
    if (currentAsset?.invoiceImage?.startsWith('data:application/pdf')) {
      setRenderingPdf(true);
      renderPdfToImageDataUrl(currentAsset.invoiceImage, 2)
        .then((renderedImg) => {
          if (isMounted) {
            setPdfPreviewImage(renderedImg);
            setRenderingPdf(false);
          }
        })
        .catch((err) => {
          console.warn('PDF background rasterization notice:', err);
          if (isMounted) setRenderingPdf(false);
        });
    } else {
      setPdfPreviewImage(null);
      setRenderingPdf(false);
    }
    return () => {
      isMounted = false;
    };
  }, [currentAsset?.invoiceImage]);

  // Render 1D Barcode for official printed document
  useEffect(() => {
    if (docBarcodeRef.current && (currentAsset?.assetNo || currentAsset?.sr)) {
      try {
        const val = String(currentAsset.assetNo || currentAsset.sr).trim();
        JsBarcode(docBarcodeRef.current, val, {
          format: 'CODE128',
          width: 1.25,
          height: 20,
          displayValue: false,
          margin: 0,
          lineColor: '#0f172a',
          background: 'transparent',
        });
      } catch (err) {
        console.warn('Doc barcode render error:', err);
      }
    }
  }, [currentAsset?.assetNo, currentAsset?.sr]);

  const handleBillUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('Please upload an image (PNG, JPG, WebP) or PDF document');
      return;
    }

    const maxSize = file.type === 'application/pdf' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(`File is too large (max ${file.type === 'application/pdf' ? '10MB' : '5MB'})`);
      return;
    }

    setUploadingBill(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = reader.result;
      try {
        const updatePayload = {
          invoiceImage: base64Data,
          billCopyDate: currentAsset.billCopyDate || new Date().toISOString().split('T')[0],
        };
        const res = await api.updateAsset(currentAsset._id, updatePayload);
        const updated = res.data || { ...currentAsset, ...updatePayload };
        setCurrentAsset(updated);
        if (onUpdate) onUpdate(updated);
        toast.success('Bill copy attached successfully!');
      } catch (err) {
        toast.error(err.message || 'Failed to upload bill');
      } finally {
        setUploadingBill(false);
        if (billFileInputRef.current) billFileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadBill = () => {
    if (!currentAsset.invoiceImage) return;
    const a = document.createElement('a');
    a.href = currentAsset.invoiceImage;
    const ext = isPdfDocument ? 'pdf' : 'png';
    a.download = `Bill_${currentAsset.assetNo || currentAsset.sr || 'Asset'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.info('Bill document downloaded');
  };

  const handleDeleteBill = async () => {
    if (!window.confirm('Are you sure you want to detach this bill copy?')) return;
    setUploadingBill(true);
    try {
      const res = await api.updateAsset(currentAsset._id, { invoiceImage: '' });
      const updated = res.data || { ...currentAsset, invoiceImage: '' };
      setCurrentAsset(updated);
      if (onUpdate) onUpdate(updated);
      toast.info('Bill copy detached');
      setLightboxOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to remove bill');
    } finally {
      setUploadingBill(false);
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) setLightboxOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, onClose]);

  if (!asset) return null;

  const formatMakeModel = (make, model) => {
    if (!make && !model) return 'N/A';
    if (!make) return model;
    if (!model) return make;
    const m = make.trim();
    const mo = model.trim();
    if (mo.toLowerCase().startsWith(m.toLowerCase())) {
      return mo;
    }
    return `${m} ${mo}`;
  };

  const st = STATUS_COLORS[asset.status] || STATUS_COLORS.Available;

  const formatCurrencyINR = (val) => {
    if (val === undefined || val === null || val === '' || Number.isNaN(Number(val))) return 'N/A';
    return `₹${Number(val).toLocaleString('en-IN')}`;
  };

  const formatDateValue = (val) => {
    if (!val || val === 'N/A') return 'N/A';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatSpecLabel = (key) => {
    const labelMap = {
      printTechnology: 'Print Technology',
      printType: 'Print Mode',
      printSpeed: 'Print Speed',
      printHead: 'Print Head / Imaging Unit',
      tonerCartridge: 'Cartridge / Toner',
      tonerCartridgeModel: 'Cartridge / Toner',
      drumFuserUnit: 'Drum / Fuser / Rollers',
      printerAccessories: 'Printer Parts & Accessories',
      printerIp: 'Printer IP / Port',
      printerModel: 'Printer Model',
      labelPrinter: 'Label Printer',
      scannerModel: 'Scanner Model',
      duplexSupport: 'Duplex Support',
      upsCapacity: 'UPS Capacity (VA)',
      batteryConfig: 'Battery Configuration',
      backupRuntime: 'Backup Runtime',
      screenSize: 'Screen Size',
      resolution: 'Display Resolution',
      panelType: 'Panel Type',
      connectivity: 'Connectivity',
      dpi: 'DPI / Sensitivity',
      switchType: 'Switch Type',
      layout: 'Layout',
      driverSize: 'Driver / Audio',
      micType: 'Microphone',
      portCount: 'Port Count',
      portConfig: 'Port & Uplink Config',
      networkRole: 'Network Role',
      firmwareVersion: 'Firmware Version',
      rackLocation: 'Rack Location',
      uPosition: 'Rack U-Position',
      serverCpu: 'Server CPU',
      serverRam: 'ECC RAM',
      serverRaid: 'RAID Array',
      managementIp: 'Management IP',
      wattageRating: 'Wattage Rating',
      authModes: 'Auth Modes',
    };
    if (labelMap[key]) return labelMap[key];
    return String(key)
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const extraPrintSpecs = Object.entries(currentAsset?.specifications || {}).filter(([k, v]) => {
    if (!v || v === 'N/A' || typeof v === 'object') return false;
    if (['pairedWithAssetId', 'pairedWithAssetNo'].includes(k)) return false;
    return String(v).trim().length > 0;
  });

  const getPrintStatusTone = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'assigned' || s === 'active') return { bg: '#dcfce7', color: '#15803d', border: '#86efac' };
    if (s === 'available') return { bg: '#e0f2fe', color: '#0369a1', border: '#7dd3fc' };
    if (s.includes('maintenance') || s.includes('repair')) return { bg: '#fef3c7', color: '#b45309', border: '#fcd34d' };
    if (s === 'retired' || s === 'disposed') return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
    return { bg: '#fee2e2', color: '#b91c1c', border: '#fca5a5' };
  };

  const printStatusTone = getPrintStatusTone(currentAsset?.status);

  const handlePrint = async () => {
    // If bill annexure is included and is a PDF that hasn't finished rasterizing, wait for rasterization
    if (includeBillInPrint && currentAsset?.invoiceImage?.startsWith('data:application/pdf') && !pdfPreviewImage) {
      try {
        toast.info('Preparing invoice annexure image for print...');
        const rendered = await renderPdfToImageDataUrl(currentAsset.invoiceImage, 2);
        if (rendered) {
          setPdfPreviewImage(rendered);
          setTimeout(() => {
            window.print();
          }, 450);
          return;
        }
      } catch (err) {
        console.warn('PDF pre-print rasterization fallback:', err);
      }
    }
    window.print();
  };

  const isNetwork = isNetworkDevice(currentAsset?.deviceType, currentAsset);
  const isComputing = isComputingDevice(currentAsset?.deviceType, currentAsset);
  const showNetworkSection = isNetwork || Boolean(currentAsset?.ipAddress || currentAsset?.hostName || currentAsset?.macAddress || currentAsset?.antivirus);
  const showSoftware = hasSoftwareLicensing(currentAsset?.deviceType, currentAsset);
  const showCredentials = hasMachineCredentials(currentAsset?.deviceType, currentAsset);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Laptop },
    { id: 'specs', label: 'Hardware & Specifications', icon: Cpu },
    ...(showSoftware ? [{ id: 'software', label: 'OS & Licenses', icon: ShieldCheck }] : []),
    { id: 'assignment', label: 'Custodian & User', icon: User },
    { id: 'warranty', label: 'Warranty & Inward', icon: FileText },
    { id: 'history', label: 'Audit Trail', icon: History },
  ];


  const renderCredential = (val, fieldKey) => {
    if (!val || val === 'N/A') return <span style={{ color: 'var(--text-muted)' }}>N/A</span>;
    const isShown = revealedKeys[fieldKey];
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '2px' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            color: isShown ? '#38bdf8' : 'var(--text-primary)',
            letterSpacing: isShown ? 'normal' : '0.12em',
          }}
        >
          {isShown ? val : '••••••••••••'}
        </span>
        <button
          type="button"
          onClick={() => toggleReveal(fieldKey)}
          className="btn btn-ghost btn-xs no-print"
          style={{ padding: '2px 5px', height: 'auto', color: 'var(--text-muted)' }}
          title={isShown ? 'Hide' : 'Reveal'}
        >
          {isShown ? <EyeOff size={12} /> : <Eye size={12} />}
        </button>
      </div>
    );
  };

  return (
    <div className="modal-overlay asset-details-modal-overlay" onClick={onClose}>
      {/* Embedded Print CSS: Modern Executive Corporate Styling */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 6mm 8mm 6mm 8mm;
          }

          /* Completely hide the background application and non-printable elements */
          .app-main-layout,
          .no-print,
          .toast-container,
          aside,
          header,
          #mobile-nav-toggle {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Reset page margins and layout */
          html, body, #root {
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            min-height: auto !important;
            overflow: visible !important;
            background: #ffffff !important;
            color: #0f172a !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
          }

          /* Modal overlay MUST be static (never fixed, avoids repeating header bug) */
          .modal-overlay.asset-details-modal-overlay {
            position: static !important;
            display: block !important;
            width: 100% !important;
            height: auto !important;
            min-height: auto !important;
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            inset: auto !important;
            backdrop-filter: none !important;
            z-index: auto !important;
          }

          .modal-content.asset-details-modal-content {
            position: static !important;
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            box-shadow: none !important;
            border: none !important;
            background: #ffffff !important;
            color: #0f172a !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          /* Hide interactive screen modal elements in print */
          .modal-header,
          .modal-body,
          .modal-footer {
            display: none !important;
          }

          /* Display the Dedicated Official Print Document */
          .official-print-document {
            display: block !important;
            width: 100% !important;
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }

          .official-print-document .print-page {
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            box-sizing: border-box !important;
            background: #ffffff !important;
          }

          .print-page-bill {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            display: block !important;
          }

          * {
            color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }

        @media screen {
          .official-print-document {
            display: none;
          }

          .official-print-document.is-screen-preview {
            display: block;
            flex: 1;
            overflow-y: auto;
            background: #cbd5e1;
            padding: 1.5rem 1.25rem;
          }

          .official-print-document.is-screen-preview .print-page {
            max-width: 210mm;
            margin: 0 auto 1.25rem;
            padding: 9mm 11mm;
            background: #ffffff;
            color: #0f172a;
            box-shadow: 0 14px 36px rgba(15, 23, 42, 0.25);
            border-radius: 4px;
            box-sizing: border-box;
          }
        }

        /* Executive Dossier Shared Document Typography & Layout (Print + Preview) */
        .official-print-document {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #0f172a;
        }

        .official-print-document .doc-top-ribbon {
          height: 4px;
          width: 100%;
          background: linear-gradient(90deg, #0f172a 0%, #0369a1 65%, #0284c7 100%);
          border-radius: 2px;
          margin-bottom: 7px;
        }

        .official-print-document .doc-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #0f172a;
          padding-bottom: 7px;
          margin-bottom: 8px;
          gap: 12px;
        }

        .official-print-document .doc-brand-block {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .official-print-document .doc-logo {
          height: 40px;
          width: auto;
          object-fit: contain;
        }

        .official-print-document .doc-org-name {
          font-size: 13.5pt;
          font-weight: 900;
          letter-spacing: 0.04em;
          color: #0f172a;
          line-height: 1.1;
        }

        .official-print-document .doc-dept-name {
          font-size: 6.8pt;
          font-weight: 700;
          color: #0284c7;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-top: 2px;
        }

        .official-print-document .doc-title-row {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 2px;
          flex-wrap: wrap;
        }

        .official-print-document .doc-title {
          font-size: 8.5pt;
          font-weight: 800;
          color: #1e293b;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }

        .official-print-document .doc-class-badge {
          font-size: 6pt;
          font-weight: 800;
          color: #0369a1;
          background: #e0f2fe;
          border: 1px solid #bae6fd;
          padding: 1px 5px;
          border-radius: 3px;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .official-print-document .doc-meta-card {
          border: 1px solid #cbd5e1;
          border-top: 2.5px solid #0284c7;
          border-radius: 4px;
          background: #f8fafc;
          padding: 4px 9px;
          font-size: 6.9pt;
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 185px;
        }

        .official-print-document .doc-meta-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .official-print-document .meta-lbl {
          font-weight: 700;
          color: #64748b;
          font-size: 6.4pt;
        }

        .official-print-document .meta-val {
          font-weight: 700;
          color: #0f172a;
        }

        .official-print-document .status-pill {
          padding: 0 5px;
          border-radius: 3px;
          font-weight: 800;
          font-size: 6.6pt;
        }

        /* Executive Dark Navy Hero Summary Strip */
        .official-print-document .doc-hero-bar {
          display: grid;
          grid-template-columns: 1.05fr 1.15fr 1.35fr 1.15fr 1.3fr;
          gap: 8px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          border-left: 4px solid #38bdf8;
          border-radius: 5px;
          padding: 7px 11px;
          margin-bottom: 8px;
          color: #ffffff;
        }

        .official-print-document .hero-stat {
          display: flex;
          flex-direction: column;
          min-width: 0;
          border-right: 1px solid rgba(148, 163, 184, 0.22);
          padding-right: 8px;
        }

        .official-print-document .hero-stat:last-child {
          border-right: none;
          padding-right: 0;
        }

        .official-print-document .hero-lbl {
          font-size: 5.8pt;
          font-weight: 700;
          color: #94a3b8;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 1px;
        }

        .official-print-document .hero-val {
          font-size: 7.8pt;
          font-weight: 700;
          color: #f8fafc;
          word-break: break-word;
        }

        .official-print-document .hero-sub {
          font-size: 6.4pt;
          color: #cbd5e1;
          margin-top: 1px;
        }

        .official-print-document .hero-val-lg {
          font-size: 10pt;
          font-weight: 800;
          color: #38bdf8;
          font-family: Consolas, "Courier New", monospace;
        }

        .official-print-document .hero-val-mono {
          font-size: 7.7pt;
          font-weight: 700;
          color: #f8fafc;
          font-family: Consolas, "Courier New", monospace;
          word-break: break-word;
        }

        /* Linked Parent Workstation Strip */
        .official-print-document .doc-linked-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          background: #f0f9ff;
          border: 1px solid #bae6fd;
          border-left: 3.5px solid #0284c7;
          border-radius: 4px;
          padding: 4px 9px;
          margin-bottom: 7px;
          font-size: 7.2pt;
          color: #0f172a;
        }

        .official-print-document .doc-section-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px;
          margin-bottom: 7px;
        }

        .official-print-document .doc-section-full {
          margin-bottom: 7px;
        }

        .official-print-document .doc-card {
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          background: #ffffff;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .official-print-document .doc-card-header {
          background: #f1f5f9;
          border-bottom: 1px solid #cbd5e1;
          padding: 3.5px 8px;
          font-size: 7.2pt;
          font-weight: 800;
          color: #0f172a;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
        }

        .official-print-document .doc-card-title {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .official-print-document .card-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #0284c7;
          display: inline-block;
        }

        .official-print-document .doc-card-badge {
          font-size: 6pt;
          font-weight: 700;
          color: #475569;
          background: #e2e8f0;
          padding: 0 5px;
          border-radius: 3px;
        }

        .official-print-document .doc-card-body {
          padding: 4px 8px;
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }

        .official-print-document .kv-row {
          display: flex;
          border-bottom: 1px solid #f1f5f9;
          padding: 2px 0;
          gap: 8px;
        }

        .official-print-document .kv-row:last-child {
          border-bottom: none;
        }

        .official-print-document .kv-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .official-print-document .kv-item.full-width {
          flex: 100%;
        }

        .official-print-document .kv-lbl {
          font-size: 6pt;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.02em;
          line-height: 1.05;
          margin-bottom: 1px;
        }

        .official-print-document .kv-val {
          font-size: 7.7pt;
          color: #0f172a;
          line-height: 1.25;
          word-break: break-word;
        }

        .official-print-document .spec-pills-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px 8px;
          padding-top: 3px;
          margin-top: 2px;
          border-top: 1px dashed #cbd5e1;
        }

        /* Executive Print Tables (Peripherals & Audit Trail) */
        .official-print-document .doc-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 7.1pt;
        }

        .official-print-document .doc-table th {
          background: #f8fafc;
          color: #475569;
          font-weight: 800;
          text-transform: uppercase;
          font-size: 6.2pt;
          letter-spacing: 0.03em;
          padding: 3.5px 6px;
          text-align: left;
          border-bottom: 1px solid #cbd5e1;
        }

        .official-print-document .doc-table td {
          padding: 3.5px 6px;
          border-bottom: 1px solid #f1f5f9;
          color: #0f172a;
          vertical-align: top;
        }

        .official-print-document .doc-table tr:last-child td {
          border-bottom: none;
        }

        .official-print-document .font-bold {
          font-weight: 700;
        }

        .official-print-document .font-mono {
          font-family: Consolas, "Courier New", monospace;
        }

        /* Physical Verification Strip */
        .official-print-document .doc-audit-checklist {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          border: 1px solid #cbd5e1;
          background: #f8fafc;
          border-radius: 4px;
          padding: 4.5px 8px;
          margin-bottom: 7px;
          font-size: 6.7pt;
          font-weight: 700;
          color: #334155;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .official-print-document .check-cell {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .official-print-document .check-box {
          display: inline-block;
          width: 9px;
          height: 9px;
          border: 1.2px solid #475569;
          border-radius: 1.5px;
          background: #ffffff;
          flex-shrink: 0;
        }

        /* Signatures Block */
        .official-print-document .doc-sign-block {
          display: flex;
          justify-content: space-between;
          gap: 9px;
          margin-top: 6px;
          margin-bottom: 5px;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .official-print-document .sign-box {
          flex: 1;
          border: 1px solid #cbd5e1;
          border-top: 2px solid #0284c7;
          border-radius: 4px;
          padding: 5px 8px;
          background: #f8fafc;
          text-align: center;
        }

        .official-print-document .sign-title {
          font-size: 6.4pt;
          font-weight: 800;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .official-print-document .sign-spacer {
          height: 22px;
        }

        .official-print-document .sign-line {
          border-top: 1px solid #94a3b8;
          margin-bottom: 3px;
        }

        .official-print-document .sign-role {
          font-size: 7.2pt;
          font-weight: 700;
          color: #0f172a;
        }

        .official-print-document .sign-date {
          font-size: 6.2pt;
          color: #64748b;
          margin-top: 1px;
        }

        /* Legal Notice & Footer */
        .official-print-document .doc-disclaimer {
          font-size: 6.2pt;
          color: #475569;
          text-align: center;
          border-top: 1px dashed #cbd5e1;
          padding-top: 3px;
          margin-top: 4px;
          line-height: 1.3;
        }

        .official-print-document .doc-footer {
          display: flex;
          justify-content: space-between;
          font-size: 6.3pt;
          font-weight: 600;
          color: #64748b;
          border-top: 1px solid #cbd5e1;
          padding-top: 3px;
          margin-top: 3px;
        }

        /* Full size bill on Page 2 */
        .official-print-document .bill-meta-ribbon {
          display: flex;
          justify-content: space-between;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-left: 3.5px solid #0284c7;
          border-radius: 4px;
          padding: 4px 9px;
          font-size: 7pt;
          margin-bottom: 6px;
        }

        .official-print-document .bill-fullsize-container {
          display: block;
          width: 100%;
          text-align: center;
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          padding: 3mm;
          margin: 2mm 0;
          background: #ffffff;
          box-sizing: border-box;
        }

        .official-print-document .bill-fullsize-image {
          max-width: 100%;
          max-height: 205mm;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          margin: 0 auto;
          border-radius: 3px;
        }

        .official-print-document .bill-caption {
          font-size: 7pt;
          color: #64748b;
          margin-top: 4px;
          text-align: center;
          font-weight: 600;
        }

        .official-print-document .bill-voucher-fallback {
          padding: 16px 20px;
          text-align: left;
          border: 1.5px solid #0284c7;
          border-radius: 6px;
          background: #f8fafc;
          margin: 12px auto;
          max-width: 95%;
          box-sizing: border-box;
        }

        .official-print-document .bill-voucher-badge {
          font-size: 7.5pt;
          font-weight: 800;
          color: #0284c7;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }

        .official-print-document .bill-voucher-title {
          font-size: 12pt;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 10px;
        }

        .official-print-document .bill-voucher-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px 14px;
          font-size: 8pt;
          color: #334155;
          margin-bottom: 10px;
        }

        .official-print-document .bill-voucher-grid span {
          color: #64748b;
          font-weight: 600;
        }

        .official-print-document .bill-voucher-note {
          font-size: 7pt;
          color: #64748b;
          border-top: 1px dashed #cbd5e1;
          padding-top: 6px;
        }
      `}</style>

      <div
        className="modal-content asset-details-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '1060px',
          width: '95vw',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          className="modal-header"
          style={{
            padding: '1.15rem 1.5rem',
            borderBottom: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38bdf8',
              }}
            >
              <Laptop size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  {asset.make} {asset.model}
                </h2>
                <span
                  className="badge"
                  style={{
                    color: st.text,
                    backgroundColor: st.bg,
                    borderColor: st.border,
                    border: `1px solid ${st.border}`,
                    fontSize: '0.74rem',
                    padding: '0.15rem 0.55rem',
                  }}
                >
                  ● {asset.status}
                </span>
                {asset.userStatus && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: asset.userStatus.toLowerCase() === 'active' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      color: asset.userStatus.toLowerCase() === 'active' ? '#34d399' : '#f87171',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      fontWeight: 600,
                    }}
                  >
                    User: {asset.userStatus}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 600, marginTop: '3px', fontFamily: 'var(--font-mono)' }}>
                {asset.sn ? `S/N: ${asset.sn} • ` : ''}Asset Tag: {asset.assetNo || 'N/A'} • Hardware S/N: {asset.sr || 'N/A'} • Facility: {asset.plant || 'Vitromed'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {currentAsset?.invoiceImage && (
              <label
                className="no-print"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.35rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: includeBillInPrint ? 'var(--primary-light)' : 'var(--bg-surface-raised)',
                  border: '1px solid',
                  borderColor: includeBillInPrint ? 'var(--primary)' : 'var(--border-default)',
                  cursor: 'pointer',
                  fontSize: '0.76rem',
                  userSelect: 'none',
                  color: includeBillInPrint ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: includeBillInPrint ? 700 : 500,
                  transition: 'all 0.15s ease',
                }}
                title="When enabled, purchase bill is attached full-size on Page 2 in official printout. When disabled, bill is completely removed from print."
              >
                <input
                  type="checkbox"
                  checked={includeBillInPrint}
                  onChange={(e) => setIncludeBillInPrint(e.target.checked)}
                  style={{ cursor: 'pointer', accentColor: 'var(--primary)' }}
                />
                <span>Attach Bill ({includeBillInPrint ? 'Full Size (Page 2)' : 'Off'})</span>
              </label>
            )}

            {currentAsset?.status === 'Available' && onAssign && (
              <button
                type="button"
                onClick={() => {
                  onAssign(currentAsset);
                  onClose();
                }}
                className="btn btn-primary btn-sm no-print"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  backgroundColor: '#0284c7',
                  borderColor: '#0284c7',
                }}
              >
                <UserCheck size={14} />
                <span>Allocate to Employee</span>
              </button>
            )}

            {currentAsset?.status === 'Assigned' && onTransfer && (
              <button
                type="button"
                onClick={() => {
                  onTransfer(currentAsset);
                  onClose();
                }}
                className="btn btn-outline btn-sm no-print"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#38bdf8',
                  borderColor: 'rgba(56, 189, 248, 0.4)',
                }}
              >
                <ArrowRightLeft size={14} />
                <span>Transfer Custody</span>
              </button>
            )}

            {currentAsset?.status === 'Assigned' && onReplace && (
              <button
                type="button"
                onClick={() => {
                  onReplace(currentAsset);
                  onClose();
                }}
                className="btn btn-outline btn-sm no-print"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#0ea5e9',
                  borderColor: 'rgba(14, 165, 233, 0.4)',
                  backgroundColor: 'rgba(14, 165, 233, 0.08)',
                }}
                title="Replace this hardware unit with a spare or new unit"
              >
                <RefreshCw size={14} />
                <span>Replace Unit</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowLabelModal(true)}
              className="btn btn-outline btn-sm no-print"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#0284c7',
                borderColor: '#bae6fd',
                backgroundColor: 'rgba(2, 132, 199, 0.08)',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
              title="Print physical 1D barcode sticker for hardware tagging"
            >
              <Barcode size={14} />
              <span>Print Barcode Tag</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="btn btn-outline btn-sm no-print"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--primary)',
                borderColor: 'var(--border-focus)',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
              title={includeBillInPrint && currentAsset?.invoiceImage ? 'Print 2-page executive profile with full-size bill' : 'Print clean 1-page executive profile'}
            >
              <Printer size={14} />
              <span>{includeBillInPrint && currentAsset?.invoiceImage ? 'Print (2 Pages)' : 'Print Asset Sheet (1 Page)'}</span>
            </button>

            {currentAsset?.invoiceImage && (
              <button
                type="button"
                onClick={() => printBillDirectly(currentAsset.invoiceImage, currentAsset)}
                className="btn btn-outline btn-sm no-print"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: '#0284c7',
                  borderColor: 'rgba(2, 132, 199, 0.4)',
                  backgroundColor: 'rgba(2, 132, 199, 0.08)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                }}
                title={isPdfDocument ? 'Directly print original vendor PDF invoice' : 'Print purchase bill copy scan'}
              >
                <FileText size={14} />
                <span>Print Bill Copy</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-icon btn-sm no-print"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* View Mode Toolbar: Toggle between "All Details (One Page)" and "Tabbed View" */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.6rem 1.5rem',
            backgroundColor: 'var(--bg-surface-raised)',
            borderBottom: '1px solid var(--border-default)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          {/* Mode Switcher */}
          <div
            style={{
              display: 'flex',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '6px',
              padding: '2px',
              border: '1px solid var(--border-default)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('single-page')}
              style={{
                padding: '0.35rem 0.85rem',
                fontSize: '0.78rem',
                fontWeight: viewMode === 'single-page' ? 700 : 500,
                borderRadius: '4px',
                border: 'none',
                backgroundColor: viewMode === 'single-page' ? 'var(--primary-light)' : 'transparent',
                color: viewMode === 'single-page' ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <FileText size={13} />
              <span>All Details (One Page)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tabs')}
              style={{
                padding: '0.35rem 0.85rem',
                fontSize: '0.78rem',
                fontWeight: viewMode === 'tabs' ? 700 : 500,
                borderRadius: '4px',
                border: 'none',
                backgroundColor: viewMode === 'tabs' ? 'var(--primary-light)' : 'transparent',
                color: viewMode === 'tabs' ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Layers size={13} />
              <span>Tabs View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('print-preview')}
              style={{
                padding: '0.35rem 0.85rem',
                fontSize: '0.78rem',
                fontWeight: viewMode === 'print-preview' ? 700 : 500,
                borderRadius: '4px',
                border: 'none',
                backgroundColor: viewMode === 'print-preview' ? 'var(--primary-light)' : 'transparent',
                color: viewMode === 'print-preview' ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Printer size={13} />
              <span>Print Sheet Preview</span>
            </button>
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Complete 38-Column IT Asset Master Profile
          </div>
        </div>

        {/* Tab Navigation if user switches to Tabs View */}
        {viewMode === 'tabs' && (
          <div
            className="no-print"
            style={{
              display: 'flex',
              gap: '0.35rem',
              padding: '0.65rem 1.5rem',
              borderBottom: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-surface-raised)',
              overflowX: 'auto',
            }}
          >
            {tabs.map((t) => {
              const Icon = t.icon;
              const isAct = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.42rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid',
                    borderColor: isAct ? 'rgba(99, 102, 241, 0.3)' : 'transparent',
                    backgroundColor: isAct ? 'var(--primary-light)' : 'transparent',
                    color: isAct ? '#ffffff' : 'var(--text-muted)',
                    fontSize: '0.78rem',
                    fontWeight: isAct ? 700 : 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={14} color={isAct ? '#38bdf8' : 'var(--text-faint)'} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Modal Scrollable Body */}
        {viewMode !== 'print-preview' && (
        <div
          className="modal-body"
          style={{
            padding: '1.5rem',
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          {/* ============================================================== */}
          {/* OPTION A: UNIFIED DETAILED PAGE IN ONE PAGE (ALL 38 COLUMNS)  */}
          {/* ============================================================== */}
          {viewMode === 'single-page' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* TOP MASTER IDENTITY STRIP */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '0.75rem',
                  backgroundColor: 'var(--bg-surface-raised)',
                  border: '1px solid var(--border-default)',
                  borderRadius: '10px',
                  padding: '1rem 1.25rem',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', textTransform: 'uppercase' }}>1. S/N Index</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                    #{asset.sn || 'N/A'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', textTransform: 'uppercase' }}>2. Plant Facility</span>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {asset.plant || 'Vitromed'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', textTransform: 'uppercase' }}>3. Asset No.</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                    {asset.assetNo || 'N/A'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', textTransform: 'uppercase' }}>17. Serial Number</span>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
                    {asset.sr || 'N/A'}
                  </div>
                </div>
                {showNetworkSection && (
                  <>
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', textTransform: 'uppercase' }}>11. Host-Name</span>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                        {asset.hostName || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-faint)', textTransform: 'uppercase' }}>12. IP Address</span>
                      <div style={{ fontSize: '1rem', fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                        {asset.ipAddress || 'N/A'}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* SECTION 1: CUSTODIAN & USER ALLOCATION (Cols 4, 5, 6, 7, 8, 9) */}
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  <User size={16} color="#38bdf8" />
                  <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    1. User Details
                  </h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', fontSize: '0.8rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>5. User Name (Assigned):</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '2px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {asset.userName || 'Unassigned'}
                      </span>
                      {asset.userName && asset.userName !== 'Unassigned' && onInspectUser && (
                        <button
                          type="button"
                          onClick={handleInspectCustodian}
                          className="btn btn-outline btn-xs no-print"
                          style={{
                            fontSize: '0.68rem',
                            padding: '0.1rem 0.45rem',
                            height: '22px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            borderColor: '#38bdf8',
                            color: '#38bdf8',
                            fontWeight: 700,
                          }}
                          title="Inspect Employee Custody Profile & History"
                        >
                          <User size={11} />
                          <span>Inspect User</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>4. User Status:</span>
                    <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                      {asset.userStatus || 'Active'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>6. Emp. Code:</span>
                    <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {asset.empCode || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>7. Mail Id's:</span>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.mailId || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>8. Department:</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.department || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>9. Official Number:</span>
                    <div style={{ fontWeight: 700, color: '#fbbf24', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {asset.officialNumber || 'N/A'}
                    </div>
                  </div>
                </div>
              </div>

              {/* ASSOCIATED PC / LAPTOP BANNER (FOR INDIVIDUAL PERIPHERALS, MONITORS & UPS) */}
              {(pairedParent || pairedParentNo) && (
                <div
                  className="card"
                  style={{
                    padding: '1rem 1.25rem',
                    border: '1px solid var(--status-assigned-border)',
                    backgroundColor: 'var(--primary-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Laptop size={18} color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Associated PC / Laptop Workstation
                      </div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
                          {pairedParent?.assetNo || pairedParentNo}
                        </span>
                        {pairedParent && (
                          <span>
                            {' '}• {pairedParent.deviceType} ({pairedParent.make} {pairedParent.model})
                            {pairedParent.hostName ? ` • Host: ${pairedParent.hostName}` : ''}
                            {pairedParent.ipAddress && pairedParent.ipAddress !== 'N/A' ? ` (${pairedParent.ipAddress})` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {pairedParent && onSelectAsset && (
                    <button
                      type="button"
                      onClick={() => onSelectAsset(pairedParent)}
                      className="btn btn-primary btn-xs no-print"
                    >
                      Open Workstation
                    </button>
                  )}
                </div>
              )}

              {/* SECTION 2: NETWORK & ENDPOINT IDENTITY (Cols 10, 11, 12, 13, 29) */}
              {showNetworkSection && (
                <div className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <Wifi size={16} color="#34d399" />
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      2. Network, PC Group & Security Policy
                    </h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', fontSize: '0.8rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>10. PC Group:</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {asset.pcGroup || (isNetwork ? 'Workgroup' : 'N/A')}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>11. Host-Name:</span>
                      <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                        {asset.hostName || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>12. IP Address:</span>
                      <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                        {asset.ipAddress || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>13. eScan Policy:</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {asset.escanPolicy || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>29. Antivirus:</span>
                      <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                        {asset.antivirus || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>MAC Address:</span>
                      <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                        {asset.macAddress || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: HARDWARE SPECIFICATIONS & DISPLAY */}
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Cpu size={16} color="#fbbf24" />
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      3. Hardware Specifications & Peripherals
                    </h3>
                  </div>
                  {asset.category && (
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.15rem 0.5rem',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'rgba(99, 102, 241, 0.12)',
                        color: '#818cf8',
                        border: '1px solid rgba(99, 102, 241, 0.25)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {asset.category}
                    </span>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', fontSize: '0.8rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>14. System Type:</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.deviceType || 'Hardware Asset'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>15. System Brand:</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.make || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>16. Model No.:</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.model || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>17. Serial Number:</span>
                    <div style={{ fontWeight: 800, color: '#fbbf24', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {asset.sr || 'N/A'}
                    </div>
                  </div>

                  {/* Category-Adaptive Specifications */}
                  {asset.category === 'servers' ? (
                    <>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Server CPU Configuration:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.serverCpu || asset.processor || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>ECC Registered RAM:</span>
                        <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          {asset.specifications?.serverRam || asset.ramSize || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Hardware RAID Array:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.serverRaid || asset.storage || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Management IP (iDRAC/iLO):</span>
                        <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                          {asset.managementIp || asset.specifications?.managementIp || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Rack Location:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.rackLocation || 'Server Room'} {asset.specifications?.uPosition ? `(${asset.specifications.uPosition})` : ''}
                        </div>
                      </div>
                    </>
                  ) : asset.category === 'network' ? (
                    <>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Port & Uplink Config:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.portConfig || asset.storage || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Device Network Role:</span>
                        <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          {asset.specifications?.networkRole || asset.processor || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Firmware / OS:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.firmwareVersion || asset.osVersion || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Rack Placement:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.rackLocation || 'N/A'}
                        </div>
                      </div>
                    </>
                  ) : (asset.category === 'power' || ['pdu', 'battery', 'ups', 'inverter', 'stabilizer', 'servo', 'biometric'].some(t => (asset.deviceType || '').toLowerCase().includes(t))) ? (
                    (() => {
                      const dt = (asset.deviceType || '').toLowerCase();
                      if (dt.includes('pdu')) {
                        return (
                          <>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>PDU Type & Input Rating:</span>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {asset.processor || 'PDU Power Distribution'}
                              </div>
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Sockets & Mounting Form Factor:</span>
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                                {asset.storage || asset.specifications?.pduOutlets || 'Rackmount PDU'}
                              </div>
                            </div>
                          </>
                        );
                      }
                      if (dt.includes('battery') && !dt.includes('bank') && !dt.includes('rack')) {
                        return (
                          <>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Battery Ah & Voltage:</span>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {asset.processor || 'N/A'}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Chemistry & Pack Setup:</span>
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                                {asset.storage || 'N/A'}
                              </div>
                            </div>
                          </>
                        );
                      }
                      if (dt.includes('bank') || dt.includes('rack')) {
                        return (
                          <>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Rack Type & Slots:</span>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {asset.processor || 'N/A'}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>DC Bus Voltage & Protection:</span>
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                                {asset.storage || 'N/A'}
                              </div>
                            </div>
                          </>
                        );
                      }
                      if (dt.includes('stabilizer') || dt.includes('servo')) {
                        return (
                          <>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Capacity & Phase:</span>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {asset.processor || 'N/A'}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Voltage Range & Cooling:</span>
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                                {asset.storage || 'N/A'}
                              </div>
                            </div>
                          </>
                        );
                      }
                      if (dt.includes('biometric')) {
                        return (
                          <>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Auth Modes & Network:</span>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {asset.processor || 'N/A'}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Capacity & Access Control:</span>
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                                {asset.storage || 'N/A'}
                              </div>
                            </div>
                          </>
                        );
                      }
                      if (dt.includes('adapter') || dt.includes('charger') || dt.includes('smps')) {
                        return (
                          <>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Power Rating & Specifications:</span>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {asset.processor || asset.specifications?.wattageRating || 'Power Adapter / Charger'}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Connector / Terminal:</span>
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                                {asset.storage || asset.specifications?.connectorType || 'DC Jack / Standard Connector'}
                              </div>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Included Cables:</span>
                              <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                                {asset.accessories || 'Power Cable'}
                              </div>
                            </div>
                          </>
                        );
                      }
                      return (
                        <>
                          <div>
                            <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>UPS VA / Rating:</span>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                              {asset.specifications?.upsCapacity || asset.processor || 'N/A'}
                            </div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Battery Configuration:</span>
                            <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                              {asset.specifications?.batteryConfig || asset.storage || 'N/A'}
                            </div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Estimated Backup Runtime:</span>
                            <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                              {asset.specifications?.backupRuntime || 'N/A'}
                            </div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>PDU Outlets:</span>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                              {asset.specifications?.pduOutlets || 'N/A'}
                            </div>
                          </div>
                        </>
                      );
                    })()
                  ) : (asset.category === 'printers' || ['printer', 'scanner', 'copier', 'barcode'].some(t => (asset.deviceType || '').toLowerCase().includes(t))) ? (
                    <>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Print / Scan Technology:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.printTechnology || asset.processor || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Print Head / Imaging Unit:</span>
                        <div style={{ fontWeight: 700, color: '#fbbf24', marginTop: '2px' }}>
                          {asset.specifications?.printHead || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Toner / Cartridge / Ribbon:</span>
                        <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          {asset.specifications?.tonerCartridgeModel || asset.specifications?.tonerCartridge || asset.storage || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Drum / Fuser / Rollers:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.drumFuserUnit || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Connectivity Interface:</span>
                        <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                          {asset.specifications?.connectivity || asset.osVersion || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Connected Workstation:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.connectedHost || asset.hostName || 'N/A'}
                        </div>
                      </div>
                      {!asset.accessories && asset.specifications?.printerAccessories && (
                        <div style={{ gridColumn: '1 / -1' }}>
                          <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Printer Parts & Accessories:</span>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                            {asset.specifications.printerAccessories}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (asset.category === 'displays' || ['monitor', 'tv display', 'digital display', 'signage'].some(t => (asset.deviceType || '').toLowerCase().includes(t))) ? (
                    <>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Screen Size & Panel:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.specifications?.screenSize || asset.monitorDetails || asset.processor || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Resolution & Ports:</span>
                        <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          {asset.specifications?.resolution || asset.storage || 'Standard'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Display Serial No:</span>
                        <div style={{ fontWeight: 700, color: '#fbbf24', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                          {asset.monitorSerialNo || asset.sr || 'N/A'}
                        </div>
                      </div>
                      {asset.specifications?.pairedWithAssetNo && (
                        <div>
                          <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Paired Workstation:</span>
                          <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                            {asset.specifications.pairedWithAssetNo}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (asset.category === 'other' || asset.category === 'other hardware' || ['mouse', 'keyboard', 'headphone', 'headset', 'earphone', 'adapter', 'charger', 'converter', 'hub', 'dock', 'injector', 'projector', 'webcam', 'drive', 'storage'].some(t => (asset.deviceType || '').toLowerCase().includes(t))) ? (
                    <>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Hardware Specifications & Key Features:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.processor || asset.specifications?.deviceSpecs || 'Peripheral / Hardware'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Connectivity & Interfaces:</span>
                        <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          {asset.specifications?.connectivity || asset.storage || asset.specifications?.connectivityPorts || 'Standard I/O'}
                        </div>
                      </div>
                      {asset.specifications?.pairedWithAssetNo && (
                        <div>
                          <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Paired Workstation:</span>
                          <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                            {asset.specifications.pairedWithAssetNo}
                          </div>
                        </div>
                      )}
                      {asset.accessories && (
                        <div>
                          <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Included Cables & Accessories:</span>
                          <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                            {asset.accessories}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Processor / Specifications:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.processor || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>RAM / Memory:</span>
                        <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          {asset.ramSize || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Storage / Capacity:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.storage || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Display / Screen:</span>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                          {asset.monitorDetails || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Display Serial No:</span>
                        <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                          {asset.monitorSerialNo || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Data Backup Policy:</span>
                        <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                          {asset.dataBackup || 'N/A'}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Text Accessories fallback */}
                  {asset.accessories && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>37. Accessories & Peripherals:</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '4px' }}>
                        {asset.accessories.split(',').map((acc, idx) => {
                          const item = acc.trim();
                          if (!item) return null;
                          return (
                            <span
                              key={idx}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                backgroundColor: 'rgba(2, 132, 199, 0.09)',
                                color: 'var(--color-primary, #0284c7)',
                                border: '1px solid rgba(2, 132, 199, 0.22)',
                                padding: '0.2rem 0.55rem',
                                borderRadius: '4px',
                              }}
                            >
                              ✓ {item}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ASSOCIATED INDIVIDUAL PERIPHERALS, UPS & SCREENS (FOR PC / LAPTOP) */}
              {isParentWorkstation && associatedPeripherals.length > 0 && (
                <div className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Layers size={16} color="var(--primary)" />
                      <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                        Associated Peripherals, UPS & Displays ({associatedPeripherals.length})
                      </h3>
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Tracked as individual replaceable assets
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {associatedPeripherals.map((periph) => (
                      <div
                        key={periph._id || periph.assetNo}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                          padding: '0.6rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-surface-raised)',
                          border: '1px solid var(--border-default)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: '1 1 260px' }}>
                          <button
                            type="button"
                            onClick={() => onSelectAsset && onSelectAsset(periph)}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              cursor: onSelectAsset ? 'pointer' : 'default',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              fontSize: '0.78rem',
                              color: 'var(--primary)',
                            }}
                            title="Open individual asset details"
                          >
                            {periph.assetNo}
                          </button>
                          <span
                            className="badge"
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              backgroundColor: 'var(--primary-light)',
                              color: 'var(--primary)',
                              border: '1px solid var(--status-assigned-border)',
                            }}
                          >
                            {periph.deviceType}
                          </span>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {periph.make} {periph.model}
                          </span>
                          {(periph.specifications?.connectivity || periph.specifications?.screenSize) && (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              • {periph.specifications?.connectivity || periph.specifications?.screenSize}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span
                            className="badge"
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              backgroundColor: periph.status === 'Assigned' ? 'var(--status-assigned-bg)' : 'var(--status-available-bg)',
                              color: periph.status === 'Assigned' ? 'var(--status-assigned-text)' : 'var(--status-available-text)',
                            }}
                          >
                            {periph.status}
                          </span>
                          {onSelectAsset && (
                            <button
                              type="button"
                              onClick={() => onSelectAsset(periph)}
                              className="btn btn-outline btn-xs no-print"
                            >
                              View
                            </button>
                          )}
                          {periph.status === 'Assigned' && onReplace && (
                            <button
                              type="button"
                              onClick={() => {
                                onReplace(periph);
                                onClose();
                              }}
                              className="btn btn-outline btn-xs no-print"
                              style={{ color: '#0ea5e9', borderColor: 'rgba(14, 165, 233, 0.4)' }}
                              title="Replace this unit"
                            >
                              <RefreshCw size={12} />
                              <span>Replace</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 4: OPERATING SYSTEM & SOFTWARE LICENSES - ONLY SHOWN IF APPLICABLE */}
              {showSoftware && (
                <div className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <ShieldCheck size={16} color="#38bdf8" />
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      4. Operating System & Software Licensing
                    </h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', fontSize: '0.8rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>20. Windows:</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {asset.osVersion || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>21. Windows Type:</span>
                      <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                        {asset.windowsType || 'N/A'}
                      </div>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>22. Windows License Keys:</span>
                      {renderCredential(asset.windowsKey, 'windowsKey')}
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>23. Office Software’s:</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {asset.officeSoftware || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>25. Mail Software:</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {asset.mailSoftware || 'N/A'}
                      </div>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>24. Office License Keys:</span>
                      {renderCredential(asset.officeKey, 'officeKey')}
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>26. Custodian SAP ID:</span>
                      <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginTop: '2px' }}>
                        {asset.sapId || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>30. Other Software:</span>
                      <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginTop: '2px' }}>
                        {asset.otherSoftware || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 5: SYSTEM LOGIN & CREDENTIALS - ONLY SHOWN IF APPLICABLE */}
              {showCredentials && (
                <div className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <Key size={16} color="#f472b6" />
                    <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      5. Local Machine Credentials & Security Access
                    </h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', fontSize: '0.8rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>27. User Name (Login):</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                        {asset.loginUserName || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>28. New ID/Login Password:</span>
                      {renderCredential(asset.loginPassword, 'loginPassword')}
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>VNC Remote Password:</span>
                      {renderCredential(asset.vncPassword, 'vncPassword')}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 6: PROCUREMENT, WARRANTY & REMARKS (Cols 18, 19, 38) */}
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  <FileText size={16} color="#c084fc" />
                  <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    {showSoftware && showCredentials ? '6. Procurement, Inward & Warranty' : '4. Procurement, Inward & Warranty'}
                  </h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', fontSize: '0.8rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>18. Bill Copy & Date:</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.billCopyDate || asset.billNo || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>19. Warranty Details:</span>
                    <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                      {asset.warrantyDetails || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Working Condition:</span>
                    <div style={{ fontWeight: 700, color: '#34d399', marginTop: '2px' }}>
                      {asset.workingCondition || 'Good'}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>Vendor / Source:</span>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {asset.vendorName || 'N/A'}
                    </div>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>38. Remark:</span>
                    <div style={{ fontWeight: 500, color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {currentAsset.remarks || 'No remarks recorded.'}
                    </div>
                  </div>
                </div>

                {/* --- DEDICATED BILL & INVOICE IMAGE SECTION --- */}
                <div
                  style={{
                    marginTop: '1.25rem',
                    paddingTop: '1.15rem',
                    borderTop: '1px solid var(--border-default)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.65rem',
                      marginBottom: '0.85rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Receipt size={16} color="var(--primary)" />
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        18. Official Bill & Invoice Copy
                      </span>
                      {currentAsset.invoiceImage ? (
                        <>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '0.12rem 0.5rem',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(16, 185, 129, 0.12)',
                              color: '#059669',
                              border: '1px solid rgba(16, 185, 129, 0.28)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.3rem',
                            }}
                          >
                            <Check size={11} /> Bill Scan Attached
                          </span>
                          <label
                            className="no-print"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontSize: '0.72rem',
                              cursor: 'pointer',
                              color: includeBillInPrint ? 'var(--primary)' : 'var(--text-muted)',
                              fontWeight: includeBillInPrint ? 700 : 500,
                              marginLeft: '0.35rem',
                              userSelect: 'none',
                            }}
                            title="Attach full-size bill copy as Page 2 when printing"
                          >
                            <input
                              type="checkbox"
                              checked={includeBillInPrint}
                              onChange={(e) => setIncludeBillInPrint(e.target.checked)}
                              style={{ cursor: 'pointer', accentColor: 'var(--primary)' }}
                            />
                            <span>Include Full-Size in Print (Page 2)</span>
                          </label>
                        </>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            padding: '0.12rem 0.5rem',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'rgba(239, 68, 68, 0.08)',
                            color: '#dc2626',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                          }}
                        >
                          No Bill Attached
                        </span>
                      )}
                    </div>

                    {/* Action Controls (Upload, Enlarge, Download, Detach) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }} className="no-print">
                      <input
                        ref={billFileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        style={{ display: 'none' }}
                        onChange={handleBillUpload}
                      />
                      <button
                        type="button"
                        onClick={() => billFileInputRef.current?.click()}
                        disabled={uploadingBill}
                        className="btn btn-outline btn-xs"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <Upload size={12} />
                        <span>{uploadingBill ? 'Uploading...' : currentAsset.invoiceImage ? 'Change Bill Scan' : 'Attach Bill Image'}</span>
                      </button>

                      {currentAsset.invoiceImage && (
                        <>
                          <button
                            type="button"
                            onClick={() => printBillDirectly(currentAsset.invoiceImage, currentAsset)}
                            className="btn btn-outline btn-xs"
                            title="Directly Print Bill Document"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#0284c7' }}
                          >
                            <Printer size={12} />
                            <span>Print Bill</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setLightboxOpen(true)}
                            className="btn btn-primary btn-xs"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <ZoomIn size={12} />
                            <span>View Fullscreen</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadBill}
                            className="btn btn-outline btn-xs"
                            title="Download Bill Image / File"
                          >
                            <Download size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={handleDeleteBill}
                            disabled={uploadingBill}
                            className="btn btn-ghost btn-xs"
                            style={{ color: '#ef4444' }}
                            title="Remove Bill Document"
                          >
                            <Trash2 size={12} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail Preview or Empty Upload Dropzone */}
                  {currentAsset.invoiceImage ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <div
                        onClick={() => setLightboxOpen(true)}
                        style={{
                          position: 'relative',
                          borderRadius: 'var(--radius-md)',
                          overflow: 'hidden',
                          border: '1px solid var(--border-default)',
                          backgroundColor: 'var(--bg-surface-raised)',
                          cursor: 'pointer',
                          maxHeight: '340px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0.5rem',
                          transition: 'border-color 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-focus)')}
                        onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-default)')}
                        title="Click to view full screen with zoom and rotate"
                      >
                        {isPdfDocument ? (
                          pdfPreviewImage ? (
                            <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
                              <img
                                src={pdfPreviewImage}
                                alt="PDF Invoice Scan"
                                style={{
                                  maxWidth: '100%',
                                  maxHeight: '320px',
                                  objectFit: 'contain',
                                  borderRadius: 'var(--radius-sm)',
                                  display: 'block',
                                }}
                              />
                              <div
                                style={{
                                  position: 'absolute',
                                  top: '8px',
                                  left: '8px',
                                  backgroundColor: 'rgba(2, 132, 199, 0.92)',
                                  color: '#ffffff',
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  padding: '0.2rem 0.55rem',
                                  borderRadius: '4px',
                                  letterSpacing: '0.04em',
                                }}
                              >
                                PDF INVOICE • PAGE 1
                              </div>
                            </div>
                          ) : (
                            <div style={{ padding: '2.5rem 1.5rem', textAlign: 'center' }}>
                              <FileText size={44} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
                              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                                PDF Invoice Document Attached
                              </div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                                Click to view PDF in full screen lightbox, print, or download
                              </div>
                            </div>
                          )
                        ) : (
                          <>
                            <img
                              src={currentAsset.invoiceImage}
                              alt="Asset Purchase Bill"
                              style={{
                                maxWidth: '100%',
                                maxHeight: '320px',
                                objectFit: 'contain',
                                borderRadius: 'var(--radius-sm)',
                                display: 'block',
                              }}
                            />
                            <div
                              style={{
                                position: 'absolute',
                                bottom: '12px',
                                right: '12px',
                                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                                color: '#ffffff',
                                padding: '0.3rem 0.65rem',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.72rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                pointerEvents: 'none',
                                backdropFilter: 'blur(4px)',
                              }}
                            >
                              <ZoomIn size={12} /> Click to Enlarge / Zoom
                            </div>
                          </>
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.72rem',
                          color: 'var(--text-faint)',
                        }}
                      >
                        <span>
                          Reference: <strong>{currentAsset.billCopyDate || currentAsset.billNo || 'Official Purchase Bill'}</strong>
                        </span>
                        <span>Click preview to zoom in, rotate 90°, print, or download</span>
                      </div>
                    </div>
                  ) : (
                    /* Clean Dropzone for Missing Bill */
                    <div
                      onClick={() => billFileInputRef.current?.click()}
                      style={{
                        border: '2px dashed var(--border-default)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.75rem 1.5rem',
                        textAlign: 'center',
                        backgroundColor: 'var(--bg-surface-raised)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                        e.currentTarget.style.backgroundColor = 'var(--primary-light)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-default)';
                        e.currentTarget.style.backgroundColor = 'var(--bg-surface-raised)';
                      }}
                    >
                      <ImageIcon size={30} color="var(--primary)" style={{ margin: '0 auto 0.45rem', opacity: 0.8 }} />
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                        No Bill or Invoice Scan Attached
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Click here to upload OEM purchase bill photo, scanned invoice, or receipt
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', marginTop: '0.3rem' }}>
                        Supports JPG, PNG, WebP image scans & PDF documents (up to 10MB)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* OPTION B: TABBED VIEW (IF USER CHOOSES TABS MODE)              */}
          {/* ============================================================== */}
          {viewMode === 'tabs' && (
            <div>
              {tab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Current Custodian</span>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                      {asset.userName || 'Unassigned'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#38bdf8', marginTop: '2px' }}>
                      {asset.empCode ? `Code: ${asset.empCode}` : ''}
                    </div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Department & Plant</span>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                      {asset.department}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {asset.plant}
                    </div>
                  </div>
                  {showNetworkSection ? (
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Network Host</span>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
                        {asset.hostName || 'N/A'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                        {asset.ipAddress || 'N/A'}
                      </div>
                    </div>
                  ) : (
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Hardware Serial & Tag</span>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fbbf24', marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
                        {asset.sr || 'N/A'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#38bdf8', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                        Asset #{asset.assetNo || 'N/A'}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'specs' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Processor / CPU</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{asset.processor}</div>
                    </div>
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>RAM Memory</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{asset.ramSize}</div>
                    </div>
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Storage</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{asset.storage}</div>
                    </div>
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Display</span>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{asset.monitorDetails || 'N/A'}</div>
                    </div>
                    <div className="card" style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Data Backup</span>
                      <div style={{ fontWeight: 700, color: '#34d399', marginTop: '0.25rem' }}>{asset.dataBackup || 'Daily'}</div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'software' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Windows Edition</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{asset.osVersion}</div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Windows License Key</span>
                    {renderCredential(asset.windowsKey, 'windowsKey')}
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Office Software</span>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>{asset.officeSoftware}</div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Office License Key</span>
                    {renderCredential(asset.officeKey, 'officeKey')}
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>Local Login ID/Password</span>
                    {renderCredential(asset.loginPassword, 'loginPassword')}
                  </div>
                </div>
              )}

              {tab === 'assignment' && (
                <div className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Employee Allocation</h4>
                    {asset.userName && asset.userName !== 'Unassigned' && onInspectUser && (
                      <button
                        type="button"
                        onClick={handleInspectCustodian}
                        className="btn btn-outline btn-xs"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#38bdf8', borderColor: '#38bdf8', fontWeight: 700 }}
                      >
                        <User size={12} />
                        <span>Inspect User Profile →</span>
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                    <div><span style={{ color: 'var(--text-faint)' }}>Custodian:</span> <strong>{asset.userName}</strong></div>
                    <div><span style={{ color: 'var(--text-faint)' }}>Code:</span> <strong>{asset.empCode}</strong></div>
                    <div><span style={{ color: 'var(--text-faint)' }}>Email:</span> <strong>{asset.mailId}</strong></div>
                    <div><span style={{ color: 'var(--text-faint)' }}>Official Number:</span> <strong>{asset.officialNumber}</strong></div>
                  </div>
                </div>
              )}

              {tab === 'warranty' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="card" style={{ padding: '1.25rem' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>Warranty & Procurement</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                      <div><span style={{ color: 'var(--text-faint)' }}>Warranty Details:</span> <strong>{currentAsset.warrantyDetails || 'Standard Warranty'}</strong></div>
                      <div><span style={{ color: 'var(--text-faint)' }}>Bill Copy & Date:</span> <strong>{currentAsset.billCopyDate || currentAsset.billNo || 'N/A'}</strong></div>
                      <div><span style={{ color: 'var(--text-faint)' }}>Working Condition:</span> <strong>{currentAsset.workingCondition || 'Good'}</strong></div>
                      <div><span style={{ color: 'var(--text-faint)' }}>Vendor / Source:</span> <strong>{currentAsset.vendorName || 'Authorized OEM Partner'}</strong></div>
                    </div>
                  </div>

                  {/* Bill Image Viewer in Warranty Tab */}
                  <div className="card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Receipt size={16} color="var(--primary)" />
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Official Bill & Invoice Copy</h4>
                      </div>
                      {currentAsset.invoiceImage && (
                        <button
                          type="button"
                          onClick={() => printBillDirectly(currentAsset.invoiceImage, currentAsset)}
                          className="btn btn-outline btn-xs"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#0284c7' }}
                          title="Directly Print Bill Document"
                        >
                          <Printer size={12} />
                          <span>Print Bill</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => billFileInputRef.current?.click()}
                        disabled={uploadingBill}
                        className="btn btn-outline btn-xs"
                      >
                        <Upload size={12} />
                        <span>{uploadingBill ? 'Uploading...' : currentAsset.invoiceImage ? 'Change Bill Scan' : 'Attach Bill Image'}</span>
                      </button>
                    </div>

                    {currentAsset.invoiceImage ? (
                      <div
                        onClick={() => setLightboxOpen(true)}
                        style={{
                          borderRadius: 'var(--radius-md)',
                          overflow: 'hidden',
                          border: '1px solid var(--border-default)',
                          backgroundColor: 'var(--bg-surface-raised)',
                          cursor: 'pointer',
                          maxHeight: '280px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0.5rem',
                        }}
                      >
                        {isPdfDocument ? (
                          pdfPreviewImage ? (
                            <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
                              <img
                                src={pdfPreviewImage}
                                alt="PDF Invoice Scan"
                                style={{ maxWidth: '100%', maxHeight: '260px', objectFit: 'contain' }}
                              />
                              <div
                                style={{
                                  position: 'absolute',
                                  top: '6px',
                                  left: '6px',
                                  backgroundColor: 'rgba(2, 132, 199, 0.92)',
                                  color: '#ffffff',
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  padding: '0.15rem 0.45rem',
                                  borderRadius: '3px',
                                }}
                              >
                                PDF INVOICE • PAGE 1
                              </div>
                            </div>
                          ) : (
                            <div style={{ padding: '2rem', textAlign: 'center' }}>
                              <FileText size={36} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
                              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>PDF Invoice Document Attached</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Click to view full screen, print, or download</div>
                            </div>
                          )
                        ) : (
                          <img
                            src={currentAsset.invoiceImage}
                            alt="Asset Purchase Bill"
                            style={{ maxWidth: '100%', maxHeight: '260px', objectFit: 'contain' }}
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        onClick={() => billFileInputRef.current?.click()}
                        style={{
                          border: '2px dashed var(--border-default)',
                          borderRadius: 'var(--radius-md)',
                          padding: '1.5rem',
                          textAlign: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ImageIcon size={26} color="var(--primary)" style={{ margin: '0 auto 0.4rem', opacity: 0.8 }} />
                        <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>No bill image attached</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Click to upload invoice or purchase receipt</div>
                      </div>
                    )}
                  </div>

                  {/* Outside Maintenance & Service PO Record */}
                  {(currentAsset.lastMaintenancePoNumber || currentAsset.lastMaintenancePoAttachment?.fileUrl || currentAsset.serviceVendor || currentAsset.lastMaintenanceCost > 0) && (
                    <div className="card" style={{ padding: '1.25rem', border: '1px solid rgba(245, 158, 11, 0.35)', backgroundColor: 'rgba(245, 158, 11, 0.04)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Wrench size={16} color="#f59e0b" />
                          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                            Latest Outside Maintenance & Service PO
                          </h4>
                        </div>
                        {currentAsset.lastMaintenancePoAttachment?.fileUrl && (
                          <button
                            type="button"
                            onClick={() => openAttachmentDocument(currentAsset.lastMaintenancePoAttachment)}
                            className="btn btn-outline btn-xs"
                            style={{ borderColor: '#f59e0b', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <Paperclip size={12} />
                            <span>View Attached PO</span>
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.8rem' }}>
                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.72rem' }}>Service Vendor:</span>
                          <strong>{currentAsset.serviceVendor || 'External Partner'}</strong>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.72rem' }}>PO Number:</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#f59e0b' }}>
                            {currentAsset.lastMaintenancePoNumber || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.72rem' }}>Repair Cost:</span>
                          <strong style={{ color: '#0d9488' }}>₹{currentAsset.lastMaintenanceCost || 0}</strong>
                        </div>
                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.72rem' }}>Resolution:</span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {currentAsset.lastMaintenanceResolution || 'Repaired & verified'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'history' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {(!asset.history || asset.history.length === 0) ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-faint)' }}>
                      No historical lifecycle logs recorded for this machine.
                    </div>
                  ) : (
                    asset.history.map((h, i) => (
                      <div
                        key={h._id || i}
                        style={{
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--bg-surface-raised)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '1rem',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                            {h.action}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {h.details}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text-faint)', marginTop: '4px' }}>
                            Actor: {h.user || 'System Ingestion'}
                          </div>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-faint)', whiteSpace: 'nowrap' }}>
                          {h.date ? new Date(h.date).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        )}

        {/* Modal Footer with Actions */}
        <div
          className="modal-footer no-print"
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--border-default)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {asset.status === 'Available' && onAssign && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAssign(asset);
                }}
                className="btn btn-primary btn-sm"
                style={{ backgroundColor: '#059669', borderColor: '#059669' }}
              >
                <UserCheck size={14} />
                <span>Assign to Staff</span>
              </button>
            )}

            {asset.status === 'Assigned' && onTransfer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTransfer(asset);
                }}
                className="btn btn-primary btn-sm"
                style={{ backgroundColor: '#4f46e5', borderColor: '#4f46e5' }}
              >
                <ArrowRightLeft size={14} />
                <span>Transfer Custody</span>
              </button>
            )}

            {asset.status === 'Assigned' && onReturn && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReturn(asset);
                }}
                className="btn btn-outline btn-sm"
                style={{ color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)' }}
              >
                <Undo2 size={14} />
                <span>Return to Stock</span>
              </button>
            )}

            {asset.status === 'Under Maintenance' && (onMaintenanceReturn || onReturn) && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onMaintenanceReturn) onMaintenanceReturn(asset);
                  else onReturn(asset);
                }}
                className="btn btn-primary btn-sm"
                style={{ backgroundColor: '#059669', borderColor: '#059669' }}
              >
                <CheckCircle2 size={14} />
                <span>Record Return from Repair</span>
              </button>
            )}

            {onMaintenance && asset.status !== 'Under Maintenance' && asset.status !== 'Retired' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onMaintenance(asset);
                }}
                className="btn btn-outline btn-sm"
                style={{ color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.4)' }}
              >
                <Wrench size={14} />
                <span>Log Service</span>
              </button>
            )}

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(asset);
                }}
                className="btn btn-outline btn-sm"
              >
                <Edit3 size={14} />
                <span>Edit Asset</span>
              </button>
            )}

            {onRetire && asset.status !== 'Retired' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRetire(asset);
                }}
                className="btn btn-outline btn-sm"
                style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.35)' }}
                title="Decommission or retire asset"
              >
                <span>📦 Retire Asset</span>
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(asset);
                }}
                className="btn btn-ghost btn-sm"
                style={{ color: '#f87171' }}
                title="Permanently remove asset record"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            )}
          </div>

          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">
            Close
          </button>
        </div>

        {/* ============================================================== */}
        {/* OFFICIAL CORPORATE IT ASSET PRINT DOCUMENT (PRINT + PREVIEW)   */}
        {/* Executive Corporate Dossier — Detailed, Auditable, Impressive  */}
        {/* ============================================================== */}
        <div className={`official-print-document ${viewMode === 'print-preview' ? 'is-screen-preview' : ''}`}>
          {/* --- PAGE 1: IT ASSET SPECIFICATION, GOVERNANCE & ALLOCATION RECORD --- */}
          <div className="print-page print-page-1">
            <div className="doc-top-ribbon" />
            {/* Corporate Brand Header with Actual Vitromed Logo */}
            <div className="doc-header">
              <div className="doc-brand-block">
                <img src={logo} alt="Vitromed Logo" className="doc-logo" />
                <div>
                  <div className="doc-org-name">VITROMED HEALTHCARE</div>
                  <div className="doc-dept-name">INFORMATION TECHNOLOGY & INFRASTRUCTURE GOVERNANCE DIVISION</div>
                  <div className="doc-title-row">
                    <span className="doc-title">IT Asset Specification, Custody & Verification Dossier</span>
                    <span className="doc-class-badge">Controlled Record • ISO / ITAM</span>
                  </div>
                </div>
              </div>
              <div className="doc-meta-card">
                <div className="doc-meta-row">
                  <span className="meta-lbl">DOC REF:</span>
                  <span className="meta-val font-mono">VTR/IT/{currentAsset.assetNo || currentAsset.sn || '001'}</span>
                </div>
                <div className="doc-meta-row">
                  <span className="meta-lbl">PRINTED ON:</span>
                  <span className="meta-val">{new Date().toLocaleDateString('en-GB')} • {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="doc-meta-row">
                  <span className="meta-lbl">FACILITY / CAT:</span>
                  <span className="meta-val">{currentAsset.plant || 'Vitromed'} • {currentAsset.category || currentAsset.deviceType || 'IT'}</span>
                </div>
                <div className="doc-meta-row">
                  <span className="meta-lbl">ASSET STATUS:</span>
                  <span
                    className="meta-val status-pill"
                    style={{
                      backgroundColor: printStatusTone.bg,
                      color: printStatusTone.color,
                      border: `1px solid ${printStatusTone.border}`,
                    }}
                  >
                    {currentAsset.status || 'Active'}
                  </span>
                </div>
                <div className="doc-meta-row" style={{ marginTop: '3px', justifyContent: 'center' }}>
                  <svg ref={docBarcodeRef} style={{ maxHeight: '22px', maxWidth: '150px', display: 'block' }}></svg>
                </div>
              </div>
            </div>

            {/* Dark Navy Executive Hero Overview Strip */}
            <div className="doc-hero-bar">
              <div className="hero-stat">
                <span className="hero-lbl">ASSET TAG ID</span>
                <span className="hero-val-lg">#{currentAsset.assetNo || 'N/A'}</span>
                <span className="hero-sub">Cond: {currentAsset.workingCondition || currentAsset.condition || 'Good'}</span>
              </div>
              <div className="hero-stat">
                <span className="hero-lbl">HARDWARE SERIAL NO.</span>
                <span className="hero-val-mono">{currentAsset.sr || 'N/A'}</span>
                <span className="hero-sub">PO: {currentAsset.poNumber || currentAsset.po || 'N/A'}</span>
              </div>
              <div className="hero-stat">
                <span className="hero-lbl">SYSTEM MAKE & MODEL</span>
                <span className="hero-val">{formatMakeModel(currentAsset.make, currentAsset.model)}</span>
                <span className="hero-sub">{currentAsset.deviceType || 'Hardware Asset'}</span>
              </div>
              <div className="hero-stat">
                <span className="hero-lbl">CURRENT CUSTODIAN</span>
                <span className="hero-val">{currentAsset.userName || 'Unassigned'}</span>
                <span className="hero-sub">{currentAsset.empCode ? `ID: ${currentAsset.empCode}` : (currentAsset.department || 'Central Stock')}</span>
              </div>
              <div className="hero-stat">
                {showNetworkSection ? (
                  <>
                    <span className="hero-lbl">ENDPOINT / IP IDENTITY</span>
                    <span className="hero-val-mono">{currentAsset.hostName || 'N/A'}</span>
                    <span className="hero-sub">{currentAsset.ipAddress || 'IP N/A'}</span>
                  </>
                ) : (
                  <>
                    <span className="hero-lbl">{pairedParent ? 'PAIRED WORKSTATION' : 'PLANT & LOCATION'}</span>
                    <span className="hero-val-mono">{pairedParent ? `#${pairedParent.assetNo}` : (currentAsset.plant || 'Vitromed')}</span>
                    <span className="hero-sub">{pairedParent ? `${pairedParent.userName || pairedParent.hostName || pairedParent.deviceType}` : (currentAsset.department || 'General')}</span>
                  </>
                )}
              </div>
            </div>

            {/* Paired Parent Workstation Association Strip (for Peripherals) */}
            {(pairedParent || pairedParentNo) && (
              <div className="doc-linked-banner">
                <div>
                  <strong>ASSOCIATED PARENT WORKSTATION:</strong>{' '}
                  <span className="font-mono font-bold">#{pairedParent?.assetNo || pairedParentNo}</span>
                  {pairedParent && (
                    <span>
                      {' '}• {pairedParent.deviceType} ({formatMakeModel(pairedParent.make, pairedParent.model)})
                      {pairedParent.hostName ? ` • Host: ${pairedParent.hostName}` : ''}
                      {pairedParent.ipAddress && pairedParent.ipAddress !== 'N/A' ? ` (${pairedParent.ipAddress})` : ''}
                    </span>
                  )}
                </div>
                {pairedParent?.userName && (
                  <span>Custodian: <strong>{pairedParent.userName}</strong></span>
                )}
              </div>
            )}

            {/* ROW 1: CUSTODIAN & LOCATION (Left) + NETWORK & SECURITY / MASTER IDENTITY (Right) */}
            <div className="doc-section-row">
              {/* 1. Custodian, Organization & Location Details */}
              <div className="doc-card">
                <div className="doc-card-header">
                  <span className="doc-card-title"><span className="card-dot"></span><span>1. Custodian, Organization & Location</span></span>
                  <span className="doc-card-badge">{currentAsset.userStatus || 'Active'}</span>
                </div>
                <div className="doc-card-body">
                  <div className="kv-row">
                    <div className="kv-item"><span className="kv-lbl">Assigned Custodian</span><span className="kv-val font-bold">{currentAsset.userName || 'Unassigned'}</span></div>
                    <div className="kv-item"><span className="kv-lbl">Emp. Code / SAP ID</span><span className="kv-val font-mono font-bold">{currentAsset.empCode || 'N/A'}{currentAsset.sapId ? ` / ${currentAsset.sapId}` : ''}</span></div>
                  </div>
                  <div className="kv-row">
                    <div className="kv-item"><span className="kv-lbl">Department</span><span className="kv-val font-bold">{currentAsset.department || 'N/A'}</span></div>
                    <div className="kv-item"><span className="kv-lbl">Plant / Location</span><span className="kv-val font-bold">{currentAsset.plant || 'Vitromed'}{currentAsset.subLocation ? ` (${currentAsset.subLocation})` : ''}</span></div>
                  </div>
                  <div className="kv-row">
                    <div className="kv-item"><span className="kv-lbl">Official Email</span><span className="kv-val">{currentAsset.mailId || 'N/A'}</span></div>
                    <div className="kv-item"><span className="kv-lbl">Official Phone</span><span className="kv-val font-mono">{currentAsset.officialNumber || 'N/A'}</span></div>
                  </div>
                </div>
              </div>

              {/* 2. Network & Endpoint Configuration / Facility Identity */}
              {showNetworkSection ? (
                <div className="doc-card">
                  <div className="doc-card-header">
                    <span className="doc-card-title"><span className="card-dot"></span><span>2. Network & Endpoint Security</span></span>
                    <span className="doc-card-badge">{currentAsset.pcGroup || 'Network'}</span>
                  </div>
                  <div className="doc-card-body">
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Host-Name</span><span className="kv-val font-bold font-mono">{currentAsset.hostName || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">IPv4 Address</span><span className="kv-val font-bold font-mono">{currentAsset.ipAddress || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">MAC / Mgmt IP</span><span className="kv-val font-mono">{currentAsset.macAddress || currentAsset.managementIp || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">PC Group / Domain</span><span className="kv-val">{currentAsset.pcGroup || (isNetwork ? 'Workgroup' : 'N/A')}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Antivirus Suite</span><span className="kv-val font-bold">{currentAsset.antivirus || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">eScan Policy</span><span className="kv-val">{currentAsset.escanPolicy || 'N/A'}</span></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="doc-card">
                  <div className="doc-card-header">
                    <span className="doc-card-title"><span className="card-dot"></span><span>2. Master Identity & Deployment</span></span>
                    <span className="doc-card-badge">{currentAsset.category || 'Hardware'}</span>
                  </div>
                  <div className="doc-card-body">
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Plant Facility</span><span className="kv-val font-bold">{currentAsset.plant || 'Vitromed'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Asset Tag</span><span className="kv-val font-bold font-mono">#{currentAsset.assetNo || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Hardware Serial</span><span className="kv-val font-mono font-bold">{currentAsset.sr || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Physical Condition</span><span className="kv-val font-bold" style={{ color: '#059669' }}>{currentAsset.workingCondition || currentAsset.condition || 'Good'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Building / Floor</span><span className="kv-val">{[currentAsset.building, currentAsset.floor, currentAsset.cabin].filter(Boolean).join(' • ') || currentAsset.subLocation || 'Standard Workspace'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Authorized Vendor</span><span className="kv-val">{currentAsset.vendorName || 'N/A'}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ROW 2: HARDWARE SPECIFICATIONS + OS / PROCUREMENT */}
            <div className="doc-section-row">
              {/* 3. Hardware Specifications & Technical Configuration */}
              <div className="doc-card">
                <div className="doc-card-header">
                  <span className="doc-card-title"><span className="card-dot"></span><span>3. Hardware & Technical Specifications</span></span>
                  <span className="doc-card-badge">{currentAsset.deviceType || 'Hardware'}</span>
                </div>
                <div className="doc-card-body">
                  <div className="kv-row">
                    <div className="kv-item"><span className="kv-lbl">System Type</span><span className="kv-val font-bold">{currentAsset.deviceType || 'Hardware Asset'}</span></div>
                    <div className="kv-item"><span className="kv-lbl">Brand & Model</span><span className="kv-val font-bold">{formatMakeModel(currentAsset.make, currentAsset.model)}</span></div>
                  </div>
                  {isComputing ? (
                    <>
                      <div className="kv-row">
                        <div className="kv-item full-width"><span className="kv-lbl">Processor / CPU Architecture</span><span className="kv-val font-bold">{currentAsset.processor || currentAsset.specifications?.serverCpu || 'N/A'}</span></div>
                      </div>
                      <div className="kv-row">
                        <div className="kv-item"><span className="kv-lbl">RAM / Memory</span><span className="kv-val font-bold">{currentAsset.ramSize || currentAsset.specifications?.serverRam || 'N/A'}</span></div>
                        <div className="kv-item"><span className="kv-lbl">Storage / RAID</span><span className="kv-val">{currentAsset.storage || currentAsset.specifications?.serverRaid || 'N/A'}</span></div>
                      </div>
                      <div className="kv-row">
                        <div className="kv-item"><span className="kv-lbl">Primary Display</span><span className="kv-val">{currentAsset.monitorDetails || 'N/A'}</span></div>
                        <div className="kv-item"><span className="kv-lbl">Display S/N</span><span className="kv-val font-mono">{currentAsset.monitorSerialNo || 'N/A'}</span></div>
                      </div>
                      <div className="kv-row">
                        <div className="kv-item"><span className="kv-lbl">Data Backup Policy</span><span className="kv-val font-bold">{currentAsset.dataBackup || 'N/A'}</span></div>
                        <div className="kv-item"><span className="kv-lbl">Accessories</span><span className="kv-val">{currentAsset.accessories || 'N/A'}</span></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="kv-row">
                        <div className="kv-item full-width"><span className="kv-lbl">Primary Specs / Rating</span><span className="kv-val font-bold">{currentAsset.processor || 'Standard Specification'}</span></div>
                      </div>
                      <div className="kv-row">
                        <div className="kv-item"><span className="kv-lbl">Configuration / Port</span><span className="kv-val">{currentAsset.storage || 'N/A'}</span></div>
                        <div className="kv-item"><span className="kv-lbl">Accessories</span><span className="kv-val">{currentAsset.accessories || 'N/A'}</span></div>
                      </div>
                    </>
                  )}
                  {extraPrintSpecs.length > 0 && (
                    <div className="spec-pills-grid">
                      {extraPrintSpecs.slice(0, 9).map(([k, v]) => (
                        <div key={k} className="kv-item">
                          <span className="kv-lbl">{formatSpecLabel(k)}</span>
                          <span className="kv-val font-bold">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 4. Operating System & Software Licensing OR Procurement & Warranty (if non-computing) */}
              {showSoftware ? (
                <div className="doc-card">
                  <div className="doc-card-header">
                    <span className="doc-card-title"><span className="card-dot"></span><span>4. Operating System & Software Licenses</span></span>
                    <span className="doc-card-badge">{currentAsset.windowsType || 'Licensed'}</span>
                  </div>
                  <div className="doc-card-body">
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Windows OS Edition</span><span className="kv-val font-bold">{currentAsset.osVersion || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">License Channel</span><span className="kv-val">{currentAsset.windowsType || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item full-width"><span className="kv-lbl">OS Product Key</span><span className="kv-val font-mono font-bold">{currentAsset.windowsKey || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Office Productivity Suite</span><span className="kv-val font-bold">{currentAsset.officeSoftware || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Mail Client</span><span className="kv-val">{currentAsset.mailSoftware || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item full-width"><span className="kv-lbl">Office License Key</span><span className="kv-val font-mono font-bold">{currentAsset.officeKey || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">ERP / Other Software</span><span className="kv-val">{currentAsset.otherSoftware || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Working Condition</span><span className="kv-val font-bold" style={{ color: '#059669' }}>{currentAsset.workingCondition || 'Good'}</span></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="doc-card">
                  <div className="doc-card-header">
                    <span className="doc-card-title"><span className="card-dot"></span><span>4. Procurement, Financial & Warranty</span></span>
                    <span className="doc-card-badge">{currentAsset.vendorName ? 'Verified' : 'Registry'}</span>
                  </div>
                  <div className="doc-card-body">
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Vendor / Partner</span><span className="kv-val font-bold">{currentAsset.vendorName || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">PO / Invoice No.</span><span className="kv-val font-mono">{currentAsset.poNumber || currentAsset.po || 'N/A'} / {currentAsset.invoiceNumber || currentAsset.billNo || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Purchase / Bill Date</span><span className="kv-val font-bold">{formatDateValue(currentAsset.purchaseDate || currentAsset.billCopyDate)}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Purchase Value</span><span className="kv-val font-mono font-bold">{formatCurrencyINR(currentAsset.purchasePrice)}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Warranty Expiry</span><span className="kv-val font-bold">{formatDateValue(currentAsset.warrantyExpiry)}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Warranty Coverage</span><span className="kv-val">{currentAsset.warrantyDetails || 'N/A'}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item full-width"><span className="kv-lbl">IT Governance Remarks</span><span className="kv-val">{currentAsset.remarks || 'No remarks recorded.'}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ASSOCIATED & PAIRED PERIPHERALS TABLE (for Workstations with attached units) */}
            {associatedPeripherals.length > 0 && (
              <div className="doc-card doc-section-full">
                <div className="doc-card-header">
                  <span className="doc-card-title"><span className="card-dot"></span><span>3A. Paired Peripherals & Workstation Bundle</span></span>
                  <span className="doc-card-badge">{associatedPeripherals.length} Attached Asset(s)</span>
                </div>
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Asset Tag</th>
                      <th>Device Type</th>
                      <th>Make & Model</th>
                      <th>Serial Number</th>
                      <th>Status</th>
                      <th>Specifications</th>
                    </tr>
                  </thead>
                  <tbody>
                    {associatedPeripherals.map((p, idx) => (
                      <tr key={p._id || idx}>
                        <td className="font-bold">{idx + 1}</td>
                        <td className="font-mono font-bold" style={{ color: '#0369a1' }}>#{p.assetNo || 'N/A'}</td>
                        <td className="font-bold">{p.deviceType || 'Peripheral'}</td>
                        <td>{formatMakeModel(p.make, p.model)}</td>
                        <td className="font-mono">{p.sr || 'N/A'}</td>
                        <td className="font-bold">{p.status || 'Assigned'}</td>
                        <td>{[p.processor, p.storage, p.specifications?.screenSize, p.specifications?.upsCapacity].filter(Boolean).join(' • ') || 'Standard'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* ROW 3: LOCAL CREDENTIALS + PROCUREMENT & WARRANTY (for Computing / Software systems) */}
            {(showCredentials || showSoftware) && (
              <div className="doc-section-row">
                {showCredentials && (
                  <div className="doc-card">
                    <div className="doc-card-header">
                      <span className="doc-card-title"><span className="card-dot"></span><span>5. Local Access & Remote Administration</span></span>
                      <span className="doc-card-badge">Confidential</span>
                    </div>
                    <div className="doc-card-body">
                      <div className="kv-row">
                        <div className="kv-item"><span className="kv-lbl">Local Login User</span><span className="kv-val font-mono font-bold">{currentAsset.loginUserName || 'N/A'}</span></div>
                        <div className="kv-item"><span className="kv-lbl">Login Password</span><span className="kv-val font-mono font-bold">{currentAsset.loginPassword || 'N/A'}</span></div>
                      </div>
                      <div className="kv-row">
                        <div className="kv-item full-width"><span className="kv-lbl">VNC / Remote Support Passcode</span><span className="kv-val font-mono">{currentAsset.vncPassword || 'N/A'}</span></div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="doc-card" style={!showCredentials ? { gridColumn: '1 / -1' } : undefined}>
                  <div className="doc-card-header">
                    <span className="doc-card-title"><span className="card-dot"></span><span>{showCredentials ? '6.' : '5.'} Procurement, Financial & OEM Warranty</span></span>
                    <span className="doc-card-badge">{currentAsset.invoiceImage ? 'Bill On File' : 'Master Data'}</span>
                  </div>
                  <div className="doc-card-body">
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Vendor / Source</span><span className="kv-val font-bold">{currentAsset.vendorName || 'N/A'}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Bill / PO Ref</span><span className="kv-val font-mono">{currentAsset.billCopyDate || currentAsset.billNo || currentAsset.invoiceNumber || 'N/A'}{currentAsset.poNumber ? ` (PO: ${currentAsset.poNumber})` : ''}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item"><span className="kv-lbl">Purchase Value</span><span className="kv-val font-mono font-bold">{formatCurrencyINR(currentAsset.purchasePrice)}</span></div>
                      <div className="kv-item"><span className="kv-lbl">Warranty Coverage / Expiry</span><span className="kv-val font-bold">{currentAsset.warrantyDetails || formatDateValue(currentAsset.warrantyExpiry)}</span></div>
                    </div>
                    <div className="kv-row">
                      <div className="kv-item full-width"><span className="kv-lbl">IT Remarks & Notes</span><span className="kv-val">{currentAsset.remarks || 'No remarks recorded.'}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LIFECYCLE & AUDIT TRAIL HISTORY */}
            <div className="doc-card doc-section-full">
              <div className="doc-card-header">
                <span className="doc-card-title"><span className="card-dot"></span><span>Lifecycle & Audit Verification Log</span></span>
                <span className="doc-card-badge">{(currentAsset.history || []).length} Recorded Event(s)</span>
              </div>
              <table className="doc-table">
                <thead>
                  <tr>
                    <th style={{ width: '56px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                    <th style={{ width: '16%' }}>Date</th>
                    <th style={{ width: '20%' }}>Lifecycle Action</th>
                    <th style={{ width: '20%' }}>Authorized Actor</th>
                    <th>Audit Summary & Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {(currentAsset.history && currentAsset.history.length > 0) ? (
                    currentAsset.history.slice(0, 5).map((h, i) => (
                      <tr key={i}>
                        <td className="font-mono" style={{ textAlign: 'center' }}>{i + 1}</td>
                        <td className="font-mono">{h.date ? new Date(h.date).toLocaleDateString('en-GB') : 'N/A'}</td>
                        <td className="font-bold">{h.action || 'Update'}</td>
                        <td>{h.user || 'IT System'}</td>
                        <td>{h.details || 'Verified status recorded in ITAM registry.'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="font-mono" style={{ textAlign: 'center' }}>1</td>
                      <td className="font-mono">{formatDateValue(currentAsset.createdAt)}</td>
                      <td className="font-bold">Registered / Verified</td>
                      <td>IT Operations</td>
                      <td>Baseline hardware record active in Vitromed IT Asset Registry.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Physical Verification Audit Checklist Strip */}
            <div className="doc-audit-checklist">
              <div className="check-cell"><span className="check-box" /><span>Asset Tag Verified</span></div>
              <div className="check-cell"><span className="check-box" /><span>Physical Condition OK</span></div>
              <div className="check-cell"><span className="check-box" /><span>AV & Security Compliant</span></div>
              <div className="check-cell"><span className="check-box" /><span>Accessories Reconciled</span></div>
            </div>

            {/* Official 3-Column Executive Authorization Block */}
            <div className="doc-sign-block">
              <div className="sign-box">
                <div className="sign-title">PREPARED & ISSUED BY</div>
                <div className="sign-spacer"></div>
                <div className="sign-line"></div>
                <div className="sign-role">IT Infrastructure Engineer</div>
                <div className="sign-date">Sign & Date: ____________________</div>
              </div>
              <div className="sign-box">
                <div className="sign-title">VERIFIED & AUDITED BY</div>
                <div className="sign-spacer"></div>
                <div className="sign-line"></div>
                <div className="sign-role">IT Head / Plant Manager</div>
                <div className="sign-date">Sign & Date: ____________________</div>
              </div>
              <div className="sign-box">
                <div className="sign-title">ACKNOWLEDGED & RECEIVED BY</div>
                <div className="sign-spacer"></div>
                <div className="sign-line"></div>
                <div className="sign-role">{currentAsset.userName || 'Assigned Custodian'}{currentAsset.empCode ? ` (${currentAsset.empCode})` : ''}</div>
                <div className="sign-date">Sign & Date: ____________________</div>
              </div>
            </div>

            {/* Legal / Confidential Disclaimer Notice */}
            <div className="doc-disclaimer">
              CONFIDENTIAL GOVERNANCE RECORD: This dossier certifies the technical specifications, custody allocation, and audit verification of corporate IT equipment owned by Vitromed Healthcare.
              The assigned custodian assumes responsibility for physical safeguarding, adherence to cybersecurity policies, and prompt handover upon transfer or separation.
            </div>

            {/* Document Footer */}
            <div className="doc-footer">
              <span>Vitromed Healthcare • IT Asset Management System (VTR/IT/{currentAsset.assetNo || currentAsset.sn || '001'})</span>
              <span>Page 1 of {includeBillInPrint && currentAsset?.invoiceImage ? '2' : '1'}</span>
            </div>
          </div>

          {/* --- PAGE 2: OPTIONAL FULL-SIZE BILL / INVOICE COPY --- */}
          {includeBillInPrint && currentAsset?.invoiceImage && (
            <div className="print-page print-page-bill">
              <div className="doc-top-ribbon" />
              <div className="doc-header">
                <div className="doc-brand-block">
                  <img src={logo} alt="Vitromed Logo" className="doc-logo" />
                  <div>
                    <div className="doc-org-name">VITROMED HEALTHCARE</div>
                    <div className="doc-dept-name">INFORMATION TECHNOLOGY & INFRASTRUCTURE GOVERNANCE DIVISION</div>
                    <div className="doc-title-row">
                      <span className="doc-title">ANNEXURE A: ORIGINAL PURCHASE INVOICE / BILL COPY</span>
                      <span className="doc-class-badge">Financial Evidence</span>
                    </div>
                  </div>
                </div>
                <div className="doc-meta-card">
                  <div className="doc-meta-row">
                    <span className="meta-lbl">ASSET TAG:</span>
                    <span className="meta-val font-mono">#{currentAsset.assetNo || 'N/A'}</span>
                  </div>
                  <div className="doc-meta-row">
                    <span className="meta-lbl">HARDWARE S/N:</span>
                    <span className="meta-val font-mono">{currentAsset.sr || 'N/A'}</span>
                  </div>
                  <div className="doc-meta-row">
                    <span className="meta-lbl">EQUIPMENT:</span>
                    <span className="meta-val">{formatMakeModel(currentAsset.make, currentAsset.model)}</span>
                  </div>
                  <div className="doc-meta-row">
                    <span className="meta-lbl">BILL REF:</span>
                    <span className="meta-val">{currentAsset.billCopyDate || currentAsset.billNo || 'Official Bill'}</span>
                  </div>
                </div>
              </div>

              {/* Metadata ribbon under header */}
              <div className="bill-meta-ribbon">
                <span>Custodian: <strong>{currentAsset.userName || 'Unassigned'}</strong> ({currentAsset.department || 'IT'})</span>
                <span>Facility: <strong>{currentAsset.plant || 'Vitromed'}</strong></span>
                <span>Vendor: <strong>{currentAsset.vendorName || 'Authorized Partner'}</strong></span>
              </div>

              {/* Centered Bill Container */}
              <div className="bill-fullsize-container">
                {isPdfDocument ? (
                  pdfPreviewImage ? (
                    <>
                      <img
                        src={pdfPreviewImage}
                        alt={`Purchase Invoice PDF - Asset #${currentAsset.assetNo || currentAsset.sr}`}
                        className="bill-fullsize-image"
                        loading="eager"
                        decoding="sync"
                      />
                      <div className="bill-caption">
                        Original Purchase Invoice Document Scan (Page 1) • Asset #{currentAsset.assetNo || currentAsset.sr} • Ref: {currentAsset.billCopyDate || currentAsset.billNo || 'Purchase Invoice'}
                      </div>
                    </>
                  ) : (
                    <div className="bill-voucher-fallback">
                      <div className="bill-voucher-badge">AUTHENTICATED PURCHASE INVOICE ATTACHED</div>
                      <div className="bill-voucher-title">{currentAsset.billCopyDate || currentAsset.billNo || 'Purchase Invoice Document'}</div>
                      <div className="bill-voucher-grid">
                        <div><span>Supplier / Vendor:</span> <strong>{currentAsset.vendorName || currentAsset.vendor || 'Authorized Partner'}</strong></div>
                        <div><span>Asset Tag:</span> <strong>#{currentAsset.assetNo || 'N/A'}</strong></div>
                        <div><span>Serial Number:</span> <strong>{currentAsset.sr || 'N/A'}</strong></div>
                        <div><span>Bill Date / Ref:</span> <strong>{currentAsset.billCopyDate || currentAsset.billNo || 'Official Bill'}</strong></div>
                        <div><span>Purchase Order (PO):</span> <strong>{currentAsset.po || currentAsset.poNumber || 'N/A'}</strong></div>
                        <div><span>Attachment Format:</span> <strong>Portable Document Format (Vector PDF)</strong></div>
                      </div>
                      <div className="bill-voucher-note">
                        Official IT Hardware Annexure • Vitromed Healthcare IT Asset Registry
                      </div>
                    </div>
                  )
                ) : (
                  <>
                    <img
                      src={currentAsset.invoiceImage}
                      alt={`Purchase Bill - Asset #${currentAsset.assetNo || currentAsset.sr}`}
                      className="bill-fullsize-image"
                      loading="eager"
                      decoding="sync"
                    />
                    <div className="bill-caption">
                      Purchase Invoice / Billing Document Scan • Asset #{currentAsset.assetNo || currentAsset.sr}
                    </div>
                  </>
                )}
              </div>

              <div className="doc-footer">
                <span>Official Property of Vitromed Healthcare • Annexure: Purchase Bill Record</span>
                <span>Page 2 of 2</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* INTERACTIVE FULLSCREEN BILL LIGHTBOX MODAL                      */}
      {/* ============================================================== */}
      {lightboxOpen && currentAsset.invoiceImage && (
        <div
          className="modal-overlay"
          style={{
            zIndex: 1200,
            padding: '1.25rem',
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(10px)',
          }}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '960px',
              maxHeight: '92vh',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-default)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Toolbar Header */}
            <div
              style={{
                padding: '0.85rem 1.25rem',
                borderBottom: '1px solid var(--border-default)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'var(--bg-surface-raised)',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Receipt size={18} color="var(--primary)" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    Purchase Bill / Invoice — {currentAsset.assetNo ? `Asset #${currentAsset.assetNo}` : currentAsset.sr}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {currentAsset.make} {currentAsset.model} • {currentAsset.plant || 'Vitromed'}
                  </div>
                </div>
              </div>

              {/* Action & Zoom Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                {!isPdfDocument && (
                  <>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.max(0.5, parseFloat((z - 0.25).toFixed(2))))}
                      className="btn btn-outline btn-xs"
                      title="Zoom Out"
                    >
                      <ZoomOut size={13} />
                    </button>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        minWidth: '46px',
                        textAlign: 'center',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.min(3, parseFloat((z + 0.25).toFixed(2))))}
                      className="btn btn-outline btn-xs"
                      title="Zoom In"
                    >
                      <ZoomIn size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      className="btn btn-outline btn-xs"
                      title="Rotate 90 Degrees"
                    >
                      <RotateCw size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => { setZoomLevel(1); setRotation(0); }}
                      className="btn btn-ghost btn-xs"
                      title="Reset Zoom & Rotation"
                    >
                      Reset
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleDownloadBill}
                  className="btn btn-primary btn-xs"
                  title="Download Bill File"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => printBillDirectly(currentAsset.invoiceImage, currentAsset)}
                  className="btn btn-outline btn-xs"
                  title="Print Bill Document Directly"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Printer size={13} />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="btn btn-ghost btn-icon btn-xs"
                  title="Close (Esc)"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Lightbox Body Viewport */}
            <div
              style={{
                flex: 1,
                overflow: 'auto',
                padding: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                minHeight: '450px',
              }}
            >
              {isPdfDocument ? (
                <iframe
                  src={currentAsset.invoiceImage}
                  title="Bill PDF"
                  style={{ width: '100%', height: '580px', border: 'none', borderRadius: 'var(--radius-md)' }}
                />
              ) : (
                <div style={{ overflow: 'auto', maxWidth: '100%', maxHeight: '100%', textAlign: 'center' }}>
                  <img
                    src={currentAsset.invoiceImage}
                    alt="Full Size Bill Scan"
                    style={{
                      transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                      transformOrigin: 'center center',
                      transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                      maxWidth: '100%',
                      maxHeight: '75vh',
                      objectFit: 'contain',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: '0 12px 36px rgba(0, 0, 0, 0.5)',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showLabelModal && (
        <AssetLabelModal
          asset={currentAsset}
          allAssets={assets}
          onClose={() => setShowLabelModal(false)}
        />
      )}
    </div>
  );
}