import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import {
  Asset,
  User,
  Department,
  Location,
  Employee,
  Vendor,
  Software,
  NetworkDevice,
  Maintenance,
  AuditLog,
  Notification,
  PurchaseOrder,
  Invoice,
  MasterSetting,
  Inward,
  Transfer,
} from '../models/Asset.js';
import { RolePermission } from '../models/RolePermission.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DEFAULT_BACKUP_PATH =
  process.argv[2] ||
  'C:/Users/IT/.gemini/antigravity/brain/ce83e240-14f5-4ad7-97c0-d43543f9aab8/scratch/mongo_backup.json';

const COLLECTIONS = [
  { key: 'users', Model: User, uniqueField: 'email' },
  { key: 'locations', Model: Location, uniqueField: 'id' },
  { key: 'departments', Model: Department, uniqueField: 'name' },
  { key: 'vendors', Model: Vendor, uniqueField: 'name' },
  { key: 'employees', Model: Employee, uniqueField: 'employeeId' },
  { key: 'softwares', Model: Software, uniqueField: 'id' },
  { key: 'networkdevices', Model: NetworkDevice, uniqueField: 'id' },
  { key: 'assets', Model: Asset, uniqueField: 'sr' },
  { key: 'inwards', Model: Inward, uniqueField: 'inwardNumber' },
  { key: 'maintenances', Model: Maintenance, uniqueField: 'maintenanceId' },
  { key: 'transfers', Model: Transfer, uniqueField: 'transferId' },
  { key: 'purchaseorders', Model: PurchaseOrder, uniqueField: 'poNumber' },
  { key: 'invoices', Model: Invoice, uniqueField: 'invoiceNumber' },
  { key: 'mastersettings', Model: MasterSetting, uniqueField: 'key' },
  { key: 'rolepermissions', Model: RolePermission, uniqueField: 'role' },
  { key: 'notifications', Model: Notification, uniqueField: 'id' },
  { key: 'auditlogs', Model: AuditLog, uniqueField: 'id' },
];

async function migrate() {
  if (!fs.existsSync(DEFAULT_BACKUP_PATH)) {
    console.error(`Backup file not found at: ${DEFAULT_BACKUP_PATH}`);
    process.exit(1);
  }

  const ok = await connectDB();
  if (!ok) {
    console.error('Failed to connect to PostgreSQL.');
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(DEFAULT_BACKUP_PATH, 'utf8'));
  console.log('[Migrate] Starting MongoDB -> PostgreSQL data migration...\n');

  const summary = [];

  for (const { key, Model, uniqueField } of COLLECTIONS) {
    const docs = Array.isArray(raw[key]) ? raw[key] : [];
    let inserted = 0;
    let skipped = 0;
    let failed = 0;

    for (const doc of docs) {
      try {
        const cleanDoc = { ...doc };
        delete cleanDoc.__v;

        // Check if already exists by _id or unique key
        const idFilter = cleanDoc._id ? { _id: String(cleanDoc._id) } : null;
        let exists = idFilter ? await Model.findOne(idFilter) : null;
        if (!exists && uniqueField !== 'id' && cleanDoc[uniqueField]) {
          exists = await Model.findOne({ [uniqueField]: cleanDoc[uniqueField] });
        }

        if (exists) {
          skipped++;
          continue;
        }

        await Model.create(cleanDoc);
        inserted++;
      } catch (err) {
        failed++;
        console.error(`  [${key}] Failed record (${doc._id || doc.sr || doc.name}): ${err.message}`);
      }
    }

    summary.push({ collection: key, source: docs.length, inserted, skipped, failed });
  }

  console.table(summary);
  await disconnectDB();
  console.log('\n[Migrate] Migration complete!');
}

migrate().catch((err) => {
  console.error('[Migrate] Fatal error:', err);
  process.exit(1);
});
