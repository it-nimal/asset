import React, { useState, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  X,
  Layers,
  Database,
  Sparkles,
  RefreshCw,
  Search,
  Filter,
  Trash2,
  Users,
  Laptop,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  FolderUp,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';
import {
  MASTER_38_COLUMNS,
  SAMPLE_MASTER_ROWS,
  EMPLOYEE_COLUMNS,
  downloadInwardExcelTemplate,
  downloadInwardCSVTemplate,
  downloadEmployeeExcelTemplate,
  downloadEmployeeCSVTemplate,
} from '../../utils/excelTemplate';
import { formatDepartmentAssetTag } from '../../utils/assetTag';

export { MASTER_38_COLUMNS, EMPLOYEE_COLUMNS };
export const SAMPLE_MASTER_ROW = SAMPLE_MASTER_ROWS[0];

export default function BulkImportExportModal({
  isOpen,
  onClose,
  onImportSuccess,
  initialMode = 'assets',
}) {
  const fileInputRef = useRef(null);
  const workbookRef = useRef(null);
  const { user } = useAuth();
  const toast = useToast();

  // Mode: 'assets' (Hardware Fleet / Inward) | 'employees' (Workforce Users)
  const [mode, setMode] = useState(initialMode);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [availableSheets, setAvailableSheets] = useState([]);
  const [currentSheet, setCurrentSheet] = useState('');
  const [parsedRows, setParsedRows] = useState([]);
  const [detectedType, setDetectedType] = useState(null); // 'assets' | 'employees' | null
  const [overwrite, setOverwrite] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [importSummary, setImportSummary] = useState(null);

  // Preview filtering & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'assigned' | 'unassigned' | 'active' | 'exited'
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllRows, setShowAllRows] = useState(false);
  const [showMappingDrawer, setShowMappingDrawer] = useState(false);
  const [showHelpGuide, setShowHelpGuide] = useState(false);

  const PAGE_SIZE = 8;

  // Format file size
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  // Smart Sheet Data Extractor (detects header row position if title banner exists)
  const parseSheetData = (workbook, sheetName) => {
    if (!workbook || !sheetName) return [];
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) return [];

    // Use raw: false so Excel dates and formatted numbers preserve their display strings
    const rawAoa = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: false });
    if (!Array.isArray(rawAoa) || rawAoa.length === 0) return [];

    let headerRowIdx = -1;
    let bestMatchCount = 0;
    const headerKeywords = [
      'asset',
      'assest',
      'serial',
      'make',
      'model',
      'plant',
      'name',
      'dept',
      'department',
      'type',
      'sn',
      's/n',
      'sr',
      'tag',
      'brand',
      'custodian',
      'status',
      'employee',
      'emp',
      'mail',
      'email',
      'designation',
      'phone',
      'sap',
    ];

    for (let r = 0; r < Math.min(rawAoa.length, 15); r++) {
      const row = rawAoa[r];
      if (!Array.isArray(row)) continue;
      const matchCount = row.filter((c) => {
        if (!c) return false;
        const s = String(c).toLowerCase().replace(/[^a-z0-9]/g, '');
        return s.length > 0 && headerKeywords.some((kw) => s.includes(kw));
      }).length;

      if (matchCount >= 2 && matchCount > bestMatchCount) {
        bestMatchCount = matchCount;
        headerRowIdx = r;
      }
    }

    if (headerRowIdx === -1) {
      const standard = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });
      return standard.filter(
        (r) => r && Object.values(r).some((v) => v !== '' && v !== null && v !== undefined && String(v).trim() !== '')
      );
    }

    const headerCounts = {};
    const headers = rawAoa[headerRowIdx].map((h, colIdx) => {
      const raw = String(h || '').trim();
      if (!raw) return `Column_${colIdx + 1}`;
      const norm = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
      headerCounts[norm] = (headerCounts[norm] || 0) + 1;
      if (headerCounts[norm] === 1) return raw;
      if (norm === 'username') return 'User Name (Login)';
      return `${raw}_${headerCounts[norm] - 1}`;
    });
    const dataRows = [];

    for (let r = headerRowIdx + 1; r < rawAoa.length; r++) {
      const row = rawAoa[r];
      if (!Array.isArray(row)) continue;
      const nonEmptyCells = row.filter((c) => c !== '' && c !== null && c !== undefined && String(c).trim() !== '');
      if (nonEmptyCells.length === 0) continue;

      const obj = {};
      headers.forEach((h, colIdx) => {
        if (h) {
          obj[h] = row[colIdx] !== undefined && row[colIdx] !== null ? String(row[colIdx]).trim() : '';
        }
      });
      dataRows.push(obj);
    }

    return dataRows;
  };

  // Detect whether spreadsheet content looks like Employees or Assets
  const detectContentType = (rows) => {
    if (!rows || rows.length === 0) return null;
    const sample = rows[0];
    const keys = Object.keys(sample).map((k) => k.toLowerCase().replace(/[^a-z0-9]/g, ''));

    const employeeMatches = keys.filter((k) =>
      ['fullname', 'employeename', 'staffname', 'empname', 'employeeid', 'empid', 'sapid', 'designation', 'empcode'].some((p) =>
        k.includes(p)
      )
    ).length;

    const assetMatches = keys.filter((k) =>
      ['assetno', 'assestno', 'serialnumber', 'systemtype', 'systembrand', 'modelno', 'devicetype'].some(
        (p) => k.includes(p)
      )
    ).length;

    if (employeeMatches > assetMatches && employeeMatches >= 2) return 'employees';
    if (assetMatches > employeeMatches && assetMatches >= 2) return 'assets';
    return null;
  };

  const processFile = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['xlsx', 'xls', 'csv', 'tsv', 'txt'].includes(ext)) {
      toast.error(`Unsupported file ".${ext}". Please upload an .xlsx, .xls, or .csv spreadsheet.`);
      return;
    }
    setFileName(file.name);
    setFileSize(file.size);
    setImportSummary(null);
    setSearchQuery('');
    setFilterType('all');
    setCurrentPage(1);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        workbookRef.current = workbook;

        const sheets = workbook.SheetNames || [];
        setAvailableSheets(sheets);

        if (sheets.length === 0) {
          toast.warning('The file contains no readable sheets.');
          setParsedRows([]);
          return;
        }

        // Intelligently select default sheet
        let targetSheet = '';
        const preferredSheets =
          mode === 'employees'
            ? ['Employee_Upload_Template', 'Employees', 'Users', 'Sheet1']
            : ['Inward_Upload_Template', 'Assets', 'Master', 'Sheet1'];

        for (const pref of preferredSheets) {
          if (sheets.includes(pref)) {
            const rows = parseSheetData(workbook, pref);
            if (rows.length > 0) {
              targetSheet = pref;
              break;
            }
          }
        }

        // Fallback: pick first non-guide sheet that actually has data rows
        if (!targetSheet) {
          const populated = sheets.find((s) => {
            if (s.toLowerCase().includes('guide') || s.toLowerCase().includes('instruction') || s.toLowerCase().includes('sample')) return false;
            const rows = parseSheetData(workbook, s);
            return rows.length > 0;
          });
          targetSheet = populated || sheets[0];
        }

        setCurrentSheet(targetSheet);
        const json = parseSheetData(workbook, targetSheet);
        setParsedRows(json);

        // Detect type
        const detected = detectContentType(json);
        setDetectedType(detected);

        if (json.length === 0) {
          toast.info(`Sheet "${targetSheet}" is currently empty. Please choose another sheet or check your file.`);
        } else {
          toast.success(`Loaded ${json.length} records from sheet "${targetSheet}" in ${file.name}!`);
        }
      } catch (err) {
        console.error('File parsing error:', err);
        toast.error(`Failed to parse file: ${err.message}`);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSelectSheet = (sheetName) => {
    setCurrentSheet(sheetName);
    setCurrentPage(1);
    if (!workbookRef.current) return;
    const json = parseSheetData(workbookRef.current, sheetName);
    setParsedRows(json);
    const detected = detectContentType(json);
    setDetectedType(detected);

    if (json.length === 0) {
      toast.info(`Sheet "${sheetName}" contains 0 data rows.`);
    } else {
      toast.info(`Switched to "${sheetName}": ${json.length} records ready.`);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
    e.target.value = '';
  };

  const handleClearFile = () => {
    setFileName('');
    setFileSize(0);
    setParsedRows([]);
    setAvailableSheets([]);
    setCurrentSheet('');
    setImportSummary(null);
    setDetectedType(null);
    setSearchQuery('');
    setFilterType('all');
    setCurrentPage(1);
    setShowAllRows(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast.info('File cleared.');
  };

  const handleRemoveParsedRow = (rowObj) => {
    setParsedRows((prev) => {
      const next = prev.filter((item) => item !== rowObj);
      const maxPage = Math.max(1, Math.ceil(next.length / PAGE_SIZE));
      if (currentPage > maxPage) setCurrentPage(maxPage);
      return next;
    });
  };

  // Flexible cell value lookup helper
  const getRowCell = (row, ...patterns) => {
    if (!row || typeof row !== 'object') return '';
    const keys = Object.keys(row);
    // 1. Exact normalized match first (e.g. 'username' === 'username', 'user' === 'user')
    for (const p of patterns) {
      const match = keys.find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === p);
      if (match && row[match] !== undefined && row[match] !== null) {
        const val = String(row[match]).trim();
        if (val) return val;
      }
    }
    // 2. Substring match fallback (excluding ambiguous single-word pattern 'user')
    for (const p of patterns) {
      if (p === 'user') continue;
      const match = keys.find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '').includes(p));
      if (match && row[match] !== undefined && row[match] !== null) {
        const val = String(row[match]).trim();
        if (val) return val;
      }
    }
    return '';
  };

  // Download Templates Handlers
  const handleDownloadExcel = (includeSample = true) => {
    try {
      if (mode === 'employees') {
        downloadEmployeeExcelTemplate({
          filename: includeSample ? 'Vitromed_Bulk_Employees_Template.xlsx' : 'Vitromed_Bulk_Employees_Blank.xlsx',
          includeSamples: includeSample,
        });
      } else {
        downloadInwardExcelTemplate({
          filename: includeSample ? 'Inward_Assets_Upload_Template.xlsx' : 'Inward_Assets_Blank_Template.xlsx',
          includeSamples: includeSample,
        });
      }
      toast.success('Excel workbook template downloaded successfully!');
    } catch (err) {
      toast.error(`Download failed: ${err.message}`);
    }
  };

  const handleDownloadCSV = (includeSample = false) => {
    try {
      if (mode === 'employees') {
        downloadEmployeeCSVTemplate({
          filename: includeSample ? 'Vitromed_Employees_Sample.csv' : 'Vitromed_Employees_Blank.csv',
          includeSample,
        });
      } else {
        downloadInwardCSVTemplate({
          filename: includeSample ? 'Inward_Assets_Sample.csv' : 'Inward_Assets_Blank.csv',
          includeSample,
        });
      }
      toast.success('CSV template downloaded successfully!');
    } catch (err) {
      toast.error(`Download failed: ${err.message}`);
    }
  };

  // Column Mapping Detection Analysis
  const columnAnalysis = useMemo(() => {
    if (parsedRows.length === 0) return { matched: [], missing: [], ratio: '0/0' };
    const sample = parsedRows[0] || {};
    const keys = Object.keys(sample);

    if (mode === 'assets') {
      const expected = [
        { key: 'Plant', label: 'Plant Location', patterns: ['plant', 'location', 'site'] },
        { key: 'Asset Tag', label: 'Asset Number', patterns: ['assetno', 'assestno', 'tag', 'barcode'] },
        { key: 'Device Type', label: 'System Type', patterns: ['systemtype', 'devicetype', 'category', 'type'] },
        { key: 'Brand', label: 'System Brand', patterns: ['systembrand', 'brand', 'make', 'manufacturer'] },
        { key: 'Model', label: 'Model No', patterns: ['modelno', 'model'] },
        { key: 'Serial Number', label: 'Serial No', patterns: ['serialnumber', 'serialno', 'srno', 'sr'] },
        { key: 'Custodian', label: 'User Name', patterns: ['username', 'custodian', 'employeename', 'assignedto'] },
        { key: 'Department', label: 'Department', patterns: ['department', 'dept', 'division'] },
        { key: 'Status', label: 'User Status', patterns: ['userstatus', 'status'] },
      ];

      const matched = [];
      const missing = [];

      expected.forEach((item) => {
        const found = keys.find((k) => {
          const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
          return item.patterns.some((p) => cleanK.includes(p));
        });
        if (found) matched.push({ ...item, foundColumn: found });
        else missing.push(item);
      });

      return { matched, missing, ratio: `${matched.length}/${expected.length}` };
    } else {
      const expected = [
        { key: 'Full Name', label: 'Employee Name', patterns: ['fullname', 'name', 'employeename'] },
        { key: 'Employee ID', label: 'Employee ID', patterns: ['employeeid', 'empid', 'empcode', 'badge'] },
        { key: 'Email Address', label: 'Corporate Email', patterns: ['emailaddress', 'email', 'mail'] },
        { key: 'Department', label: 'Department', patterns: ['department', 'dept', 'division'] },
        { key: 'Plant Location', label: 'Plant Location', patterns: ['plantlocation', 'plant', 'location', 'site'] },
        { key: 'SAP ID', label: 'SAP User ID', patterns: ['sapid', 'sap'] },
        { key: 'Designation', label: 'Designation', patterns: ['designation', 'desig', 'jobtitle', 'title'] },
        { key: 'Phone', label: 'Contact Phone', patterns: ['phone', 'mobile', 'contact'] },
        { key: 'Status', label: 'Status', patterns: ['status', 'state'] },
      ];

      const matched = [];
      const missing = [];

      expected.forEach((item) => {
        const found = keys.find((k) => {
          const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
          return item.patterns.some((p) => cleanK.includes(p));
        });
        if (found) matched.push({ ...item, foundColumn: found });
        else missing.push(item);
      });

      return { matched, missing, ratio: `${matched.length}/${expected.length}` };
    }
  }, [parsedRows, mode]);

  // Pre-flight health statistics
  const preflightStats = useMemo(() => {
    if (parsedRows.length === 0) return { total: 0, ready: 0, notices: 0, unassigned: 0 };
    const total = parsedRows.length;
    let notices = 0;
    let unassigned = 0;

    parsedRows.forEach((r, idx) => {
      if (mode === 'assets') {
        const custodian = getRowCell(r, 'custodian', 'employeename', 'assignedto', 'staffname', 'username', 'user');
        if (!custodian || custodian.toLowerCase() === 'unassigned' || custodian.toLowerCase() === 'n/a') {
          unassigned++;
        }
        const sr = getRowCell(r, 'serialnumber', 'serialno', 'srno', 'sr', 'serial');
        if (!sr || ['n/a', 'na', 'none', '-', ''].includes(sr.toLowerCase())) {
          notices++;
        }
      } else {
        const id = getRowCell(r, 'employeeid', 'empid', 'empcode', 'badge');
        if (!id || ['n/a', 'na', 'none', '-', ''].includes(id.toLowerCase())) {
          notices++;
        }
        const status = getRowCell(r, 'status', 'state');
        if (status && status.toLowerCase().includes('left')) {
          notices++;
        }
      }
    });

    return {
      total,
      ready: total,
      notices,
      unassigned,
    };
  }, [parsedRows, mode]);

  // Filtered rows for interactive preview table
  const filteredRows = useMemo(() => {
    if (parsedRows.length === 0) return [];
    let list = parsedRows;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((r) => {
        return Object.values(r).some((val) => String(val || '').toLowerCase().includes(q));
      });
    }

    // Status / Assignment filter
    if (filterType !== 'all') {
      if (mode === 'assets') {
        if (filterType === 'assigned') {
          list = list.filter((r) => {
            const c = getRowCell(r, 'custodian', 'employeename', 'assignedto', 'username', 'user');
            return c && !['unassigned', 'n/a', 'none', ''].includes(c.toLowerCase());
          });
        } else if (filterType === 'unassigned') {
          list = list.filter((r) => {
            const c = getRowCell(r, 'custodian', 'employeename', 'assignedto', 'username', 'user');
            return !c || ['unassigned', 'n/a', 'none', ''].includes(c.toLowerCase());
          });
        }
      } else {
        if (filterType === 'active') {
          list = list.filter((r) => {
            const s = getRowCell(r, 'status', 'state');
            return !s || !s.toLowerCase().includes('left');
          });
        } else if (filterType === 'exited') {
          list = list.filter((r) => {
            const s = getRowCell(r, 'status', 'state');
            return s && s.toLowerCase().includes('left');
          });
        }
      }
    }

    return list;
  }, [parsedRows, searchQuery, filterType, mode]);

  // Pagination slice
  const paginatedRows = useMemo(() => {
    if (showAllRows) return filteredRows;
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, currentPage, showAllRows]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));

  // Quick Seed Sample
  const handleQuickSeedSample = async () => {
    try {
      setIsImporting(true);
      const res = await api.seedSampleMasterRow();
      toast.success(res.message || 'Sample master record seeded successfully!');
      if (onImportSuccess) onImportSuccess();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to seed sample record');
    } finally {
      setIsImporting(false);
    }
  };

  // Submit Bulk Ingestion
  const handleConfirmImport = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);
    const actorName = user?.name || 'IT Admin';
    try {
      if (mode === 'assets') {
        const res = await api.bulkImportAssets(parsedRows, overwrite, actorName);
        const summary = res.summary || res.data || res;
        setImportSummary(summary);

        const created = summary?.inserted || 0;
        const updated = summary?.updated || 0;
        const errors = summary?.errors || 0;

        if (errors > 0 && created === 0 && updated === 0) {
          toast.error(`Import encountered ${errors} errors. See details below.`);
        } else if (errors > 0) {
          toast.warning(`Imported ${created} assets, updated ${updated}, with ${errors} skipped rows.`);
        } else {
          toast.success(res.message || `Successfully inwarded ${created} hardware assets!`);
        }
      } else {
        // Employees Mode: normalize flexible Excel column headers before submitting
        const normalizedEmployees = parsedRows.map((r) => ({
          employeeId: getRowCell(r, 'employeeid', 'empid', 'empcode', 'employeecode', 'badge', 'staffid'),
          sapId: getRowCell(r, 'sapid', 'sapuserid', 'sapcode', 'sap'),
          name: getRowCell(r, 'fullname', 'employeename', 'staffname', 'empname', 'name'),
          email: getRowCell(r, 'emailaddress', 'corporateemail', 'email', 'mailid', 'mailids', 'mail'),
          department: getRowCell(r, 'department', 'dept', 'division', 'unit'),
          location: getRowCell(r, 'plantlocation', 'plant', 'location', 'site', 'facility', 'branch'),
          designation: getRowCell(r, 'designation', 'desig', 'jobtitle', 'role', 'position', 'title'),
          phone: getRowCell(r, 'phone', 'phonenumber', 'mobile', 'mobileno', 'mobno', 'contact', 'contactno', 'officialnumber'),
          status: getRowCell(r, 'status', 'state', 'empstatus') || 'Active',
        }));

        const res = await api.createEmployeesBulk(normalizedEmployees, {
          updateExisting: overwrite,
          actorName,
        });
        const summaryData = res.data || res;
        const createdCount = summaryData.created?.length || 0;
        const updatedCount = summaryData.updated?.length || 0;
        const skippedCount = summaryData.skipped?.length || 0;
        const errorCount = summaryData.errors?.length || 0;

        setImportSummary({
          total: parsedRows.length,
          inserted: createdCount,
          updated: updatedCount,
          skipped: skippedCount,
          errors: errorCount,
          errorDetails: summaryData.errors?.map((e) => `Row ${e.row}: ${e.message}`) || [],
        });

        if (errorCount > 0 && createdCount === 0 && updatedCount === 0) {
          toast.error(`Employee import encountered ${errorCount} errors. See details below.`);
        } else if (errorCount > 0) {
          toast.warning(`Enrolled ${createdCount} employees, updated ${updatedCount}, with ${errorCount} errors.`);
        } else {
          toast.success(res.message || `Successfully enrolled ${createdCount} employees (${updatedCount} updated)!`);
        }
      }

      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      console.error('Bulk import error:', err);
      toast.error(err.message || 'Bulk ingestion failed');
    } finally {
      setIsImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '1040px',
          width: '96vw',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
        }}
      >
        {/* Modal Top Bar */}
        <div
          style={{
            padding: '1.15rem 1.5rem',
            borderBottom: '1px solid var(--border-default)',
            backgroundColor: 'var(--bg-surface-raised)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: mode === 'assets' ? 'var(--status-assigned-bg)' : 'var(--status-available-bg)',
                border: `1px solid ${mode === 'assets' ? 'var(--status-assigned-border)' : 'var(--status-available-border)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: mode === 'assets' ? 'var(--status-assigned-text)' : 'var(--status-available-text)',
                transition: 'all 0.2s ease',
              }}
            >
              <FolderUp size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Excel Ingestion Hub & Bulk Importer
                </h2>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.12rem 0.55rem',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: mode === 'assets' ? 'var(--status-assigned-bg)' : 'var(--status-available-bg)',
                    border: `1px solid ${mode === 'assets' ? 'var(--status-assigned-border)' : 'var(--status-available-border)'}`,
                    color: mode === 'assets' ? 'var(--status-assigned-text)' : 'var(--status-available-text)',
                  }}
                >
                  {mode === 'assets' ? 'Fleet Inward' : 'Workforce Users'}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                Fast, automated spreadsheet ingestion with smart column detection (.xlsx, .xls, .csv)
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div
              style={{
                display: 'flex',
                backgroundColor: 'var(--bg-surface-elevated)',
                padding: '3px',
                borderRadius: '8px',
                border: '1px solid var(--border-default)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('assets');
                  setImportSummary(null);
                  setFilterType('all');
                  setCurrentPage(1);
                }}
                className="btn btn-xs"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: mode === 'assets' ? 700 : 500,
                  backgroundColor: mode === 'assets' ? 'var(--bg-surface)' : 'transparent',
                  color: mode === 'assets' ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: mode === 'assets' ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <Laptop size={13} />
                <span>Hardware Assets</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('employees');
                  setImportSummary(null);
                  setFilterType('all');
                  setCurrentPage(1);
                }}
                className="btn btn-xs"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: mode === 'employees' ? 700 : 500,
                  backgroundColor: mode === 'employees' ? 'var(--bg-surface)' : 'transparent',
                  color: mode === 'employees' ? 'var(--status-available-text)' : 'var(--text-muted)',
                  boxShadow: mode === 'employees' ? 'var(--shadow-sm)' : 'none',
                }}
              >
                <Users size={13} />
                <span>Workforce Users</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="btn btn-icon btn-ghost btn-sm"
              title="Close modal"
              style={{ marginLeft: '0.25rem' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          {/* Top Quick Actions Bar (Template Downloads & Tools) */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--bg-surface-raised)',
              border: '1px solid var(--border-default)',
              borderRadius: '10px',
              padding: '0.85rem 1.15rem',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Download size={16} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Download {mode === 'assets' ? 'Hardware Fleet Inward' : 'Workforce Users'} Templates
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Pre-configured with standard column headers, sample rows, and field validation guides
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => handleDownloadExcel(true)}
                className="btn btn-xs"
                style={{
                  fontSize: '0.75rem',
                  padding: '0.35rem 0.75rem',
                  backgroundColor: 'var(--status-available-bg)',
                  color: 'var(--status-available-text)',
                  border: '1px solid var(--status-available-border)',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontWeight: 600,
                }}
                title="Download template with sample data"
              >
                <FileSpreadsheet size={13} /> Excel (.xlsx) + Samples
              </button>

              <button
                type="button"
                onClick={() => handleDownloadExcel(false)}
                className="btn btn-xs"
                style={{
                  fontSize: '0.75rem',
                  padding: '0.35rem 0.65rem',
                  backgroundColor: 'var(--status-assigned-bg)',
                  color: 'var(--status-assigned-text)',
                  border: '1px solid var(--status-assigned-border)',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontWeight: 600,
                }}
                title="Download blank clean Excel template"
              >
                <Download size={13} /> Blank Excel
              </button>

              <button
                type="button"
                onClick={() => handleDownloadCSV(false)}
                className="btn btn-xs"
                style={{
                  fontSize: '0.75rem',
                  padding: '0.35rem 0.65rem',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-default)',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontWeight: 500,
                }}
                title="Download clean CSV format"
              >
                <Download size={13} /> CSV
              </button>

              {mode === 'assets' && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (api && typeof api.exportAssetsCsv === 'function') {
                        await api.exportAssetsCsv();
                      } else {
                        window.open('/api/assets/export-master-csv', '_blank');
                      }
                      toast.success('Live Fleet export downloaded!');
                    } catch (err) {
                      toast.error(err.message || 'Export failed');
                    }
                  }}
                  className="btn btn-xs"
                  style={{
                    fontSize: '0.75rem',
                    padding: '0.35rem 0.65rem',
                    backgroundColor: 'var(--primary-light)',
                    color: 'var(--primary)',
                    border: '1px solid var(--status-assigned-border)',
                    cursor: 'pointer',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontWeight: 600,
                  }}
                  title="Export currently registered active fleet (full 38-col master + Asset Status)"
                >
                  <Database size={13} /> Export Current Fleet
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowHelpGuide(!showHelpGuide)}
                className="btn btn-xs btn-ghost"
                style={{
                  fontSize: '0.75rem',
                  padding: '0.35rem 0.5rem',
                  color: showHelpGuide ? 'var(--primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                }}
                title="Toggle column guidelines"
              >
                <HelpCircle size={13} />
                <span>Format Help</span>
              </button>
            </div>
          </div>

          {/* Format Help Drawer (Expandable) */}
          {showHelpGuide && (
            <div
              style={{
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: '8px',
                padding: '0.9rem 1.15rem',
                fontSize: '0.76rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                Expected Columns for {mode === 'assets' ? 'Asset Hardware Inward (38-Column Master)' : 'Workforce Users'}:
              </div>
              {mode === 'assets' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem' }}>
                  <div><strong>Plant</strong>: Vitromed, Biotech, Sitapura...</div>
                  <div><strong>Asset No.</strong>: AST-VIT-0130 (or auto-assigned)</div>
                  <div><strong>System Type</strong>: Laptop, Desktop, Server, Switch, Printer...</div>
                  <div><strong>System Brand</strong>: Dell, HP, Lenovo, Cisco...</div>
                  <div><strong>Model No.</strong>: Latitude 5440, ProDesk 400...</div>
                  <div><strong>Serial Number</strong>: Hardware S/N (or N/A)</div>
                  <div><strong>User Name / Custodian</strong>: Staff name or Unassigned</div>
                  <div><strong>Emp. Code</strong>: Custodian ID (e.g. VIT-1001)</div>
                  <div><strong>User Status</strong>: Active, Available, In Stock</div>
                  <div><strong>Asset Status</strong>: Available, Assigned, Under Maintenance (optional)</div>
                  <div><strong>Department</strong>: IT, Accounts, Production...</div>
                  <div><strong>Purchase / Warranty</strong>: Dates (`DD-MM-YYYY`), Vendor, PO (optional)</div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem' }}>
                  <div><strong>Full Name</strong> (Required): Staff member full name</div>
                  <div><strong>Employee ID</strong>: Unique ID (auto-assigns VIT-10xx if blank)</div>
                  <div><strong>Email Address</strong>: Corporate or shared group mailbox</div>
                  <div><strong>Department</strong>: Admin, Accounts, Production, IT...</div>
                  <div><strong>Plant Location</strong>: Vitromed, Biotech, Sitapura...</div>
                  <div><strong>SAP ID</strong>: Custodian SAP user account ID</div>
                  <div><strong>Designation</strong>: Role/Title (e.g. Senior Accountant)</div>
                  <div><strong>Phone</strong>: Mobile number or extension</div>
                  <div><strong>Status</strong>: Active, Exited (User Left), On Leave</div>
                </div>
              )}
            </div>
          )}

          {/* Smart Auto-Detection Banner if User/Asset mismatch detected */}
          {detectedType && detectedType !== mode && (
            <div
              style={{
                backgroundColor: 'var(--status-pending-bg)',
                border: '1px solid var(--status-pending-border)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--status-pending-text)', fontSize: '0.8rem' }}>
                <AlertTriangle size={16} />
                <span>
                  Notice: This spreadsheet looks like a{' '}
                  <strong>{detectedType === 'employees' ? 'Workforce Employee Roster' : 'Hardware Asset Inventory'}</strong>!
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode(detectedType);
                  setFilterType('all');
                  setCurrentPage(1);
                }}
                className="btn btn-xs"
                style={{
                  backgroundColor: 'var(--status-pending-accent)',
                  color: '#ffffff',
                  fontWeight: 700,
                  borderRadius: '5px',
                  padding: '0.35rem 0.8rem',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Switch to {detectedType === 'employees' ? 'Workforce Users' : 'Hardware Assets'} Tab
              </button>
            </div>
          )}

          {/* Modern Drag and Drop Zone / "Upload Folder" */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragActive ? 'var(--primary)' : fileName ? 'var(--status-available-accent)' : 'var(--border-strong)'}`,
              borderRadius: '12px',
              padding: fileName ? '1.25rem 1.5rem' : '2.25rem 1.5rem',
              textAlign: 'center',
              backgroundColor: dragActive
                ? 'var(--primary-light)'
                : fileName
                ? 'var(--status-available-bg)'
                : 'var(--bg-surface-raised)',
              transition: 'all 0.2s ease',
              position: 'relative',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx, .xls, .csv, .tsv, .txt, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv, text/plain"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {!fileName ? (
              // Empty State (Ready for drop)
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: mode === 'assets' ? 'var(--status-assigned-bg)' : 'var(--status-available-bg)',
                    border: `1px solid ${mode === 'assets' ? 'var(--status-assigned-border)' : 'var(--status-available-border)'}`,
                    color: mode === 'assets' ? 'var(--status-assigned-text)' : 'var(--status-available-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.75rem',
                    boxShadow: dragActive ? '0 0 0 4px var(--primary-glow)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Upload size={26} />
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.35rem 0' }}>
                  Click to browse or drop your {mode === 'assets' ? 'Asset Inward' : 'Employee'} spreadsheet here
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0 0 0.85rem 0', maxWidth: '520px' }}>
                  Drop any Microsoft Excel (<strong>.xlsx</strong>, <strong>.xls</strong>) or CSV (<strong>.csv</strong>) file.
                  Handles title banners, auto-detects column names, and supports shared mailboxes or N/A serials.
                </p>
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem', borderRadius: '4px', backgroundColor: 'var(--status-available-bg)', color: 'var(--status-available-text)', border: '1px solid var(--status-available-border)', fontWeight: 600 }}>
                    .XLSX
                  </span>
                  <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem', borderRadius: '4px', backgroundColor: 'var(--status-assigned-bg)', color: 'var(--status-assigned-text)', border: '1px solid var(--status-assigned-border)', fontWeight: 600 }}>
                    .XLS
                  </span>
                  <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem', borderRadius: '4px', backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)', fontWeight: 600 }}>
                    .CSV
                  </span>
                </div>
              </div>
            ) : (
              // Populated File Card State
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  padding: '0.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--status-available-border)',
                      color: 'var(--status-available-text)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileSpreadsheet size={26} />
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {fileName}
                      </span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '0.1rem 0.45rem',
                          borderRadius: '4px',
                          backgroundColor: 'var(--status-assigned-bg)',
                          color: 'var(--status-assigned-text)',
                          border: '1px solid var(--status-assigned-border)',
                        }}
                      >
                        {formatBytes(fileSize)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>Active Sheet: <strong style={{ color: 'var(--text-primary)' }}>{currentSheet || 'Default'}</strong></span>
                      <span>•</span>
                      <span style={{ color: 'var(--status-available-text)', fontWeight: 700 }}>
                        {parsedRows.length} rows loaded
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-outline btn-xs"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem' }}
                  >
                    <RefreshCw size={12} /> Replace File
                  </button>
                  <button
                    type="button"
                    onClick={handleClearFile}
                    className="btn btn-ghost btn-xs"
                    style={{ color: 'var(--status-lost-text)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem' }}
                    title="Remove file"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Worksheet Switcher Pills (if Multi-sheet) */}
          {availableSheets.length > 1 && (
            <div
              style={{
                backgroundColor: 'var(--bg-surface-raised)',
                border: '1px solid var(--border-default)',
                borderRadius: '8px',
                padding: '0.65rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Worksheet Selector:
              </span>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {availableSheets.map((s) => {
                  const isCurrent = currentSheet === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSelectSheet(s)}
                      className="btn btn-xs"
                      style={{
                        backgroundColor: isCurrent ? 'var(--primary-light)' : 'var(--bg-surface)',
                        color: isCurrent ? 'var(--primary)' : 'var(--text-secondary)',
                        border: isCurrent ? '1px solid var(--primary)' : '1px solid var(--border-default)',
                        fontWeight: isCurrent ? 700 : 500,
                        borderRadius: '6px',
                        cursor: 'pointer',
                        padding: '0.25rem 0.65rem',
                        fontSize: '0.74rem',
                      }}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                Selected: <strong style={{ color: 'var(--text-primary)' }}>{currentSheet}</strong> ({parsedRows.length} records)
              </span>
            </div>
          )}

          {/* Import Results Card if completed */}
          {importSummary && (
            <div
              style={{
                backgroundColor: importSummary.errors > 0 && !importSummary.inserted ? 'var(--status-lost-bg)' : 'var(--status-available-bg)',
                border: `1px solid ${importSummary.errors > 0 && !importSummary.inserted ? 'var(--status-lost-border)' : 'var(--status-available-border)'}`,
                borderRadius: '10px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: importSummary.errors > 0 && !importSummary.inserted ? 'var(--status-lost-text)' : 'var(--status-available-text)', fontWeight: 700, fontSize: '0.95rem' }}>
                {importSummary.errors > 0 && !importSummary.inserted ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
                <span>
                  {importSummary.errors > 0 && !importSummary.inserted
                    ? 'Ingestion Encountered Issues'
                    : `Bulk ${mode === 'assets' ? 'Hardware Inward' : 'User Enrollment'} Completed Successfully!`}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.84rem', color: 'var(--text-primary)', flexWrap: 'wrap' }}>
                <span>Total Processed: <strong>{importSummary.total || parsedRows.length}</strong></span>
                <span>Created: <strong style={{ color: 'var(--status-available-text)' }}>{importSummary.inserted || 0}</strong></span>
                <span>Updated: <strong style={{ color: 'var(--status-assigned-text)' }}>{importSummary.updated || 0}</strong></span>
                {importSummary.skipped > 0 && (
                  <span>Skipped: <strong style={{ color: 'var(--status-pending-text)' }}>{importSummary.skipped}</strong></span>
                )}
                {importSummary.errors > 0 && (
                  <span>Errors: <strong style={{ color: 'var(--status-lost-text)' }}>{importSummary.errors}</strong></span>
                )}
              </div>

              {importSummary.errorDetails && importSummary.errorDetails.length > 0 && (
                <div style={{ marginTop: '0.25rem', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--status-lost-border)', padding: '0.75rem', borderRadius: '6px', maxHeight: '150px', overflowY: 'auto' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--status-lost-text)', marginBottom: '0.35rem' }}>
                    Specific Row Errors:
                  </div>
                  {importSummary.errorDetails.map((errStr, idx) => (
                    <div key={idx} style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', padding: '0.15rem 0' }}>
                      • {errStr}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="btn btn-outline btn-xs"
                >
                  Import Another File
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-primary btn-xs"
                >
                  Done & View Inventory
                </button>
              </div>
            </div>
          )}

          {/* Pre-Flight Health Analytics & Column Mapping Cards */}
          {!importSummary && parsedRows.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {/* Analytics Pills Bar */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'var(--bg-surface-raised)', border: '1px solid var(--border-default)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Records</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {preflightStats.total}
                  </div>
                </div>

                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'var(--status-available-bg)', border: '1px solid var(--status-available-border)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--status-available-text)', fontWeight: 600 }}>Ready for Ingestion</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--status-available-text)' }}>
                    {preflightStats.ready}
                  </div>
                </div>

                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'var(--status-assigned-bg)', border: '1px solid var(--status-assigned-border)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--status-assigned-text)', fontWeight: 600 }}>Column Mapping</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--status-assigned-text)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{columnAnalysis.ratio} matched</span>
                    <button
                      type="button"
                      onClick={() => setShowMappingDrawer(!showMappingDrawer)}
                      className="btn btn-ghost btn-xs"
                      style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', color: 'var(--primary)', fontWeight: 700 }}
                    >
                      {showMappingDrawer ? 'Hide' : 'Inspect'}
                    </button>
                  </div>
                </div>

                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'var(--status-pending-bg)', border: '1px solid var(--status-pending-border)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--status-pending-text)', fontWeight: 600 }}>
                    {mode === 'assets' ? 'Unassigned / In Stock' : 'Notices / Exited'}
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--status-pending-text)' }}>
                    {mode === 'assets' ? preflightStats.unassigned : preflightStats.notices}
                  </div>
                </div>
              </div>

              {/* Column Mapping Drawer (Detailed Inspection) */}
              {showMappingDrawer && (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-default)',
                    borderRadius: '8px',
                    padding: '0.85rem 1rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    Detected Column Mappings:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {columnAnalysis.matched.map((m, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          backgroundColor: 'var(--status-available-bg)',
                          color: 'var(--status-available-text)',
                          border: '1px solid var(--status-available-border)',
                          fontWeight: 600,
                        }}
                      >
                        ✓ {m.label} ← "{m.foundColumn}"
                      </span>
                    ))}
                    {columnAnalysis.missing.map((m, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-muted)',
                          border: '1px solid var(--border-default)',
                        }}
                      >
                        ○ {m.label} (auto-fallback)
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Preview Table Header & Search Controls */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginTop: '0.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Layers size={16} color="var(--primary)" />
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Spreadsheet Preview ({filteredRows.length} of {parsedRows.length} records)
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {/* Search Filter */}
                  <div style={{ position: 'relative', width: '200px' }}>
                    <Search size={14} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      placeholder="Filter records..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      style={{
                        width: '100%',
                        padding: '0.35rem 0.65rem 0.35rem 1.75rem',
                        fontSize: '0.75rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-default)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  {/* Filter Pills */}
                  <div style={{ display: 'flex', gap: '0.3rem', backgroundColor: 'var(--bg-surface-elevated)', padding: '2px', borderRadius: '6px', border: '1px solid var(--border-default)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterType('all');
                        setCurrentPage(1);
                      }}
                      className="btn btn-xs"
                      style={{
                        padding: '0.28rem 0.6rem',
                        fontSize: '0.72rem',
                        borderRadius: '4px',
                        backgroundColor: filterType === 'all' ? 'var(--primary)' : 'transparent',
                        color: filterType === 'all' ? '#ffffff' : 'var(--text-secondary)',
                        fontWeight: filterType === 'all' ? 700 : 500,
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      All
                    </button>
                    {mode === 'assets' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterType('assigned');
                            setCurrentPage(1);
                          }}
                          className="btn btn-xs"
                          style={{
                            padding: '0.28rem 0.6rem',
                            fontSize: '0.72rem',
                            borderRadius: '4px',
                            backgroundColor: filterType === 'assigned' ? 'var(--primary)' : 'transparent',
                            color: filterType === 'assigned' ? '#ffffff' : 'var(--text-secondary)',
                            fontWeight: filterType === 'assigned' ? 700 : 500,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          Assigned
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterType('unassigned');
                            setCurrentPage(1);
                          }}
                          className="btn btn-xs"
                          style={{
                            padding: '0.28rem 0.6rem',
                            fontSize: '0.72rem',
                            borderRadius: '4px',
                            backgroundColor: filterType === 'unassigned' ? 'var(--primary)' : 'transparent',
                            color: filterType === 'unassigned' ? '#ffffff' : 'var(--text-secondary)',
                            fontWeight: filterType === 'unassigned' ? 700 : 500,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          In Stock
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterType('active');
                            setCurrentPage(1);
                          }}
                          className="btn btn-xs"
                          style={{
                            padding: '0.28rem 0.6rem',
                            fontSize: '0.72rem',
                            borderRadius: '4px',
                            backgroundColor: filterType === 'active' ? 'var(--primary)' : 'transparent',
                            color: filterType === 'active' ? '#ffffff' : 'var(--text-secondary)',
                            fontWeight: filterType === 'active' ? 700 : 500,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          Active
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFilterType('exited');
                            setCurrentPage(1);
                          }}
                          className="btn btn-xs"
                          style={{
                            padding: '0.28rem 0.6rem',
                            fontSize: '0.72rem',
                            borderRadius: '4px',
                            backgroundColor: filterType === 'exited' ? 'var(--primary)' : 'transparent',
                            color: filterType === 'exited' ? '#ffffff' : 'var(--text-secondary)',
                            fontWeight: filterType === 'exited' ? 700 : 500,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          Exited
                        </button>
                      </>
                    )}
                  </div>

                  {/* Overwrite Checkbox */}
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      fontWeight: 500,
                      cursor: 'pointer',
                      marginLeft: '0.25rem',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={overwrite}
                      onChange={(e) => setOverwrite(e.target.checked)}
                      style={{ accentColor: 'var(--primary)', cursor: 'pointer' }}
                    />
                    <span>Update if matching ID exists</span>
                  </label>
                </div>
              </div>

              {/* Data Preview Table */}
              <div
                style={{
                  overflowX: 'auto',
                  border: '1px solid var(--border-default)',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-surface)',
                  maxHeight: '320px',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--bg-surface-raised)', textAlign: 'left', position: 'sticky', top: 0, zIndex: 1 }}>
                      {mode === 'assets' ? (
                        <>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>#</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Plant</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Asset Tag</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Device Type</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Make / Model</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Serial No</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Custodian</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Department</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Status</th>
                          <th style={{ padding: '0.6rem 0.5rem', borderBottom: '1px solid var(--border-default)', width: '36px' }}></th>
                        </>
                      ) : (
                        <>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>#</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Emp ID</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Full Name</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Corporate Email</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Department</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Plant</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>SAP ID</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Phone</th>
                          <th style={{ padding: '0.6rem 0.75rem', borderBottom: '1px solid var(--border-default)', color: 'var(--text-secondary)', fontWeight: 700 }}>Status</th>
                          <th style={{ padding: '0.6rem 0.5rem', borderBottom: '1px solid var(--border-default)', width: '36px' }}></th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No records match your filter criteria.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((r, idx) => {
                        const globalIndex = showAllRows ? idx + 1 : (currentPage - 1) * PAGE_SIZE + idx + 1;

                        if (mode === 'assets') {
                          const plant = getRowCell(r, 'plant', 'location', 'site') || 'Vitromed';
                          const devType = getRowCell(r, 'systemtype', 'devicetype', 'category', 'type') || 'Laptop';
                          const dept = getRowCell(r, 'department', 'dept', 'division') || 'IT';
                          const rawTag = getRowCell(r, 'assetno', 'assestno', 'tag', 'barcode');
                          const isAutoTag = !rawTag || ['n/a', 'na', 'none', '-'].includes(rawTag.toLowerCase());
                          const tag = !isAutoTag ? rawTag : formatDepartmentAssetTag(devType, dept, globalIndex);
                          const make = getRowCell(r, 'systembrand', 'brand', 'make') || 'Standard';
                          const model = getRowCell(r, 'modelno', 'model') || 'Standard';
                          const rawSr = getRowCell(r, 'serialnumber', 'serialno', 'srno', 'sr', 'serial');
                          const isAutoSr = !rawSr || ['n/a', 'na', 'none', '-'].includes(rawSr.toLowerCase());
                          const sr = !isAutoSr ? rawSr : 'Auto-generated';
                          const custodian = getRowCell(r, 'custodian', 'employeename', 'assignedto', 'staffname', 'username', 'user') || 'Unassigned';
                          const explicitStatus = getRowCell(r, 'assetstatus', 'status', 'devicestatus', 'hardwarestatus');
                          const statusVal = explicitStatus || (custodian !== 'Unassigned' ? 'Assigned' : 'Available');
                          const isAssignedStatus = statusVal.toLowerCase().includes('assign') || statusVal.toLowerCase().includes('active');

                          return (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '0.55rem 0.75rem', fontWeight: 600, color: 'var(--text-faint)' }}>{globalIndex}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)' }}>{plant}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: isAutoTag ? 'var(--text-muted)' : 'var(--primary)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                                {tag}{isAutoTag ? ' *' : ''}
                              </td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-primary)' }}>{devType}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-primary)' }}>{make} {model}</td>
                              <td style={{ padding: '0.55rem 0.75rem', fontFamily: 'var(--font-mono)', color: isAutoSr ? 'var(--status-pending-text)' : 'var(--text-primary)', fontWeight: isAutoSr ? 600 : 500 }}>
                                {sr}
                              </td>
                              <td style={{ padding: '0.55rem 0.75rem', fontWeight: 600, color: custodian === 'Unassigned' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{custodian}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)' }}>{dept}</td>
                              <td style={{ padding: '0.55rem 0.75rem' }}>
                                <span
                                  style={{
                                    padding: '0.12rem 0.45rem',
                                    borderRadius: '4px',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    backgroundColor: isAssignedStatus ? 'var(--status-assigned-bg)' : 'var(--status-available-bg)',
                                    color: isAssignedStatus ? 'var(--status-assigned-text)' : 'var(--status-available-text)',
                                    border: `1px solid ${isAssignedStatus ? 'var(--status-assigned-border)' : 'var(--status-available-border)'}`,
                                  }}
                                >
                                  {statusVal}
                                </span>
                              </td>
                              <td style={{ padding: '0.45rem 0.5rem', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveParsedRow(r)}
                                  className="btn btn-ghost btn-icon btn-xs"
                                  style={{ color: 'var(--text-faint)' }}
                                  title="Exclude this row from import"
                                >
                                  <X size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        } else {
                          // Employee Row
                          const empId = getRowCell(r, 'employeeid', 'empid', 'empcode') || `VIT-${1000 + globalIndex}`;
                          const name = getRowCell(r, 'fullname', 'employeename', 'staffname', 'empname', 'name') || 'Unnamed';
                          const formatContact = (val) => {
                            if (!val) return '-';
                            const s = val.trim();
                            if (['-', '--', 'null', 'none', 'nil'].includes(s.toLowerCase())) return '-';
                            return /^n\/?a$/i.test(s) ? 'N/A' : s;
                          };
                          const email = formatContact(getRowCell(r, 'emailaddress', 'email', 'mail'));
                          const dept = getRowCell(r, 'department', 'dept', 'division') || 'General';
                          const plant = getRowCell(r, 'plantlocation', 'plant', 'location') || 'Vitromed';
                          const sapId = getRowCell(r, 'sapid', 'sap') || 'N/A';
                          const phone = formatContact(getRowCell(r, 'phone', 'mobile', 'mobno', 'contact'));
                          const status = getRowCell(r, 'status', 'state') || 'Active';
                          const isExited = status.toLowerCase().includes('left') || status.toLowerCase().includes('exit') || status.toLowerCase().includes('inactive');

                          return (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '0.55rem 0.75rem', fontWeight: 600, color: 'var(--text-faint)' }}>{globalIndex}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--status-available-text)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{empId}</td>
                              <td style={{ padding: '0.55rem 0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>{name}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)' }}>{email}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)' }}>{dept}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)' }}>{plant}</td>
                              <td style={{ padding: '0.55rem 0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{sapId}</td>
                              <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)' }}>{phone}</td>
                              <td style={{ padding: '0.55rem 0.75rem' }}>
                                <span
                                  style={{
                                    padding: '0.12rem 0.45rem',
                                    borderRadius: '4px',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    backgroundColor: isExited ? 'var(--status-lost-bg)' : 'var(--status-available-bg)',
                                    color: isExited ? 'var(--status-lost-text)' : 'var(--status-available-text)',
                                    border: `1px solid ${isExited ? 'var(--status-lost-border)' : 'var(--status-available-border)'}`,
                                  }}
                                >
                                  {isExited ? 'Exited' : 'Active'}
                                </span>
                              </td>
                              <td style={{ padding: '0.45rem 0.5rem', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveParsedRow(r)}
                                  className="btn btn-ghost btn-icon btn-xs"
                                  style={{ color: 'var(--text-faint)' }}
                                  title="Exclude this row from import"
                                >
                                  <X size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        }
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {filteredRows.length > PAGE_SIZE && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    {showAllRows ? (
                      <>Showing all <strong>{filteredRows.length}</strong> filtered records</>
                    ) : (
                      <>Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredRows.length} total filtered items)</>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllRows((v) => !v);
                        setCurrentPage(1);
                      }}
                      className="btn btn-xs btn-outline"
                      style={{ padding: '0.2rem 0.55rem' }}
                    >
                      {showAllRows ? 'Paginate (8/page)' : `Show All (${filteredRows.length})`}
                    </button>
                    {!showAllRows && totalPages > 1 && (
                      <>
                        <button
                          type="button"
                          disabled={currentPage <= 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="btn btn-xs btn-outline"
                          style={{ padding: '0.2rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                        >
                          <ChevronLeft size={12} /> Prev
                        </button>
                        <button
                          type="button"
                          disabled={currentPage >= totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="btn btn-xs btn-outline"
                          style={{ padding: '0.2rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                        >
                          Next <ChevronRight size={12} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--border-default)',
            backgroundColor: 'var(--bg-surface-raised)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {parsedRows.length > 0 ? (
              <span style={{ color: 'var(--text-primary)' }}>
                <strong>{parsedRows.length}</strong> {mode === 'assets' ? 'hardware assets' : 'workforce users'} ready for ingestion
              </span>
            ) : (
              'Drop or browse an Excel file (.xlsx, .xls) or CSV to ingest'
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              disabled={isImporting}
            >
              Close
            </button>

            {mode === 'assets' && (
              <button
                type="button"
                onClick={handleQuickSeedSample}
                disabled={isImporting}
                className="btn btn-outline btn-sm"
                title="Seed 1 sample test hardware record"
                style={{ fontSize: '0.8rem' }}
              >
                <Sparkles size={13} color="#d97706" /> Ingest Sample Demo
              </button>
            )}

            <button
              type="button"
              disabled={parsedRows.length === 0 || isImporting}
              onClick={handleConfirmImport}
              className="btn btn-primary btn-sm"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                minWidth: '160px',
                justifyContent: 'center',
              }}
            >
              {isImporting ? (
                <>
                  <RefreshCw size={14} className="spin" />
                  <span>Ingesting Fleet...</span>
                </>
              ) : (
                <>
                  <Database size={14} />
                  <span>
                    Inward {parsedRows.length > 0 ? `${parsedRows.length} ${mode === 'assets' ? 'Assets' : 'Users'}` : 'Data'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
