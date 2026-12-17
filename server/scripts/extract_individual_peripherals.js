import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB, prisma } from '../config/db.js';
import { Asset, AuditLog } from '../models/Asset.js';
import { generateNextDepartmentAssetTag } from '../utils/assetTag.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const IGNORED_MONITOR_VALUES = new Set(['', 'n/a', 'na', 'none', '-', 'laptop', 'all in one desktop']);

function parseMonitorSpec(rawMon, rawMonSr, parent) {
  const mon = String(rawMon || '').replace(/\s+/g, ' ').trim();
  if (!mon || IGNORED_MONITOR_VALUES.has(mon.toLowerCase())) return null;

  const sr = String(rawMonSr || '').trim();
  const hasRealSr = sr && !/^n\/?a$/i.test(sr) && sr !== '-';

  if (/tv/i.test(mon)) {
    return {
      deviceType: 'TV Display',
      category: 'displays',
      make: parent.make && !/^n\/?a$/i.test(parent.make) ? parent.make : 'Generic',
      model: mon,
      screenSize: mon,
      processor: `${mon} • Display`,
      storage: 'HDMI / DisplayPort',
      customSr: hasRealSr ? sr : '',
    };
  }

  if (/thikvision|thinkvision/i.test(mon)) {
    const sizeMatch = mon.match(/(\d+(?:\.\d+)?\s*inch)/i);
    const size = sizeMatch ? sizeMatch[1] : '27 inch';
    return {
      deviceType: 'Monitor',
      category: 'displays',
      make: 'Lenovo',
      model: `ThinkVision ${size}`,
      screenSize: size,
      processor: `${size} • IPS Display`,
      storage: 'HDMI / DisplayPort / VGA',
      customSr: hasRealSr ? sr : '',
    };
  }

  return {
    deviceType: 'Monitor',
    category: 'displays',
    make: 'Generic',
    model: `${mon} Monitor`,
    screenSize: mon,
    processor: `${mon} • LED/LCD Display`,
    storage: 'HDMI / VGA',
    customSr: hasRealSr ? sr : '',
  };
}

function parseAccessoryToken(token) {
  const t = token.replace(/\s+/g, ' ').trim();
  if (!t) return { extracted: [], keep: false };
  const lower = t.toLowerCase();

  if (lower === 'ups') {
    return {
      extracted: [
        {
          deviceType: 'UPS / Inverter',
          category: 'power',
          make: 'Generic',
          model: 'Desktop UPS',
          processor: '600 VA / Line-Interactive',
          storage: 'Internal 12V 7Ah Battery',
          connectivity: 'AC Power Backup',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'usb k/b & mouse') {
    return {
      extracted: [
        {
          deviceType: 'Keyboard',
          category: 'other',
          make: 'Generic',
          model: 'USB Keyboard',
          processor: 'Full-Size USB Keyboard',
          storage: 'USB Wired',
          connectivity: 'USB Wired',
        },
        {
          deviceType: 'Mouse',
          category: 'other',
          make: 'Generic',
          model: 'USB Mouse',
          processor: 'Optical USB Mouse',
          storage: 'USB Wired',
          connectivity: 'USB Wired',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'wireless k/b & mouse') {
    return {
      extracted: [
        {
          deviceType: 'Keyboard',
          category: 'other',
          make: 'Generic',
          model: 'Wireless Keyboard',
          processor: 'Full-Size Wireless Keyboard',
          storage: 'Wireless (2.4GHz Dongle)',
          connectivity: 'Wireless (2.4GHz Dongle)',
        },
        {
          deviceType: 'Mouse',
          category: 'other',
          make: 'Generic',
          model: 'Wireless Mouse',
          processor: 'Optical Wireless Mouse',
          storage: 'Wireless (2.4GHz Dongle)',
          connectivity: 'Wireless (2.4GHz Dongle)',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'usb keyboard & wireless mouse') {
    return {
      extracted: [
        {
          deviceType: 'Keyboard',
          category: 'other',
          make: 'Generic',
          model: 'USB Keyboard',
          processor: 'Full-Size USB Keyboard',
          storage: 'USB Wired',
          connectivity: 'USB Wired',
        },
        {
          deviceType: 'Mouse',
          category: 'other',
          make: 'Generic',
          model: 'Wireless Mouse',
          processor: 'Optical Wireless Mouse',
          storage: 'Wireless (2.4GHz Dongle)',
          connectivity: 'Wireless (2.4GHz Dongle)',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'keyboard' || lower === 'usb keyboard') {
    return {
      extracted: [
        {
          deviceType: 'Keyboard',
          category: 'other',
          make: 'Generic',
          model: 'USB Keyboard',
          processor: 'Full-Size USB Keyboard',
          storage: 'USB Wired',
          connectivity: 'USB Wired',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'wireless keyboard') {
    return {
      extracted: [
        {
          deviceType: 'Keyboard',
          category: 'other',
          make: 'Generic',
          model: 'Wireless Keyboard',
          processor: 'Full-Size Wireless Keyboard',
          storage: 'Wireless (2.4GHz Dongle)',
          connectivity: 'Wireless (2.4GHz Dongle)',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'usb mouse') {
    return {
      extracted: [
        {
          deviceType: 'Mouse',
          category: 'other',
          make: 'Generic',
          model: 'USB Mouse',
          processor: 'Optical USB Mouse',
          storage: 'USB Wired',
          connectivity: 'USB Wired',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'wireless mouse') {
    return {
      extracted: [
        {
          deviceType: 'Mouse',
          category: 'other',
          make: 'Generic',
          model: 'Wireless Mouse',
          processor: 'Optical Wireless Mouse',
          storage: 'Wireless (2.4GHz Dongle)',
          connectivity: 'Wireless (2.4GHz Dongle)',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'fingure headphone' || lower === 'finger headphone') {
    return {
      extracted: [
        {
          deviceType: 'Headphone',
          category: 'other',
          make: 'Fingers',
          model: 'Wired Headphone',
          processor: 'Over-Ear Wired Headset with Mic',
          storage: 'Wired / USB',
          connectivity: 'Wired / USB',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'usb headphone') {
    return {
      extracted: [
        {
          deviceType: 'Headphone',
          category: 'other',
          make: 'Generic',
          model: 'USB Headphone',
          processor: 'USB Wired Headset with Mic',
          storage: 'USB Wired',
          connectivity: 'USB Wired',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'headphone') {
    return {
      extracted: [
        {
          deviceType: 'Headphone',
          category: 'other',
          make: 'Generic',
          model: 'Wired Headphone',
          processor: 'Wired Headset with Mic',
          storage: 'Wired / 3.5mm / USB',
          connectivity: 'Wired / 3.5mm / USB',
        },
      ],
      keep: false,
    };
  }

  if (lower === 'earphone samsung') {
    return {
      extracted: [
        {
          deviceType: 'Headphone',
          category: 'other',
          make: 'Samsung',
          model: 'Wired Earphone',
          processor: 'In-Ear Wired Earphone with Mic',
          storage: '3.5mm Audio Jack',
          connectivity: '3.5mm Audio Jack',
        },
      ],
      keep: false,
    };
  }

  return { extracted: [], keep: true };
}

async function run() {
  await connectDB();

  const allAssets = await prisma.asset.findMany({
    orderBy: { sn: 'asc' },
  });

  const usedTags = new Set(allAssets.map((a) => String(a.assetNo || '').trim().toUpperCase()).filter(Boolean));
  const usedSerials = new Set(allAssets.map((a) => String(a.sr || '').trim().toUpperCase()).filter(Boolean));
  const existingKeys = new Set(
    allAssets
      .map((a) => a.specifications?.extractedFromKey)
      .filter(Boolean)
  );
  const tagPool = allAssets.map((a) => ({ assetNo: a.assetNo, department: a.department }));
  let maxSn = allAssets.reduce((m, a) => (a.sn && a.sn > m ? a.sn : m), 0);

  const computingParents = allAssets.filter((a) => ['computing', 'servers'].includes(a.category));
  let createdCount = 0;
  let updatedParentsCount = 0;
  const createdByType = {};

  for (const parent of computingParents) {
    const itemsForParent = [];
    let shouldClearMonitor = false;

    // 1. Extract external Screen / Monitor / TV
    const monSpec = parseMonitorSpec(parent.monitorDetails, parent.monitorSerialNo, parent);
    if (monSpec) {
      shouldClearMonitor = true;
      const key = `${parent.id}:MONITOR:1`;
      if (!existingKeys.has(key)) {
        itemsForParent.push({ key, ...monSpec });
      }
    }

    // 2. Extract UPS, Mouse, Keyboard, Headphone from accessories
    const rawAcc = String(parent.accessories || '').trim();
    const tokens = rawAcc
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const remainingTokens = [];
    let accIdx = 0;

    for (const token of tokens) {
      const { extracted, keep } = parseAccessoryToken(token);
      if (keep) {
        remainingTokens.push(token);
      } else {
        for (const item of extracted) {
          accIdx++;
          const key = `${parent.id}:ACC:${accIdx}:${item.deviceType}`;
          if (!existingKeys.has(key)) {
            itemsForParent.push({ key, ...item });
          }
        }
      }
    }

    const newAccText = remainingTokens.join(', ');
    const accChanged = tokens.length > 0 && newAccText !== rawAcc;

    // Insert individual extracted assets
    for (const item of itemsForParent) {
      maxSn++;
      const dept = parent.department || 'General';
      const assetNo = generateNextDepartmentAssetTag({
        deviceType: item.deviceType,
        category: item.category,
        department: dept,
        existingAssets: tagPool,
        usedTags,
      });
      usedTags.add(assetNo.toUpperCase());
      tagPool.push({ assetNo, department: dept });

      const cleanPlant = (parent.plant || 'Vitromed').toUpperCase().replace(/[^A-Z0-9]/g, '');
      let sr = item.customSr || `SR-${cleanPlant}-${assetNo}`;
      if (usedSerials.has(sr.toUpperCase())) {
        sr = `SR-${cleanPlant}-${assetNo}`;
        if (usedSerials.has(sr.toUpperCase())) {
          let suffix = 2;
          while (usedSerials.has(`${sr}-${suffix}`.toUpperCase())) suffix++;
          sr = `${sr}-${suffix}`;
        }
      }
      usedSerials.add(sr.toUpperCase());

      const parentLabel = `${parent.assetNo || parent.sr}${parent.hostName ? ` (${parent.hostName})` : ''}`;

      const doc = {
        sn: maxSn,
        plant: parent.plant || 'Vitromed',
        assetNo,
        assignedEmployeeId: parent.assignedEmployeeId || null,
        userStatus: parent.userStatus || 'Active',
        userName: parent.userName || 'Unassigned',
        empCode: parent.empCode || '',
        mailId: parent.mailId || '',
        department: dept,
        officialNumber: parent.officialNumber || '',
        floorCabin: parent.floorCabin || 'Main Floor',
        deviceType: item.deviceType,
        make: item.make,
        model: item.model,
        sr,
        processor: item.processor || '',
        storage: item.storage || '',
        osVersion: item.connectivity || '',
        monitorDetails: item.screenSize || '',
        monitorSerialNo: item.customSr || '',
        hostName: parent.hostName || '',
        ipAddress: 'N/A',
        category: item.category,
        status: parent.status || (parent.userName && parent.userName !== 'Unassigned' ? 'Assigned' : 'Available'),
        workingCondition: parent.workingCondition || 'Good',
        assignedDate: parent.assignedDate || null,
        remarks: `Paired with ${parent.deviceType} ${parentLabel}`,
        specifications: {
          activeCategory: item.category,
          pairedWithAssetNo: parent.assetNo || parent.sr,
          pairedWithAssetId: parent.id,
          ...(item.connectivity ? { connectivity: item.connectivity } : {}),
          ...(item.screenSize ? { screenSize: item.screenSize } : {}),
          extractedFromKey: item.key,
        },
        extractedFromKey: item.key,
        pairedWithAssetNo: parent.assetNo || parent.sr,
        history: [
          {
            action: 'Created',
            date: new Date(),
            user: 'IT Administrator',
            details: `Converted from ${parent.deviceType} ${parentLabel} to individual replaceable asset (${item.deviceType}: ${item.make} ${item.model})`,
          },
        ],
      };

      await Asset.create(doc);
      existingKeys.add(item.key);
      createdCount++;
      createdByType[item.deviceType] = (createdByType[item.deviceType] || 0) + 1;
    }

    // Clean extracted items from parent's text fields
    if (shouldClearMonitor || accChanged) {
      const updateData = {};
      if (shouldClearMonitor) {
        updateData.monitorDetails = '';
        updateData.monitorSerialNo = '';
      }
      if (accChanged) {
        updateData.accessories = newAccText;
      }
      await prisma.asset.update({
        where: { id: parent.id },
        data: updateData,
      });
      updatedParentsCount++;
    }
  }

  // Re-sync employee allocatedAssetsCount accurately
  const counts = await prisma.asset.groupBy({
    by: ['assignedEmployeeId'],
    where: { assignedEmployeeId: { not: null } },
    _count: true,
  });
  const countMap = new Map(counts.map((c) => [c.assignedEmployeeId, c._count]));
  const allEmployees = await prisma.employee.findMany({ select: { id: true, allocatedAssetsCount: true } });
  for (const emp of allEmployees) {
    const newCount = countMap.get(emp.id) || 0;
    if (emp.allocatedAssetsCount !== newCount) {
      await prisma.employee.update({
        where: { id: emp.id },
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
      recordIdentifier: `INDIVIDUAL-PERIPHERALS-${createdCount}`,
      details: `Converted ${createdCount} peripherals/screens/UPS units into individual replaceable assets: ${JSON.stringify(createdByType)}`,
      ipAddress: '127.0.0.1',
    });
  }

  const totalAssetsAfter = await prisma.asset.count();
  console.log(JSON.stringify({
    createdCount,
    updatedParentsCount,
    createdByType,
    totalAssetsAfter,
  }, null, 2));

  await disconnectDB();
}

run().catch(async (err) => {
  console.error('Extraction failed:', err);
  await disconnectDB();
  process.exit(1);
});
