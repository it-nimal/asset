import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const XLSX = require('../../client/node_modules/xlsx');
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import { normalizeExcelAssetRecord, findMatchingEmployee, isNAOrDummy } from '../controllers/assetInventoryController.js';
import Asset from '../models/Asset.js';
import Employee from '../models/Employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function restore() {
  await connectDB();
  console.log('Connected to PostgreSQL');

  const wb = XLSX.readFile('d:/User Data/Desktop/data for asset.xlsx');
  const rawAoa = XLSX.utils.sheet_to_json(wb.Sheets['Sheet1'], { header: 1, defval: '' });

  const headerCounts = {};
  const headers = rawAoa[0].map((h, colIdx) => {
    const raw = String(h || '').trim();
    if (!raw) return `Column_${colIdx + 1}`;
    const norm = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    headerCounts[norm] = (headerCounts[norm] || 0) + 1;
    if (headerCounts[norm] === 1) return raw;
    if (norm === 'username') return 'User Name (Login)';
    return `${raw}_${headerCounts[norm] - 1}`;
  });

  const dataRows = [];
  for (let r = 1; r < rawAoa.length; r++) {
    const row = rawAoa[r];
    if (!Array.isArray(row)) continue;
    const nonEmptyCells = row.filter((c) => c !== '' && c !== null && c !== undefined);
    if (nonEmptyCells.length === 0) continue;
    if (nonEmptyCells.length <= 1 && !row[1] && !row[2] && !row[4]) continue;

    const obj = {};
    headers.forEach((h, colIdx) => {
      if (h) {
        obj[h] = row[colIdx] !== undefined && row[colIdx] !== null ? String(row[colIdx]).trim() : '';
      }
    });
    dataRows.push(obj);
  }

  console.log(`Parsed ${dataRows.length} rows from Excel`);

  const allEmployees = await Employee.find({}).lean();
  console.log(`Loaded ${allEmployees.length} employees`);

  const highestSnDoc = await Asset.findOne().sort({ sn: -1 });
  let nextSn = (highestSnDoc?.sn || 0) + 1;

  let insertedCount = 0;
  let updatedCount = 0;

  for (let i = 0; i < dataRows.length; i++) {
    const normalized = normalizeExcelAssetRecord(dataRows[i], nextSn);
    if (!normalized) continue;

    const matchedEmp = findMatchingEmployee(normalized.userName, normalized.department, allEmployees);
    if (matchedEmp) {
      normalized.assignedEmployeeId = matchedEmp._id;
      normalized.departmentId = matchedEmp.departmentId || null;
      normalized.locationId = matchedEmp.locationId || null;
      normalized.userName = matchedEmp.name;
      normalized.empCode = matchedEmp.employeeId || matchedEmp.empCode || '';
      normalized.department = matchedEmp.department || normalized.department;
      normalized.plant = matchedEmp.plant || matchedEmp.location || normalized.plant;
      if (matchedEmp.email && (!normalized.mailId || normalized.mailId === 'Unassigned')) {
        normalized.mailId = matchedEmp.email;
      }
      if (matchedEmp.phone && !normalized.officialNumber) {
        normalized.officialNumber = matchedEmp.phone;
      }
      if (!normalized.status || normalized.status === 'Available') {
        normalized.status = 'Assigned';
      }
    } else {
      normalized.assignedEmployeeId = null;
      if (normalized.userName === 'Unassigned') {
        normalized.empCode = '';
        if (['Assigned', 'allocated', 'in use'].includes((normalized.status || '').toLowerCase())) {
          normalized.status = 'Available';
        }
      }
    }

    let existing = null;
    if (normalized.sr && !isNAOrDummy(normalized.sr) && !normalized.sr.startsWith('SR-')) {
      existing = await Asset.findOne({ sr: normalized.sr });
    }
    if (!existing && normalized.assetNo && !isNAOrDummy(normalized.assetNo)) {
      existing = await Asset.findOne({ plant: normalized.plant, assetNo: normalized.assetNo });
    }

    if (existing) {
      await Asset.findByIdAndUpdate(existing._id, { $set: normalized }, { new: true });
      updatedCount++;
    } else {
      await Asset.create(normalized);
      insertedCount++;
      nextSn++;
    }
  }

  // Update counts on employees
  const counts = await Asset.aggregate([
    { $match: { assignedEmployeeId: { $ne: null } } },
    { $group: { _id: '$assignedEmployeeId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const bulkOps = allEmployees.map((emp) => ({
    updateOne: {
      filter: { _id: emp._id },
      update: { $set: { allocatedAssetsCount: countMap.get(String(emp._id)) || 0 } },
    },
  }));
  if (bulkOps.length > 0) {
    await Employee.bulkWrite(bulkOps);
  }

  const finalTotal = await Asset.countDocuments();
  console.log(`\nImport completed! Inserted: ${insertedCount}, Updated: ${updatedCount}, Total assets in PostgreSQL: ${finalTotal}`);

  await disconnectDB();
}

restore().catch(console.error);
