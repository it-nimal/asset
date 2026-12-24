import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  Trash2,
  Plus,
  Users,
  RefreshCw,
  Sparkles,
  ClipboardPaste,
  Check,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';
import { useAuth } from '../../context/AuthContext';
import { COMPANY_PLANTS } from '../../constants/organization';
import { downloadEmployeeExcelTemplate, downloadEmployeeCSVTemplate } from '../../utils/excelTemplate';

const normalizeOptionalContact = (val) => {
  const s = String(val || '').trim();
  if (!s || ['-', '--', 'null', 'none', 'nil'].includes(s.toLowerCase())) return '';
  return /^n\/?a$/i.test(s) ? 'N/A' : s;
};

export default function BulkAddEmployeesModal({
  departments = [],
  locations = [],
  employees = [],
  onClose,
  onSuccess,
}) {
  const { user } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);
  const workbookRef = useRef(null);

  // Tabs: 'file' (Excel / CSV) | 'paste' | 'grid'
  const [activeTab, setActiveTab] = useState('file');
  const [loading, setLoading] = useState(false);
  const [updateExisting, setUpdateExisting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // File Upload state
  const [fileName, setFileName] = useState('');
  const [availableSheets, setAvailableSheets] = useState([]);
  const [currentSheet, setCurrentSheet] = useState('');

  // Raw paste text
  const [pasteText, setPasteText] = useState('');

  // Parsed rows for pre-flight review
  const [parsedRows, setParsedRows] = useState([]);
  const [importResult, setImportResult] = useState(null);

  // Department and Location options (strictly from DB departments)
  const deptList = Array.from(
    new Set(
      departments.map((d) => (typeof d === 'object' ? d.name : d)).filter(Boolean)
    )
  ).sort();

  const plantList = Array.from(
    new Set([
      ...COMPANY_PLANTS,
      ...locations.map((l) => (typeof l === 'object' ? l.name : l)).filter(Boolean),
    ])
  );

  // Suggest next ID starting point
  const getNextSequentialId = (offset = 0) => {
    let maxNum = 1000;
    employees.forEach((e) => {
      if (e.employeeId && e.employeeId.startsWith('VIT-')) {
        const num = parseInt(e.employeeId.replace('VIT-', ''), 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    });
    return `VIT-${maxNum + 1 + offset}`;
  };

  // Initial rows for interactive grid
  const createEmptyRow = (offset = 0) => ({
    employeeId: getNextSequentialId(offset),
    sapId: '',
    name: '',
    email: '',
    department: deptList[0] || 'IT',
    location: plantList[0] || 'Vitromed',
    designation: 'Staff Associate',
    phone: '',
    status: 'Active',
  });

  const [gridRows, setGridRows] = useState([
    createEmptyRow(0),
    createEmptyRow(1),
    createEmptyRow(2),
    createEmptyRow(3),
    createEmptyRow(4),
  ]);

  // ----------------- TEMPLATE DOWNLOAD HANDLERS -----------------
  const handleDownloadExcelTemplate = (includeSamples = true) => {
    try {
      downloadEmployeeExcelTemplate({
        filename: 'Vitromed_Bulk_Employees_Template.xlsx',
        includeSamples,
      });
      toast.success(
        includeSamples
          ? 'Excel template downloaded with sample records and guide!'
          : 'Clean blank Excel template downloaded!'
      );
    } catch (err) {
      console.error('Error downloading Excel template:', err);
      toast.error('Failed to generate Excel template: ' + err.message);
    }
  };

  const handleDownloadCSVTemplate = (includeSample = true) => {
    try {
      downloadEmployeeCSVTemplate({
        filename: 'Vitromed_Bulk_Employees_Template.csv',
        includeSample,
      });
      toast.success('CSV template downloaded!');
    } catch (err) {
      console.error('Error downloading CSV template:', err);
      toast.error('Failed to generate CSV template: ' + err.message);
    }
  };

  // ----------------- SMART COLUMN NORMALIZER -----------------
  const normalizeEmployeeRows = (rawRows, existingParsedCount = 0) => {
    if (!Array.isArray(rawRows) || rawRows.length === 0) return [];

    const normalized = [];
    const usedBatchIds = new Set(
      employees.map((e) => String(e.employeeId || '').trim().toLowerCase()).filter(Boolean)
    );
    let nextSeqOffset = existingParsedCount;

    const allocateNextUniqueId = () => {
      let candidate = getNextSequentialId(nextSeqOffset++);
      while (usedBatchIds.has(candidate.toLowerCase())) {
        candidate = getNextSequentialId(nextSeqOffset++);
      }
      usedBatchIds.add(candidate.toLowerCase());
      return candidate;
    };

    rawRows.forEach((row) => {
      if (!row || typeof row !== 'object') return;

      const keys = Object.keys(row);
      if (keys.length === 0) return;

      const hasAnyValue = keys.some((k) => {
        const val = row[k];
        return val !== null && val !== undefined && String(val).trim().length > 0;
      });
      if (!hasAnyValue) return;

      const getVal = (patterns, { exactOnlyPatterns = [] } = {}) => {
        // 1. Exact normalized match first
        for (const p of patterns) {
          const matchKey = keys.find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === p);
          if (matchKey && row[matchKey] !== undefined && row[matchKey] !== null) {
            const v = String(row[matchKey]).trim();
            if (v) return v;
          }
        }
        // 2. Substring fallback (skipping overly broad tokens like 'name' or 'user')
        for (const p of patterns) {
          if (exactOnlyPatterns.includes(p)) continue;
          const matchKey = keys.find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '').includes(p));
          if (matchKey && row[matchKey] !== undefined && row[matchKey] !== null) {
            const v = String(row[matchKey]).trim();
            if (v) return v;
          }
        }
        return '';
      };

      // 1. Employee Name (Required)
      let name = getVal(
        ['fullname', 'employeename', 'staffname', 'empname', 'name', 'custodian', 'username'],
        { exactOnlyPatterns: ['name', 'username'] }
      );
      if (!name) {
        // Fallback: check 2nd or 1st column if unlabelled
        const firstCol = row[keys[0]] ? String(row[keys[0]]).trim() : '';
        const secondCol = row[keys[1]] ? String(row[keys[1]]).trim() : '';
        if (firstCol && isNaN(firstCol) && !firstCol.toLowerCase().startsWith('vit-') && !firstCol.toLowerCase().startsWith('bio-')) {
          name = firstCol;
        } else if (secondCol && isNaN(secondCol)) {
          name = secondCol;
        }
      }

      if (!name) return;

      // 2. Employee ID (Optional, auto-generated if missing)
      let employeeId = getVal(['employeeid', 'empid', 'employeecode', 'empcode', 'badge', 'staffid']);
      if (!employeeId) {
        const firstCol = row[keys[0]] ? String(row[keys[0]]).trim() : '';
        if (
          firstCol &&
          (firstCol.toLowerCase().startsWith('vit-') ||
            firstCol.toLowerCase().startsWith('bio-') ||
            /^\d{3,}$/.test(firstCol))
        ) {
          employeeId = firstCol;
        }
      }
      const isBlankOrNA =
        !employeeId || ['n/a', 'na', 'none', '-', 'null', 'nil'].includes(employeeId.toLowerCase());
      if (isBlankOrNA) {
        employeeId = allocateNextUniqueId();
      } else {
        usedBatchIds.add(employeeId.trim().toLowerCase());
      }

      // 3. SAP ID (Optional)
      const sapId = getVal(['sapid', 'sapuserid', 'sapcustodian', 'sapcode', 'sap']);

      // 4. Email Address (skip if blank, keep 'N/A' if explicitly N/A)
      const email = normalizeOptionalContact(
        getVal(['emailaddress', 'corporateemail', 'email', 'mailid', 'mailids', 'mail'])
      );

      // 5. Department
      let department = getVal(['department', 'dept', 'division', 'unit']);
      if (!department) {
        department = 'General';
      }

      // 6. Location / Plant
      let location = getVal(['plantlocation', 'plant', 'location', 'site', 'facility', 'branch', 'loc']);
      if (!location) {
        location = 'Vitromed';
      }

      // 7. Designation / Role
      let designation = getVal(['designation', 'desig', 'jobtitle', 'title', 'role', 'position']);
      if (!designation) {
        designation = 'Staff Associate';
      }

      // 8. Phone / Mobile (skip if blank, keep 'N/A' if explicitly N/A)
      const phone = normalizeOptionalContact(
        getVal(['phone', 'phonenumber', 'mobile', 'mobileno', 'mobno', 'contact', 'contactnumber', 'officialnumber', 'cell'])
      );

      // 9. Status
      let rawStatus = getVal(['status', 'empstatus', 'state']) || '';
      let status = 'Active';
      const sLower = rawStatus.toLowerCase();
      if (sLower.includes('left') || sLower.includes('exit') || sLower.includes('inactive') || sLower.includes('terminated')) {
        status = 'Exited';
      } else if (sLower.includes('resign')) {
        status = 'Resigned';
      } else if (sLower.includes('leave')) {
        status = 'On Leave';
      } else if (sLower.includes('notice')) {
        status = 'Notice Period';
      }

      normalized.push({
        employeeId,
        sapId,
        name,
        email,
        department,
        location,
        designation,
        phone,
        status,
      });
    });

    return normalized;
  };

  // ----------------- SHEET DATA EXTRACTOR -----------------
  const parseSheetData = (workbook, sheetName) => {
    if (!workbook || !sheetName) return [];
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) return [];

    const rawAoa = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: false });
    if (!Array.isArray(rawAoa) || rawAoa.length === 0) return [];

    const headerKeywords = [
      'employee',
      'emp',
      'name',
      'fullname',
      'email',
      'mail',
      'department',
      'dept',
      'plant',
      'location',
      'designation',
      'phone',
      'mobile',
      'sap',
      'status',
    ];

    let headerRowIdx = -1;
    let bestMatchCount = 0;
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
      return XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });
    }

    const headerCounts = {};
    const headers = rawAoa[headerRowIdx].map((h, colIdx) => {
      const raw = String(h || '').trim();
      if (!raw) return `Column_${colIdx + 1}`;
      const norm = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
      headerCounts[norm] = (headerCounts[norm] || 0) + 1;
      return headerCounts[norm] === 1 ? raw : `${raw}_${headerCounts[norm] - 1}`;
    });

    const dataRows = [];
    for (let r = headerRowIdx + 1; r < rawAoa.length; r++) {
      const row = rawAoa[r];
      if (!Array.isArray(row)) continue;
      const hasContent = row.some((c) => c !== '' && c !== null && c !== undefined && String(c).trim() !== '');
      if (!hasContent) continue;
      const obj = {};
      headers.forEach((h, colIdx) => {
        if (h) obj[h] = row[colIdx] !== undefined && row[colIdx] !== null ? String(row[colIdx]).trim() : '';
      });
      dataRows.push(obj);
    }
    return dataRows;
  };

  // ----------------- EXCEL & CSV FILE PROCESSOR -----------------
  const processFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        workbookRef.current = workbook;

        const sheets = workbook.SheetNames || [];
        setAvailableSheets(sheets);

        if (sheets.length === 0) {
          toast.warning('The uploaded file contains no readable sheets.');
          setParsedRows([]);
          return;
        }

        // Intelligently select default sheet
        let targetSheet = sheets[0];

        // If template has multiple sheets, check if 'Employee_Upload_Template' has user rows
        if (sheets.includes('Employee_Upload_Template')) {
          const templateRows = parseSheetData(workbook, 'Employee_Upload_Template');
          if (templateRows.length > 0) {
            targetSheet = 'Employee_Upload_Template';
          } else {
            // Find another sheet with rows if template sheet was left blank
            const populated = sheets.find((s) => {
              if (s === 'Instructions_and_Guide') return false;
              const rows = parseSheetData(workbook, s);
              return rows.length > 0;
            });
            if (populated) targetSheet = populated;
            else targetSheet = 'Employee_Upload_Template';
          }
        }

        setCurrentSheet(targetSheet);
        const rawJson = parseSheetData(workbook, targetSheet);
        const normalized = normalizeEmployeeRows(rawJson);

        setParsedRows(normalized);

        if (normalized.length === 0) {
          toast.info(
            `Sheet "${targetSheet}" has no valid employee records. If your data is in another tab, choose it from the sheet selector below.`
          );
        } else {
          toast.success(
            `Loaded ${normalized.length} employees from sheet "${targetSheet}" in ${file.name}!`
          );
        }
      } catch (err) {
        console.error('File parsing error:', err);
        toast.error(`Failed to parse Excel file: ${err.message}`);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleSelectSheet = (sheetName) => {
    setCurrentSheet(sheetName);
    if (!workbookRef.current) return;
    const rawJson = parseSheetData(workbookRef.current, sheetName);
    const normalized = normalizeEmployeeRows(rawJson);
    setParsedRows(normalized);
    if (normalized.length === 0) {
      toast.info(`Sheet "${sheetName}" contains 0 valid employee records.`);
    } else {
      toast.info(`Switched to "${sheetName}": ${normalized.length} employees loaded.`);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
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

  // ----------------- EXCEL / TEXTAREA PASTE PARSING -----------------
  const handleParsePaste = () => {
    if (!pasteText.trim()) {
      toast.error('Please paste rows from your Excel sheet or spreadsheet first.');
      return;
    }

    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    const splitLine = (line) => {
      if (line.includes('\t')) {
        return line.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
      }
      const result = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(cur.trim().replace(/^"|"$/g, ''));
          cur = '';
        } else {
          cur += char;
        }
      }
      result.push(cur.trim().replace(/^"|"$/g, ''));
      return result;
    };

    const firstLineLower = lines[0].toLowerCase();
    const hasHeader =
      firstLineLower.includes('name') ||
      firstLineLower.includes('id') ||
      firstLineLower.includes('department') ||
      firstLineLower.includes('email');

    let headers = [];
    let startIndex = 0;

    if (hasHeader) {
      headers = splitLine(lines[0]).map((h) => h.toLowerCase());
      startIndex = 1;
    }

    const idIdx = headers.findIndex((h) => (h.includes('id') && !h.includes('sap')) || h.includes('code'));
    const sapIdx = headers.findIndex((h) => h.includes('sap'));
    const nameIdx = headers.findIndex((h) => h.includes('name'));
    const emailIdx = headers.findIndex((h) => h.includes('mail'));
    const deptIdx = headers.findIndex((h) => h.includes('dept') || h.includes('department'));
    const locIdx = headers.findIndex((h) => h.includes('loc') || h.includes('plant') || h.includes('facility'));
    const desigIdx = headers.findIndex((h) => h.includes('desig') || h.includes('role') || h.includes('title'));
    const phoneIdx = headers.findIndex((h) => h.includes('phone') || h.includes('mobile') || h.includes('contact'));
    const statusIdx = headers.findIndex((h) => h.includes('status'));

    const parsed = [];

    for (let i = startIndex; i < lines.length; i++) {
      const cols = splitLine(lines[i]);
      if (cols.length === 0 || cols.every((c) => !c)) continue;

      let employeeId = '';
      let sapId = '';
      let name = '';
      let email = '';
      let department = 'General';
      let location = 'Vitromed';
      let designation = 'Staff Associate';
      let phone = '';
      let status = 'Active';

      if (hasHeader) {
        name = nameIdx !== -1 ? cols[nameIdx] : cols[1] || cols[0];
        employeeId = idIdx !== -1 ? cols[idIdx] : '';
        sapId = sapIdx !== -1 ? cols[sapIdx] : '';
        email = emailIdx !== -1 ? cols[emailIdx] : '';
        department = deptIdx !== -1 ? cols[deptIdx] : 'General';
        location = locIdx !== -1 ? cols[locIdx] : 'Vitromed';
        designation = desigIdx !== -1 ? cols[desigIdx] : 'Staff Associate';
        phone = phoneIdx !== -1 ? cols[phoneIdx] : '';
        status = statusIdx !== -1 ? cols[statusIdx] : 'Active';
      } else {
        // Fallback positional detection without header
        if (cols.length === 1) {
          name = cols[0];
        } else if (cols.length === 2) {
          if (cols[0].toLowerCase().startsWith('vit-') || cols[0].toLowerCase().startsWith('bio-') || /^\d+$/.test(cols[0])) {
            employeeId = cols[0];
            name = cols[1];
          } else {
            name = cols[0];
            department = cols[1];
          }
        } else {
          // Check if first col is ID
          if (cols[0].toLowerCase().startsWith('vit-') || cols[0].toLowerCase().startsWith('bio-') || /^\d+$/.test(cols[0])) {
            employeeId = cols[0];
            name = cols[1];
            // Check if col 2 is SAP ID
            if (cols[2] && cols[2].toUpperCase().startsWith('SAP')) {
              sapId = cols[2];
              email = cols[3] || '';
              department = cols[4] || 'General';
              location = cols[5] || 'Vitromed';
              designation = cols[6] || 'Staff Associate';
              phone = cols[7] || '';
            } else {
              email = cols[2] || '';
              department = cols[3] || 'General';
              location = cols[4] || 'Vitromed';
              designation = cols[5] || 'Staff Associate';
              phone = cols[6] || '';
            }
          } else {
            name = cols[0];
            email = cols[1] || '';
            department = cols[2] || 'General';
            location = cols[3] || 'Vitromed';
            designation = cols[4] || 'Staff Associate';
            phone = cols[5] || '';
          }
        }
      }

      if (!name) continue;

      if (!employeeId || ['n/a', 'na', 'none', '-'].includes(employeeId.toLowerCase())) {
        employeeId = getNextSequentialId(parsed.length);
      }

      email = normalizeOptionalContact(email);
      phone = normalizeOptionalContact(phone);

      parsed.push({
        employeeId,
        sapId: (sapId || '').trim(),
        name,
        email,
        department: department || 'General',
        location: location || 'Vitromed',
        designation: designation || 'Staff Associate',
        phone: phone || '',
        status: status || 'Active',
      });
    }

    if (parsed.length === 0) {
      toast.error('Could not extract valid records from pasted text.');
      return;
    }

    setParsedRows(parsed);
    toast.success(`Successfully parsed ${parsed.length} employee rows from clipboard!`);
  };

  // ----------------- SUBMIT BATCH IMPORT -----------------
  const executeImport = async () => {
    let rowsToImport = [];

    if (activeTab === 'grid') {
      rowsToImport = gridRows.filter((r) => r.name && r.name.trim().length > 0);
    } else {
      rowsToImport = parsedRows.filter((r) => r.name && r.name.trim().length > 0);
    }

    if (rowsToImport.length === 0) {
      return toast.error('Please provide at least one valid employee with a Name.');
    }

    setLoading(true);
    try {
      const res = await api.createEmployeesBulk(rowsToImport, {
        actorName: user?.name || 'IT Admin',
        updateExisting,
      });

      setImportResult(res.data || res);
      toast.success(res.message || `Successfully imported ${rowsToImport.length} employees!`);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Import error:', err);
      toast.error(err.message || 'Failed to complete bulk employee import');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '960px',
          width: '95%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '1.15rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-raised)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Users size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Bulk Add & Import Workforce Users
                </h3>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.12rem 0.55rem',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    letterSpacing: '0.03em',
                  }}
                >
                  Excel & CSV
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                Enroll staff members in bulk via Excel spreadsheet (.xlsx / .xls), CSV file, copy-paste, or interactive grid.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-icon btn-sm"
              title="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem' }}>
          {importResult ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1rem 0' }}>
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--status-available-bg)',
                  border: '1px solid var(--status-available-border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <CheckCircle2 size={34} color="var(--status-available-accent)" />
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--status-available-text)' }}>
                    Bulk User Import Completed!
                  </h4>
                  <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Processed records:{' '}
                    <strong style={{ color: 'var(--status-available-text)' }}>{importResult.created?.length || 0}</strong> created,{' '}
                    <strong style={{ color: 'var(--status-assigned-text)' }}>{importResult.updated?.length || 0}</strong> updated,{' '}
                    <strong style={{ color: 'var(--status-pending-text)' }}>{importResult.skipped?.length || 0}</strong> skipped
                    {(importResult.errors?.length || 0) > 0 && (
                      <>
                        , <strong style={{ color: 'var(--status-lost-text)' }}>{importResult.errors.length}</strong> errors
                      </>
                    )}
                    .
                  </p>
                </div>
              </div>

              {importResult.errors?.length > 0 && (
                <div className="card" style={{ padding: '1rem', borderColor: 'var(--status-lost-border)', backgroundColor: 'var(--status-lost-bg)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--status-lost-text)', marginBottom: '0.5rem' }}>
                    Errors ({importResult.errors.length})
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                      maxHeight: '180px',
                      overflowY: 'auto',
                    }}
                  >
                    {importResult.errors.map((errItem, idx) => (
                      <div
                        key={idx}
                        style={{
                          fontSize: '0.75rem',
                          padding: '0.4rem 0.6rem',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'var(--bg-surface)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          border: '1px solid var(--status-lost-border)',
                        }}
                      >
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Row {errItem.row}</span>
                        <span style={{ color: 'var(--status-lost-text)' }}>{errItem.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {importResult.skipped?.length > 0 && (
                <div className="card" style={{ padding: '1rem' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--status-pending-text)', marginBottom: '0.5rem' }}>
                    Skipped Records ({importResult.skipped.length})
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                      maxHeight: '180px',
                      overflowY: 'auto',
                    }}
                  >
                    {importResult.skipped.map((s, idx) => (
                      <div
                        key={idx}
                        style={{
                          fontSize: '0.75rem',
                          padding: '0.4rem 0.6rem',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'var(--bg-surface-raised)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {s.name} ({s.employeeId})
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>{s.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setImportResult(null);
                    setParsedRows([]);
                    setPasteText('');
                    setFileName('');
                    setAvailableSheets([]);
                  }}
                  className="btn btn-outline btn-sm"
                >
                  Import More Users
                </button>
                <button type="button" onClick={onClose} className="btn btn-primary btn-sm">
                  Done & View Directory
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Method Switcher Tabs */}
              <div
                style={{
                  display: 'flex',
                  borderBottom: '1px solid var(--border-default)',
                  marginBottom: '1.25rem',
                  gap: '0.5rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('file')}
                  style={{
                    padding: '0.65rem 1.1rem',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    border: 'none',
                    borderBottom: `2px solid ${activeTab === 'file' ? 'var(--primary)' : 'transparent'}`,
                    backgroundColor: 'transparent',
                    color: activeTab === 'file' ? 'var(--primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Upload size={16} />
                  <span>1. Upload Excel / CSV File</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('paste')}
                  style={{
                    padding: '0.65rem 1.1rem',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    border: 'none',
                    borderBottom: `2px solid ${activeTab === 'paste' ? 'var(--primary)' : 'transparent'}`,
                    backgroundColor: 'transparent',
                    color: activeTab === 'paste' ? 'var(--primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <ClipboardPaste size={16} />
                  <span>2. Copy & Paste from Excel</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('grid')}
                  style={{
                    padding: '0.65rem 1.1rem',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    border: 'none',
                    borderBottom: `2px solid ${activeTab === 'grid' ? 'var(--primary)' : 'transparent'}`,
                    backgroundColor: 'transparent',
                    color: activeTab === 'grid' ? 'var(--primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <FileSpreadsheet size={16} />
                  <span>3. Interactive Multi-Row Grid</span>
                </button>
              </div>

              {/* TAB 1: EXCEL / CSV FILE UPLOAD */}
              {activeTab === 'file' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* Template Download Banner */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.85rem 1.15rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--status-assigned-bg)',
                      border: '1px solid var(--status-assigned-border)',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--status-available-bg)',
                          border: '1px solid var(--status-available-border)',
                          color: 'var(--status-available-text)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <FileSpreadsheet size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          Need the official Vitromed Employee template?
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          Includes Employee ID, Full Name, SAP ID, Email, Department, Plant, Designation, Phone, and Status.
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => handleDownloadExcelTemplate(true)}
                        className="btn btn-outline btn-xs"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          color: 'var(--status-available-text)',
                          borderColor: 'var(--status-available-border)',
                          backgroundColor: 'var(--status-available-bg)',
                          fontWeight: 600,
                        }}
                        title="Download standard Excel workbook template with sample rows and guidelines"
                      >
                        <Download size={13} />
                        <span>Download Excel (.xlsx)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadCSVTemplate(true)}
                        className="btn btn-ghost btn-xs"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          color: 'var(--text-secondary)',
                          borderColor: 'var(--border-default)',
                          backgroundColor: 'var(--bg-surface)',
                        }}
                        title="Download CSV format template"
                      >
                        <Download size={13} />
                        <span>Download CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* Drag and Drop Zone / File Card */}
                  <div
                    style={{
                      border: `2px dashed ${dragActive ? 'var(--primary)' : fileName ? 'var(--status-available-accent)' : 'var(--border-strong)'}`,
                      borderRadius: 'var(--radius-lg)',
                      padding: fileName ? '1.25rem 1.5rem' : '2.25rem 1.5rem',
                      textAlign: 'center',
                      backgroundColor: dragActive
                        ? 'var(--primary-light)'
                        : fileName
                        ? 'var(--status-available-bg)'
                        : 'var(--bg-surface-raised)',
                      transition: 'all 0.2s ease',
                    }}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".xlsx, .xls, .csv, .tsv, .txt, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv, text/plain"
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                    />

                    {!fileName ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                      >
                        <div
                          style={{
                            width: '52px',
                            height: '52px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--status-assigned-bg)',
                            border: '1px solid var(--status-assigned-border)',
                            color: 'var(--status-assigned-text)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 1rem',
                          }}
                        >
                          <Upload size={24} />
                        </div>
                        <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          Click to browse or drag and drop your Employee spreadsheet here
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                          Supports <strong>.xlsx</strong>, <strong>.xls</strong>, and <strong>.csv</strong> files. Auto-detects columns and handles shared group mailboxes.
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '1rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div
                            style={{
                              width: '46px',
                              height: '46px',
                              borderRadius: '10px',
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--status-available-border)',
                              color: 'var(--status-available-text)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <FileSpreadsheet size={24} />
                          </div>
                          <div style={{ textAlign: 'left' }}>
                            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                              {fileName}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                              <span>Sheet: <strong style={{ color: 'var(--text-primary)' }}>{currentSheet || 'Default'}</strong></span>
                              <span> • </span>
                              <span style={{ color: 'var(--status-available-text)', fontWeight: 700 }}>{parsedRows.length} employee rows parsed</span>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="btn btn-outline btn-xs"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <RefreshCw size={12} /> Replace File
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFileName('');
                              setParsedRows([]);
                              setAvailableSheets([]);
                              setCurrentSheet('');
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="btn btn-ghost btn-xs"
                            style={{ color: 'var(--status-lost-text)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Multi-sheet Selector (if Excel has multiple sheets) */}
                  {availableSheets.length > 1 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-surface-raised)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileSpreadsheet size={16} color="#38bdf8" />
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          File has {availableSheets.length} sheets in {fileName}:
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Selected Sheet:</span>
                        <select
                          value={currentSheet}
                          onChange={(e) => handleSelectSheet(e.target.value)}
                          className="input-field"
                          style={{
                            height: '32px',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.6rem',
                          }}
                        >
                          {availableSheets.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PASTE FROM EXCEL / SHEETS */}
              {activeTab === 'paste' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label
                      className="form-label"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span>Paste Table Rows Directly from Excel or Google Sheets:</span>
                      <button
                        type="button"
                        onClick={() => handleDownloadExcelTemplate(true)}
                        className="btn btn-ghost btn-xs"
                        style={{ fontSize: '0.72rem', color: '#38bdf8' }}
                      >
                        <Download size={12} />
                        Download Template
                      </button>
                    </label>
                    <textarea
                      rows={8}
                      placeholder="Paste copied cells from Excel here (tab-separated)...&#10;Example:&#10;VIT-1051	Ramesh Kumar	SAP-IT-01	ramesh@vitromed.com	IT	Vitromed	Network Specialist	9876543210	Active&#10;VIT-1052	Priya Sharma	SAP-ACC-04	priya@vitromed.com	Accounts	Vitromed	Senior Accountant	9876543211	Active"
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      className="input-field"
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', width: '100%' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setPasteText('')}
                      className="btn btn-ghost btn-sm"
                      disabled={!pasteText}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={handleParsePaste}
                      className="btn btn-primary btn-sm"
                      disabled={!pasteText.trim()}
                    >
                      <Sparkles size={14} />
                      <span>Parse Pasted Rows ({pasteText.trim() ? pasteText.trim().split(/\r?\n/).length : 0})</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: INTERACTIVE MULTI-ROW GRID */}
              {activeTab === 'grid' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Quickly type multiple employees directly into the table below:
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const nextOffset = gridRows.length;
                          setGridRows([
                            ...gridRows,
                            createEmptyRow(nextOffset),
                            createEmptyRow(nextOffset + 1),
                            createEmptyRow(nextOffset + 2),
                            createEmptyRow(nextOffset + 3),
                            createEmptyRow(nextOffset + 4),
                          ]);
                        }}
                        className="btn btn-outline btn-xs"
                      >
                        <Plus size={13} />
                        <span>+ Add 5 Rows</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGridRows(gridRows.filter((r) => r.name.trim().length > 0));
                        }}
                        className="btn btn-ghost btn-xs"
                      >
                        Clear Blank Rows
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      overflowX: 'auto',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      maxHeight: '380px',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                      <thead>
                        <tr
                          style={{
                            backgroundColor: 'var(--bg-surface-raised)',
                            borderBottom: '1px solid var(--border-subtle)',
                            position: 'sticky',
                            top: 0,
                            zIndex: 1,
                          }}
                        >
                          <th style={{ padding: '0.55rem 0.5rem', textAlign: 'center', width: '56px', whiteSpace: 'nowrap' }}>Sr. No.</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '100px' }}>Emp ID</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '90px' }}>SAP ID</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '160px' }}>
                            Full Name *
                          </th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '160px' }}>Email Address</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '140px' }}>Department</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '110px' }}>Plant</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '130px' }}>Designation</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'left', width: '100px' }}>Phone</th>
                          <th style={{ padding: '0.55rem 0.65rem', textAlign: 'center', width: '40px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {gridRows.map((row, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                            <td style={{ padding: '0.35rem 0.45rem', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              {idx + 1}
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <input
                                type="text"
                                value={row.employeeId}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].employeeId = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}
                              />
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <input
                                type="text"
                                placeholder="SAP ID"
                                value={row.sapId}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].sapId = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}
                              />
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <input
                                type="text"
                                placeholder="e.g. Ramesh Kumar"
                                value={row.name}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].name = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem', fontWeight: 600 }}
                              />
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <input
                                type="email"
                                placeholder="user@vitromed.com"
                                value={row.email}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].email = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem' }}
                              />
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <select
                                value={row.department}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].department = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem' }}
                              >
                                {deptList.map((d) => (
                                  <option key={d} value={d}>
                                    {d}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <select
                                value={row.location}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].location = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem' }}
                              >
                                {plantList.map((p) => (
                                  <option key={p} value={p}>
                                    {p}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <input
                                type="text"
                                value={row.designation}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].designation = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem' }}
                              />
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem' }}>
                              <input
                                type="text"
                                placeholder="Phone"
                                value={row.phone}
                                onChange={(e) => {
                                  const updated = [...gridRows];
                                  updated[idx].phone = e.target.value;
                                  setGridRows(updated);
                                }}
                                className="input-field"
                                style={{ height: '30px', fontSize: '0.74rem' }}
                              />
                            </td>
                            <td style={{ padding: '0.35rem 0.45rem', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setGridRows(gridRows.filter((_, i) => i !== idx));
                                }}
                                className="btn btn-ghost btn-icon btn-xs"
                                style={{ color: 'var(--text-faint)' }}
                                title="Remove row"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* PRE-FLIGHT VERIFICATION TABLE (FOR FILE & PASTE MODES) */}
              {activeTab !== 'grid' && parsedRows.length > 0 && (
                <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={16} color="#10b981" />
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Parsed Preview ({parsedRows.length} Employees Ready)
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setParsedRows([])}
                      className="btn btn-ghost btn-xs"
                      style={{ color: 'var(--status-lost-text)' }}
                    >
                      Clear Parsed List
                    </button>
                  </div>

                  <div
                    style={{
                      maxHeight: '230px',
                      overflowY: 'auto',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.76rem' }}>
                      <thead>
                        <tr
                          style={{
                            backgroundColor: 'var(--bg-surface-raised)',
                            borderBottom: '1px solid var(--border-subtle)',
                            position: 'sticky',
                            top: 0,
                            zIndex: 1,
                          }}
                        >
                          <th style={{ padding: '0.5rem 0.55rem', textAlign: 'center', width: '56px', whiteSpace: 'nowrap' }}>Sr. No.</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Emp ID</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>SAP ID</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Full Name</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Email</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Department</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Plant</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Designation</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Phone</th>
                          <th style={{ padding: '0.5rem 0.75rem', textAlign: 'center', width: '36px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedRows.map((r, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                            <td
                              style={{
                                padding: '0.45rem 0.55rem',
                                textAlign: 'center',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.74rem',
                                color: 'var(--text-muted)',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {idx + 1}
                            </td>
                            <td
                              style={{
                                padding: '0.45rem 0.75rem',
                                fontFamily: 'var(--font-mono)',
                                color: 'var(--primary)',
                                fontWeight: 600,
                              }}
                            >
                              {r.employeeId}
                            </td>
                            <td
                              style={{
                                padding: '0.45rem 0.75rem',
                                fontFamily: 'var(--font-mono)',
                                color: r.sapId ? 'var(--status-pending-text)' : 'var(--text-faint)',
                              }}
                            >
                              {r.sapId || '—'}
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                              {r.name}
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem', color: 'var(--text-muted)' }}>
                              {r.email}
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem' }}>
                              <span
                                style={{
                                  padding: '0.1rem 0.45rem',
                                  borderRadius: 'var(--radius-xs)',
                                  backgroundColor: 'var(--bg-surface-elevated)',
                                  color: 'var(--text-secondary)',
                                  border: '1px solid var(--border-subtle)',
                                }}
                              >
                                {r.department}
                              </span>
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem', color: 'var(--text-muted)' }}>
                              {r.location}
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem', color: 'var(--text-muted)' }}>
                              {r.designation}
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem', color: 'var(--text-muted)' }}>
                              {r.phone || '—'}
                            </td>
                            <td style={{ padding: '0.45rem 0.75rem', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => setParsedRows(parsedRows.filter((_, i) => i !== idx))}
                                className="btn btn-ghost btn-icon btn-xs"
                                style={{ color: 'var(--text-faint)' }}
                                title="Remove row"
                              >
                                <X size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Duplicate Handling Option */}
              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface-raised)',
                  border: '1px solid var(--border-default)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={updateExisting}
                      onChange={(e) => setUpdateExisting(e.target.checked)}
                      style={{ cursor: 'pointer' }}
                    />
                    <span>Update existing employee records if Employee ID or Email already exists</span>
                  </label>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '2px 0 0 1.5rem' }}>
                    If unchecked, existing records will be skipped to prevent unintended overwrites.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        {!importResult && (
          <div
            style={{
              padding: '0.85rem 1.5rem',
              borderTop: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface-raised)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {activeTab === 'grid' ? (
                <span>
                  Ready to enroll:{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>
                    {gridRows.filter((r) => r.name.trim().length > 0).length}
                  </strong>{' '}
                  staff members
                </span>
              ) : (
                <span>
                  Parsed records:{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>{parsedRows.length}</strong>
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" disabled={loading}>
                Cancel
              </button>

              <button
                type="button"
                onClick={executeImport}
                className="btn btn-primary btn-sm"
                disabled={
                  loading ||
                  (activeTab === 'grid'
                    ? gridRows.filter((r) => r.name.trim().length > 0).length === 0
                    : parsedRows.length === 0)
                }
                style={{ minWidth: '160px' }}
              >
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <RefreshCw size={14} className="spin" />
                    <span>Importing Users...</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Check size={14} />
                    <span>
                      {activeTab === 'grid'
                        ? `Import ${gridRows.filter((r) => r.name.trim().length > 0).length} Employees`
                        : `Import ${parsedRows.length} Employees`}
                    </span>
                  </div>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
