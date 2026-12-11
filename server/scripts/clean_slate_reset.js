import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB, prisma } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function cleanSlateReset() {
  try {
    console.log('[Reset] Connecting to PostgreSQL...');
    const ok = await connectDB();
    if (!ok) throw new Error('Could not connect to PostgreSQL');

    const tablesToClear = [
      ['assets', prisma.asset],
      ['employees', prisma.employee],
      ['transfers', prisma.transfer],
      ['maintenances', prisma.maintenance],
      ['inwards', prisma.inward],
      ['notifications', prisma.notification],
      ['network_devices', prisma.networkDevice],
      ['softwares', prisma.software],
      ['purchase_orders', prisma.purchaseOrder],
      ['invoices', prisma.invoice],
      ['audit_logs', prisma.auditLog],
    ];

    const results = {};
    for (const [name, delegate] of tablesToClear) {
      try {
        const countBefore = await delegate.count();
        if (countBefore > 0) {
          const res = await delegate.deleteMany({});
          results[name] = { before: countBefore, deleted: res.count, after: 0 };
        } else {
          results[name] = { before: 0, deleted: 0, after: 0 };
        }
      } catch (err) {
        results[name] = { error: err.message };
      }
    }

    const userCount = await prisma.user.count();
    const locationCount = await prisma.location.count();
    const deptCount = await prisma.department.count();

    console.log('\n--- WIPE SUMMARY ---');
    console.table(results);

    console.log('\n--- PRESERVED SYSTEM MASTERS ---');
    console.log(`- Admin / User Logins ('users'): ${userCount} accounts active`);
    console.log(`- Plants & Locations ('locations'): ${locationCount} locations`);
    console.log(`- Departments ('departments'): ${deptCount} departments`);

    await disconnectDB();
    console.log('\nPostgreSQL database is clean and ready!');
  } catch (err) {
    console.error('Reset error:', err.message);
  }
}

cleanSlateReset();
