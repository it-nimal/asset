import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB, prisma } from '../config/db.js';
import { Asset, Employee, AuditLog } from '../models/Asset.js';
import { findMatchingEmployee } from '../controllers/assetInventoryController.js';
import { generateNextDepartmentAssetTag } from '../utils/assetTag.js';
import { normalizeDepartmentName } from '../utils/textHelpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

/**
 * Exact 45-row master list provided by the user (S/N 1..45).
 * Extracts Printers, Barcode/Label Printers, and Scanners as tracked hardware assets.
 */
const MASTER_ROWS = [
  { sn: 1, plant: 'Vitromed', userName: 'Mr. Vishal Baid', department: 'Admin', hostName: 'vishal', hostIp: '192.168.8.70', systemType: 'Laptop', printers: 'HP Laserjet ProvMFP M126MW Printer', printerConn: 'WIFI', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 2, plant: 'Vitromed', userName: 'Babu George', department: 'Admin', hostName: 'babu', hostIp: '192.168.8.22', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 3, plant: 'Vitromed', userName: 'Harpal Singh', department: 'Admin', hostName: 'harpal', hostIp: '192.168.8.75', systemType: 'Laptop', printers: 'HP Laserjet ProvMFP M126MW Printer', printerConn: '192.168.8.241', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 4, plant: 'AVACARA', userName: 'Saloni Gupta', department: 'Avacara', hostName: 'avacara', hostIp: '192.168.8.117', systemType: 'Laptop', printers: 'Color Printer', printerConn: 'USB', cartridge: 'Ink', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 5, plant: 'Vitromed', userName: 'Mr. JK Oswal', department: 'Accounts', hostName: 'Oswal', hostIp: '192.168.8.141', systemType: 'Laptop', printers: 'HP Laser MFP 323sdnw All in One (Lan Printer)', printerConn: 'USB', cartridge: 'HP 181', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 6, plant: 'Vitromed', userName: 'Mukesh Jain', department: 'Accounts', hostName: 'Cash', hostIp: '192.168.8.39', systemType: 'Desktop', printers: 'N/A', printerConn: 'USB', cartridge: 'N/A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 7, plant: 'Vitromed', userName: 'Manju Saxena', department: 'Accounts', hostName: 'manju', hostIp: '192.168.8.28', systemType: 'All in One Desktop', printers: 'PANTUM P3302DN Printer', printerConn: 'USB', cartridge: 'Pantum TL-412HK', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 8, plant: 'Vitromed', userName: 'Mukesh Soni', department: 'Accounts', hostName: 'acc3', hostIp: '192.168.8.132', systemType: 'Desktop', printers: 'Canon LBP6230 dn (Lan Printer)', printerConn: '192.168.8.244', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 9, plant: 'Vitromed', userName: 'Nidhi Mathur', department: 'Accounts', hostName: 'acc8', hostIp: '192.168.8.37', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 10, plant: 'Vitromed', userName: 'Sandeep Dugar', department: 'Accounts', hostName: 'acc14', hostIp: '192.168.8.139', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 11, plant: 'Vitromed', userName: 'Dalip Singh', department: 'Accounts', hostName: 'acc4', hostIp: '192.168.8.30', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 12, plant: 'Vitromed', userName: 'Poonam Chand', department: 'Accounts', hostName: 'computax', hostIp: '192.168.8.31', systemType: 'Desktop', printers: 'Canon LBP6230 dn (Lan Printer)', printerConn: '192.168.8.242', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 13, plant: 'Vitromed', userName: 'Vikki', department: 'HRD', hostName: 'hrd', hostIp: '192.168.8.35', systemType: 'Desktop', printers: 'Canon LBP6230 dn (Lan Printer)', printerConn: '192.168.8.245', cartridge: '326', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 14, plant: 'Vitromed', userName: 'Rajat Sharma', department: 'Purchase', hostName: 'purchase', hostIp: '192.168.8.44', systemType: 'Desktop', printers: 'HP LaserJet Pro MFP M128fn Printer (3in1)', printerConn: '192.168.8.224', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 15, plant: 'Vitromed', userName: 'Madhuvan Sharma', department: 'Production', hostName: 'cath1-bg', hostIp: '192.168.8.85', systemType: 'Desktop', printers: 'N/A', printerConn: 'USB', cartridge: 'N/A', labelPrinters: 'TSC TE310', scanners: 'N/A' },
  { sn: 16, plant: 'Vitromed', userName: 'Shreya Katiyar', department: 'Production', hostName: 'cath1', hostIp: '192.168.8.112', systemType: 'Desktop', printers: 'HP Laserjet 1020 Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 17, plant: 'Vitromed', userName: 'Rakesh Punia', department: 'Production', hostName: 'BMR', hostIp: '192.168.8.51', systemType: 'Desktop', printers: 'Pantum P3302DN Printer', printerConn: '192.168.8.228', cartridge: 'Pentum TL-412HR', labelPrinters: 'TSC 244 Pro, TSC 244 Pro', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 18, plant: 'Vitromed', userName: 'Dropati Singh', department: 'Production', hostName: 'cath2sap', hostIp: '192.168.8.60', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'Canon LiDE110 Scanner' },
  { sn: 19, plant: 'Vitromed', userName: 'Prem Prakash NO User', department: 'Production', hostName: 'Urinebag-bg', hostIp: '192.168.8.121', systemType: 'Desktop', printers: 'N/A', printerConn: 'USB', cartridge: 'N/A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 20, plant: 'Vitromed', userName: 'Pintu Sharma (CR IV)', department: 'Production', hostName: 'IV', hostIp: '192.168.8.150', systemType: 'Desktop', printers: 'N/A', printerConn: 'USB', cartridge: 'N/A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 21, plant: 'Vitromed', userName: 'Sitaram Yadav (CR NCR)', department: 'Production', hostName: 'ncr', hostIp: '192.168.8.151', systemType: 'Desktop', printers: 'N/A', printerConn: 'USB', cartridge: 'N/A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 22, plant: 'Vitromed', userName: 'Yogesh Khandelwal', department: 'Tool Room', hostName: 'TR2', hostIp: '192.168.8.113', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 23, plant: 'Vitromed', userName: 'Mannu Singh', department: 'Tubing', hostName: 'tubing-bg', hostIp: '192.168.8.142', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 24, plant: 'Vitromed', userName: 'Gajendra Singh', department: 'Quality Lab', hostName: 'QC1', hostIp: '192.168.8.72', systemType: 'Desktop', printers: 'HP LaserJet Pro MFP M128fn', printerConn: '192.168.8.225', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 25, plant: 'Vitromed', userName: 'Mukesh Kuldeep', department: 'Quality Lab', hostName: 'QC4', hostIp: '192.168.8.99', systemType: 'Desktop', printers: 'HP Laserjet P1106 Printer', printerConn: 'USB', cartridge: '88A', labelPrinters: 'N/A', scanners: 'Canon Lide 110 Scanner' },
  { sn: 26, plant: 'Vitromed', userName: 'Kuldeep Singh', department: 'Quality Lab', hostName: 'QC5', hostIp: '192.168.8.116', systemType: 'Desktop', printers: 'HP Laserjet 1018 Printer', printerConn: 'USB', cartridge: '88A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 27, plant: 'Vitromed', userName: 'Rahul Saxena', department: 'Quality Lab', hostName: 'QC8', hostIp: '192.168.8.138', systemType: 'Desktop', printers: 'N/A', printerConn: 'USB', cartridge: 'N/A', labelPrinters: 'TSC 244 Pro', scanners: 'N/A' },
  { sn: 28, plant: 'Vitromed', userName: 'Kailash Rawat', department: 'Store (Metal gate)', hostName: 'metalgate3', hostIp: '192.168.8.50', systemType: 'Desktop', printers: 'Canon LBP6230 dn (Lan Printer)', printerConn: '192.168.8.226', cartridge: '326', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 29, plant: 'Vitromed', userName: 'Manoj Sharma', department: 'Store (Main Store)', hostName: 'Manoj', hostIp: '192.168.8.48', systemType: 'Desktop', printers: 'HP Laserjet P1106', printerConn: 'USB', cartridge: '12A', labelPrinters: 'TSC 244 Pro', scanners: 'N/A' },
  { sn: 30, plant: 'Vitromed', userName: 'Punit kumar', department: 'Store (Duplex)', hostName: 'duplex', hostIp: '192.168.8.76', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 31, plant: 'Vitromed', userName: 'Component Store', department: 'Store (Component )', hostName: 'componentstore', hostIp: '192.168.8.88', systemType: 'Desktop', printers: 'HP Laserjet 1020 Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 32, plant: 'Vitromed', userName: 'Sunil Kumar Bhardwaj', department: 'Maintenance', hostName: 'sunil', hostIp: '192.168.8.83', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'Canon LiDE110 Scanner' },
  { sn: 33, plant: 'Vitromed', userName: 'Suraj Singh', department: 'Moulding', hostName: 'mld2', hostIp: '192.168.8.77', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 34, plant: 'Vitromed', userName: 'NL Sharma', department: 'IT', hostName: 'NTLIT', hostIp: '192.168.8.221', systemType: 'Laptop', printers: 'HP Laserjet 1020 Plus Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 35, plant: 'Vitromed', userName: 'Neeraj Kumawat', department: 'IT', hostName: 'IT', hostIp: '192.168.8.91', systemType: 'Desktop', printers: 'Pantum P3302DN Printer, Brother MFC-J5910DW Color Printer', printerConn: '192.168.8.231, 192.168.8. 254', cartridge: 'Pentum TL-412HK, Inkjet', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 36, plant: 'JPPL', userName: 'Rajesh Nair', department: 'JPPL', hostName: 'rajeshr', hostIp: '192.168.8.23', systemType: 'Laptop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'TSC 244 Pro', scanners: 'Canon LiDE110 Scanner' },
  { sn: 37, plant: 'JPPL', userName: 'Ranjeet Singh', department: 'JPPL', hostName: 'railwaylab', hostIp: '192.168.8.24', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 38, plant: 'JPPL', userName: 'Vivek Soni', department: 'JPPL', hostName: 'jppl', hostIp: '192.168.8.127', systemType: 'Desktop', printers: 'Pantum P3302DN Printer', printerConn: '192.168.8.230', cartridge: 'Pentum TL-412HK', labelPrinters: 'N/A', scanners: 'Canon LiDE 300 Scanner' },
  { sn: 39, plant: 'JPPL', userName: 'Preeti Parmar', department: 'JPPL', hostName: 'jppl', hostIp: '192.168.8.140', systemType: 'Desktop', printers: 'Pantum P3302DN Printer', printerConn: '192.168.8.232', cartridge: 'Pentum TL-412HK', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 40, plant: 'JPPL', userName: 'Heico Machine', department: 'JPPL', hostName: 'Heico', hostIp: '192.168.8.122', systemType: 'Desktop', printers: 'Inkjet Color Printer', printerConn: 'USB', cartridge: 'Inkjet', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 41, plant: 'Vitromed', userName: 'Chandan Saini', department: 'ETO & Dispatch', hostName: 'dispatch', hostIp: '192.168.8.52', systemType: 'Desktop', printers: 'Canon LBP6230 dn (Lan Printer)', printerConn: '192.168.8.229', cartridge: '326', labelPrinters: 'TSC 244 Pro', scanners: 'N/A' },
  { sn: 42, plant: 'Vitromed', userName: 'Scada PC -1', department: 'ETO & Dispatch', hostName: 'Desktop-unf3ckh', hostIp: '192.168.8.202', systemType: 'Desktop', printers: 'Canon LBP2900B Printer', printerConn: 'USB', cartridge: '12A', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 43, plant: 'Vitromed', userName: 'ETO Machine-2', department: 'ETO & Dispatch', hostName: 'N/A', hostIp: 'N/A', systemType: 'ETO Machine', printers: 'Dot Matrix Printer Printer', printerConn: 'Perllaer Port', cartridge: 'Ribbin', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 44, plant: 'Vitromed', userName: 'ETO Machine-3', department: 'ETO & Dispatch', hostName: 'N/A', hostIp: 'N/A', systemType: 'ETO Machine', printers: 'Dot Matrix Printer Printer', printerConn: 'Perllaer Port', cartridge: 'Ribbin', labelPrinters: 'N/A', scanners: 'N/A' },
  { sn: 45, plant: 'Vitromed', userName: 'ETO Machine-4', department: 'ETO & Dispatch', hostName: 'N/A', hostIp: 'N/A', systemType: 'ETO Machine', printers: 'Dot Matrix Printer Printer', printerConn: 'Perllaer Port', cartridge: 'Ribbin', labelPrinters: 'N/A', scanners: 'N/A' },
];

const EMPLOYEE_ALIASES = {
  'rakesh punia': 'Rakesh Poonia',
  'rakesh pooniya': 'Rakesh Poonia',
  'kailash rawat': 'Kailash Singh Rawat',
};

function parsePrinterMakeModel(rawName) {
  const name = rawName.replace(/\s+/g, ' ').trim();
  const lower = name.toLowerCase();

  if (lower.includes('m126mw')) return { make: 'HP', model: 'LaserJet Pro MFP M126MW', tech: 'Monochrome Laser MFP' };
  if (lower.includes('lbp2900b')) return { make: 'Canon', model: 'LBP2900B', tech: 'Monochrome Laser' };
  if (lower.includes('323sdnw')) return { make: 'HP', model: 'Laser MFP 323sdnw All-in-One', tech: 'Monochrome Laser MFP' };
  if (lower.includes('p3302dn')) return { make: 'Pantum', model: 'P3302DN', tech: 'Monochrome Laser' };
  if (lower.includes('lbp6230')) return { make: 'Canon', model: 'LBP6230dn', tech: 'Monochrome Laser' };
  if (lower.includes('m128fn')) return { make: 'HP', model: 'LaserJet Pro MFP M128fn', tech: 'Monochrome Laser MFP' };
  if (lower.includes('1020 plus')) return { make: 'HP', model: 'LaserJet 1020 Plus', tech: 'Monochrome Laser' };
  if (lower.includes('1020')) return { make: 'HP', model: 'LaserJet 1020', tech: 'Monochrome Laser' };
  if (lower.includes('p1106')) return { make: 'HP', model: 'LaserJet P1106', tech: 'Monochrome Laser' };
  if (lower.includes('1018')) return { make: 'HP', model: 'LaserJet 1018', tech: 'Monochrome Laser' };
  if (lower.includes('mfc-j5910dw')) return { make: 'Brother', model: 'MFC-J5910DW Color', tech: 'Color Inkjet MFP' };
  if (lower.includes('inkjet color')) return { make: 'Generic', model: 'Inkjet Color Printer', tech: 'Color Inkjet' };
  if (lower.includes('color printer')) return { make: 'Generic', model: 'Color Printer', tech: 'Color Inkjet' };
  if (lower.includes('dot matrix')) return { make: 'Generic', model: 'Dot Matrix Printer', tech: 'Dot Matrix (Ribbon)' };
  return { make: 'Generic', model: name, tech: 'Printer' };
}

function parseLabelPrinterMakeModel(rawName) {
  const name = rawName.replace(/\s+/g, ' ').trim();
  const lower = name.toLowerCase();
  if (lower.includes('te310')) return { make: 'TSC', model: 'TE310', tech: 'Thermal Transfer Barcode' };
  if (lower.includes('244 pro')) return { make: 'TSC', model: '244 Pro', tech: 'Thermal Transfer Barcode' };
  return { make: 'TSC', model: name, tech: 'Thermal Barcode' };
}

function parseScannerMakeModel(rawName) {
  const name = rawName.replace(/\s+/g, ' ').trim();
  const lower = name.toLowerCase();
  if (lower.includes('300')) return { make: 'Canon', model: 'LiDE 300', tech: 'Flatbed CIS Scanner' };
  if (lower.includes('110')) return { make: 'Canon', model: 'LiDE 110', tech: 'Flatbed CIS Scanner' };
  return { make: 'Canon', model: name, tech: 'Flatbed Scanner' };
}

function normalizeCartridge(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!s || /^n\/?a$/i.test(s)) return '';
  if (/^pentum\s+tl-412hk$/i.test(s) || /^pantum\s+tl-412hk$/i.test(s)) return 'Pantum TL-412HK';
  if (/^pentum\s+tl-412hr$/i.test(s)) return 'Pantum TL-412HR';
  if (/^ribbin$/i.test(s)) return 'Ribbon';
  return s;
}

function normalizeConnectivity(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  const cleanIp = s.replace(/\s+/g, '');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(cleanIp)) {
    return { ipAddress: cleanIp, connectivity: 'LAN / Ethernet' };
  }
  if (/wifi/i.test(s)) return { ipAddress: 'N/A', connectivity: 'Wi-Fi' };
  if (/perllaer|parallel/i.test(s)) return { ipAddress: 'N/A', connectivity: 'Parallel Port' };
  if (/usb/i.test(s)) return { ipAddress: 'N/A', connectivity: 'USB' };
  return { ipAddress: 'N/A', connectivity: s || 'USB' };
}

function resolveSubLocation(rawDept) {
  const match = String(rawDept || '').match(/\(([^)]+)\)/);
  if (match) {
    return match[1].replace(/\s+/g, ' ').trim();
  }
  return 'Main Floor';
}

async function run() {
  await connectDB();

  const allEmployees = await Employee.find({}).lean();
  const existingAssets = await prisma.asset.findMany({
    select: { id: true, sn: true, assetNo: true, sr: true, department: true, specifications: true, extraFields: true },
  });

  const usedTags = new Set(existingAssets.map((a) => String(a.assetNo || '').trim().toUpperCase()).filter(Boolean));
  const usedSerials = new Set(existingAssets.map((a) => String(a.sr || '').trim().toUpperCase()).filter(Boolean));
  const existingImportKeys = new Set(
    existingAssets
      .map((a) => a.specifications?.peripheralImportKey || a.extraFields?.peripheralImportKey)
      .filter(Boolean)
  );

  let maxSn = existingAssets.reduce((m, a) => (a.sn && a.sn > m ? a.sn : m), 0);

  const itemsToInsert = [];

  for (const row of MASTER_ROWS) {
    const normDept = normalizeDepartmentName(row.department);
    const floorCabin = resolveSubLocation(row.department);
    const rawUser = row.userName.trim();
    const aliasUser = EMPLOYEE_ALIASES[rawUser.toLowerCase()] || rawUser;
    const matchedEmp = findMatchingEmployee(aliasUser, normDept, allEmployees);

    const custodianName = rawUser;
    const empCode = matchedEmp?.employeeId || matchedEmp?.empCode || '';
    const mailId = matchedEmp?.email && !/^n\/?a$/i.test(matchedEmp.email) ? matchedEmp.email : '';
    const officialNumber = matchedEmp?.phone && !/^n\/?a$/i.test(matchedEmp.phone) ? matchedEmp.phone : '';
    const assignedEmployeeId = matchedEmp?._id || null;
    const status = 'Assigned';

    const hostRef =
      row.hostIp && row.hostIp !== 'N/A'
        ? `${row.hostName} (${row.hostIp})`
        : row.hostName !== 'N/A'
        ? row.hostName
        : row.userName;

    // 1. Printers
    if (row.printers && !/^n\/?a$/i.test(row.printers)) {
      const printerList = row.printers.split(',').map((s) => s.trim()).filter(Boolean);
      const connList = row.printerConn.split(',').map((s) => s.trim()).filter(Boolean);
      const cartList = row.cartridge.split(',').map((s) => s.trim()).filter(Boolean);

      printerList.forEach((pName, idx) => {
        const importKey = `ROW-${row.sn}-PRINTER-${idx + 1}`;
        if (existingImportKeys.has(importKey)) return;

        const { make, model, tech } = parsePrinterMakeModel(pName);
        const { ipAddress, connectivity } = normalizeConnectivity(connList[idx] ?? connList[0]);
        const cartridge = normalizeCartridge(cartList[idx] ?? cartList[0]);

        itemsToInsert.push({
          importKey,
          row,
          normDept,
          floorCabin,
          custodianName,
          empCode,
          mailId,
          officialNumber,
          assignedEmployeeId,
          status,
          deviceType: 'Printer',
          make,
          model,
          tech,
          ipAddress,
          connectivity,
          cartridge,
          hostRef,
        });
      });
    }

    // 2. Barcode / Label Printers
    if (row.labelPrinters && !/^n\/?a$/i.test(row.labelPrinters)) {
      const labelList = row.labelPrinters.split(',').map((s) => s.trim()).filter(Boolean);
      labelList.forEach((lpName, idx) => {
        const importKey = `ROW-${row.sn}-LABEL-${idx + 1}`;
        if (existingImportKeys.has(importKey)) return;

        const { make, model, tech } = parseLabelPrinterMakeModel(lpName);
        itemsToInsert.push({
          importKey,
          row,
          normDept,
          floorCabin,
          custodianName,
          empCode,
          mailId,
          officialNumber,
          assignedEmployeeId,
          status,
          deviceType: 'Barcode / Label Printer',
          make,
          model,
          tech,
          ipAddress: 'N/A',
          connectivity: 'USB',
          cartridge: 'Thermal Ribbon / Label Roll',
          hostRef,
        });
      });
    }

    // 3. Scanners
    if (row.scanners && !/^n\/?a$/i.test(row.scanners)) {
      const scannerList = row.scanners.split(',').map((s) => s.trim()).filter(Boolean);
      scannerList.forEach((scName, idx) => {
        const importKey = `ROW-${row.sn}-SCANNER-${idx + 1}`;
        if (existingImportKeys.has(importKey)) return;

        const { make, model, tech } = parseScannerMakeModel(scName);
        itemsToInsert.push({
          importKey,
          row,
          normDept,
          floorCabin,
          custodianName,
          empCode,
          mailId,
          officialNumber,
          assignedEmployeeId,
          status,
          deviceType: 'Scanner',
          make,
          model,
          tech,
          ipAddress: 'N/A',
          connectivity: 'USB',
          cartridge: '',
          hostRef,
        });
      });
    }
  }

  console.log(`Prepared ${itemsToInsert.length} new imaging/printer items to insert.`);

  let createdCount = 0;
  const tagPool = existingAssets.map((a) => ({ assetNo: a.assetNo, department: a.department }));

  for (const item of itemsToInsert) {
    maxSn++;
    const assetNo = generateNextDepartmentAssetTag({
      deviceType: item.deviceType,
      category: 'printers',
      department: item.normDept,
      existingAssets: tagPool,
      usedTags,
    });
    usedTags.add(assetNo.toUpperCase());
    tagPool.push({ assetNo, department: item.normDept });

    const cleanPlant = (item.row.plant || 'Vitromed').toUpperCase().replace(/[^A-Z0-9]/g, '');
    let sr = `SR-${cleanPlant}-${assetNo}`;
    if (usedSerials.has(sr.toUpperCase())) {
      let suffix = 2;
      while (usedSerials.has(`${sr}-${suffix}`.toUpperCase())) suffix++;
      sr = `${sr}-${suffix}`;
    }
    usedSerials.add(sr.toUpperCase());

    const remarksParts = [
      `Connected to ${item.hostRef} [${item.row.systemType}]`,
      item.cartridge ? `Cartridge/Ribbon: ${item.cartridge}` : null,
      `Interface: ${item.connectivity}`,
    ].filter(Boolean);

    const doc = {
      sn: maxSn,
      plant: item.row.plant,
      assetNo,
      assignedEmployeeId: item.assignedEmployeeId,
      userStatus: 'Active',
      userName: item.custodianName,
      empCode: item.empCode,
      mailId: item.mailId,
      department: item.normDept,
      officialNumber: item.officialNumber,
      floorCabin: item.floorCabin,
      deviceType: item.deviceType,
      make: item.make,
      model: item.model,
      sr,
      processor: item.tech,
      storage: item.cartridge,
      osVersion: item.connectivity,
      hostName: item.row.hostName !== 'N/A' ? item.row.hostName : '',
      ipAddress: item.ipAddress,
      category: 'printers',
      status: item.status,
      workingCondition: 'Good',
      remarks: remarksParts.join(' • '),
      specifications: {
        activeCategory: 'printers',
        printTechnology: item.tech,
        tonerCartridge: item.cartridge,
        tonerCartridgeModel: item.cartridge,
        connectivity: item.connectivity,
        connectedHost: item.hostRef,
        peripheralImportKey: item.importKey,
        sourceSheetSn: item.row.sn,
        hostSystemType: item.row.systemType,
        hostIpAddress: item.row.hostIp,
      },
      peripheralImportKey: item.importKey,
      sourceSheetSn: item.row.sn,
      hostSystemType: item.row.systemType,
      hostIpAddress: item.row.hostIp,
      history: [
        {
          action: 'Created',
          date: new Date(),
          user: 'IT Administrator',
          details: `Added ${item.deviceType}: ${item.make} ${item.model} (${item.connectivity}${item.ipAddress !== 'N/A' ? ` / ${item.ipAddress}` : ''}) assigned to ${item.custodianName} (${item.normDept})`,
        },
      ],
    };

    await Asset.create(doc);
    createdCount++;
  }

  // Re-sync employee allocatedAssetsCount accurately
  const counts = await prisma.asset.groupBy({
    by: ['assignedEmployeeId'],
    where: { assignedEmployeeId: { not: null } },
    _count: true,
  });
  const countMap = new Map(counts.map((c) => [c.assignedEmployeeId, c._count]));
  for (const emp of allEmployees) {
    const newCount = countMap.get(emp._id) || 0;
    if (emp.allocatedAssetsCount !== newCount) {
      await prisma.employee.update({
        where: { id: emp._id },
        data: { allocatedAssetsCount: newCount },
      });
    }
  }

  if (createdCount > 0) {
    await AuditLog.create({
      username: 'IT Administrator',
      userFullName: 'IT Administrator',
      userRole: 'Super Admin',
      action: 'BULK_IMPORT',
      module: 'Assets',
      recordIdentifier: `PRINTERS-SCANNERS-${createdCount}`,
      details: `Added ${createdCount} Printers, Barcode/Label Printers, and Scanners from master list`,
      ipAddress: '127.0.0.1',
    });
  }

  const totalAfter = await prisma.asset.count();
  const byType = await prisma.asset.groupBy({
    by: ['deviceType'],
    where: { category: 'printers' },
    _count: true,
  });

  console.log(`SUCCESS: Created ${createdCount} new items. Total assets in DB: ${totalAfter}`);
  console.log('Printers & Imaging breakdown:', JSON.stringify(byType));
  await disconnectDB();
}

run().catch(async (err) => {
  console.error('Import failed:', err);
  await disconnectDB();
  process.exit(1);
});
