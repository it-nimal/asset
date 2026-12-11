import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import prisma, { connectDB, disconnectDB } from '../config/db.js';
import { formatDepartmentAssetTag, getDepartmentCode } from '../utils/assetTag.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function regenerateAllAssetTags() {
  const ok = await connectDB();
  if (!ok) {
    console.error('Failed to connect to PostgreSQL.');
    process.exit(1);
  }

  try {
    const assets = await prisma.asset.findMany({
      orderBy: [{ sn: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        sn: true,
        assetNo: true,
        deviceType: true,
        category: true,
        department: true,
      },
    });

    const deptCounters = new Map();
    const usedTags = new Set();
    const updates = [];

    for (const asset of assets) {
      const deptCode = getDepartmentCode(asset.department);
      let nextSeq = (deptCounters.get(deptCode) || 0) + 1;
      let newTag = formatDepartmentAssetTag(asset.deviceType, asset.department, nextSeq, asset.category);

      while (usedTags.has(newTag.toUpperCase())) {
        nextSeq++;
        newTag = formatDepartmentAssetTag(asset.deviceType, asset.department, nextSeq, asset.category);
      }

      deptCounters.set(deptCode, nextSeq);
      usedTags.add(newTag.toUpperCase());
      updates.push({ id: asset.id, oldTag: asset.assetNo, newTag, department: asset.department, deviceType: asset.deviceType });
    }

    await prisma.$transaction(
      updates.map((u) =>
        prisma.asset.update({
          where: { id: u.id },
          data: { assetNo: u.newTag },
        })
      )
    );

    console.log(`Updated ${updates.length} asset tags across ${deptCounters.size} department codes.`);
    console.log('Sample updated tags:');
    updates.slice(0, 12).forEach((u) => {
      console.log(`  [${u.department} | ${u.deviceType}] ${u.oldTag || '(none)'} -> ${u.newTag}`);
    });
  } finally {
    await disconnectDB();
  }
}

regenerateAllAssetTags().catch((err) => {
  console.error('Regeneration failed:', err);
  process.exit(1);
});
