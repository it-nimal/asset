import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB, prisma } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function createBackup() {
  try {
    console.log('[Backup] Connecting to PostgreSQL...');
    const ok = await connectDB();
    if (!ok) throw new Error('Could not connect to PostgreSQL');

    const backupDir = path.resolve(__dirname, '../../backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `postgres_backup_${timestamp}.json`);

    const delegates = [
      ['assets', prisma.asset],
      ['users', prisma.user],
      ['employees', prisma.employee],
      ['departments', prisma.department],
      ['locations', prisma.location],
      ['vendors', prisma.vendor],
      ['softwares', prisma.software],
      ['networkdevices', prisma.networkDevice],
      ['maintenances', prisma.maintenance],
      ['inwards', prisma.inward],
      ['transfers', prisma.transfer],
      ['auditlogs', prisma.auditLog],
      ['notifications', prisma.notification],
      ['purchaseorders', prisma.purchaseOrder],
      ['invoices', prisma.invoice],
      ['mastersettings', prisma.masterSetting],
      ['rolepermissions', prisma.rolePermission],
    ];

    const backupData = {};
    for (const [name, delegate] of delegates) {
      const rows = await delegate.findMany();
      backupData[name] = rows;
      console.log(`Backed up ${name}: ${rows.length} rows`);
    }

    fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2), 'utf8');
    console.log(`\nFull PostgreSQL backup successfully saved to:\n${backupFile}`);
    await disconnectDB();
  } catch (err) {
    console.error('Backup error:', err.message);
    process.exit(1);
  }
}

createBackup();
