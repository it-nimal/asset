import { formatDate } from './date.js';
import { getWarrantyStatus } from './warrantyUtils.js';

/**
 * Maximum safe UTF-8 byte limits for offline QR codes.
 * Version 40 Error Correction L supports up to 2,953 bytes,
 * while ~1,350 bytes keeps QR module density crisp for phone cameras.
 */
export const QR_DENSITY_PRESETS = {
  phone: {
    id: 'phone',
    label: 'Phone Camera Friendly (~1.3 KB / QR)',
    maxBytes: 1350,
    errorCorrectionLevel: 'M',
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced (~1.8 KB / QR)',
    maxBytes: 1850,
    errorCorrectionLevel: 'L',
  },
  dense: {
    id: 'dense',
    label: 'Max Capacity (~2.5 KB / QR)',
    maxBytes: 2500,
    errorCorrectionLevel: 'L',
  },
};

export const HARD_QR_MAX_BYTES = 2850;

const utf8Encoder = new TextEncoder();

export function getUtf8ByteLength(text) {
  return utf8Encoder.encode(String(text || '')).length;
}

/**
 * Builds a lookup map of parent asset _id -> array of paired peripheral assets.
 */
export function buildPairedPeripheralsMap(allAssets = []) {
  const byIdOrNo = new Map();
  const byParent = new Map();

  for (const a of allAssets) {
    if (a?._id) byIdOrNo.set(String(a._id), a);
    if (a?.assetNo) byIdOrNo.set(String(a.assetNo).trim().toUpperCase(), a);
  }

  for (const a of allAssets) {
    if (!a || ['Retired', 'Disposed'].includes(a.status)) continue;
    const pId = a.specifications?.pairedWithAssetId;
    const pNo = a.specifications?.pairedWithAssetNo;
    const parent =
      (pId && byIdOrNo.get(String(pId))) ||
      (pNo && byIdOrNo.get(String(pNo).trim().toUpperCase()));

    if (parent && parent._id !== a._id) {
      const key = String(parent._id);
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key).push(a);
    }
  }

  return byParent;
}

function cleanVal(val) {
  if (val === undefined || val === null) return '';
  const str = String(val).replace(/\s+/g, ' ').trim();
  if (!str || str === '-' || /^n\/?a$/i.test(str)) return '';
  return str;
}

function formatShortDate(val) {
  if (!val) return '';
  const formatted = formatDate(val, { month: 'short' });
  return formatted && formatted !== '-' ? formatted : '';
}

function buildPeripheralSummary(asset, pairedList = []) {
  const parts = [];
  const monitor = cleanVal(asset.monitorDetails);
  const monitorSn = cleanVal(asset.monitorSerialNo);
  if (monitor) {
    parts.push(monitorSn ? `Mon:${monitor} (${monitorSn})` : `Mon:${monitor}`);
  }

  const acc = cleanVal(asset.accessories);
  if (acc) parts.push(acc);

  if (Array.isArray(asset.peripheralsList) && asset.peripheralsList.length > 0) {
    const listText = asset.peripheralsList
      .map((p) => {
        if (typeof p === 'string') return cleanVal(p);
        return cleanVal([p?.type || p?.deviceType || p?.name, p?.model || p?.assetNo].filter(Boolean).join(' '));
      })
      .filter(Boolean)
      .join(', ');
    if (listText) parts.push(listText);
  }

  const pairedParentNo = cleanVal(asset.specifications?.pairedWithAssetNo);
  if (pairedParentNo) {
    parts.push(`PairedTo:#${pairedParentNo}`);
  }

  if (pairedList.length > 0) {
    const pairedItems = pairedList
      .map((p) => `${p.assetNo || p.deviceType || 'Item'}(${p.deviceType || p.model || 'Periph'})`)
      .join(', ');
    parts.push(`Paired[${pairedList.length}]: ${pairedItems}`);
  }

  return parts.join(' | ');
}

/**
 * Formats a single asset into a compact, human-readable plain-text block
 * suitable for offline phone camera QR scanning.
 */
export function formatAssetQrBlock(asset, index, options = {}, pairedPeripheralsMap = null) {
  const {
    includeCore = true,
    includeCustody = true,
    includeSpecs = true,
    includeWarrantyPo = true,
    compact = false,
  } = options;

  const tag = cleanVal(asset.assetNo || asset.assetTag) || 'NO-TAG';
  const sr = cleanVal(asset.sr || asset.serialNo || asset.serialNumber) || 'N/A';
  const type = cleanVal(asset.deviceType || asset.category) || 'Asset';
  const makeModel = cleanVal([asset.make, asset.model].filter(Boolean).join(' ')) || type;
  const status = cleanVal(asset.status) || 'Unknown';
  const condition = cleanVal(asset.workingCondition);

  const lines = [];
  const prefix = typeof index === 'number' ? `${index}. ` : '';

  if (compact) {
    const user = cleanVal(asset.userName);
    const dept = cleanVal(asset.department);
    const plant = cleanVal(asset.plant || asset.location);
    const cust = [user && user !== 'Unassigned' ? user : 'Unassigned', dept, plant].filter(Boolean).join('/');
    let line = `${prefix}#${tag} | ${type}: ${makeModel} | SN:${sr} | ${status}`;
    if (includeCustody && cust) line += ` | ${cust}`;
    if (includeWarrantyPo) {
      const wEnd = formatShortDate(asset.warrantyEndDate);
      if (wEnd) line += ` | Wty:${wEnd}`;
    }
    return line;
  }

  // Line 1: Tag, Type, Make/Model
  if (includeCore) {
    lines.push(`${prefix}#${tag} | ${type} | ${makeModel}`);
    const coreBits = [`SN: ${sr}`, `Status: ${status}`];
    if (condition) coreBits.push(`Cond: ${condition}`);
    lines.push(`  ${coreBits.join(' | ')}`);
  } else {
    lines.push(`${prefix}#${tag} | ${makeModel}`);
  }

  // Line 2: Custody, Department, Plant/Location
  if (includeCustody) {
    const user = cleanVal(asset.userName) || 'Unassigned';
    const empCode = cleanVal(asset.empCode);
    const dept = cleanVal(asset.department);
    const plant = cleanVal(asset.plant || asset.location);
    const floor = cleanVal(asset.floorCabin);

    const userLabel = empCode && user !== 'Unassigned' ? `${user} (${empCode})` : user;
    const locLabel = [plant, floor].filter(Boolean).join(' - ');
    const custodyBits = [`User: ${userLabel}`];
    if (dept) custodyBits.push(`Dept: ${dept}`);
    if (locLabel) custodyBits.push(`Loc: ${locLabel}`);
    lines.push(`  ${custodyBits.join(' | ')}`);
  }

  // Line 3: Specs (CPU/RAM/Storage/OS/Host/IP) & Peripherals
  if (includeSpecs) {
    const cpu = cleanVal(asset.processor || asset.specifications?.processor);
    const ram = cleanVal(asset.ramSize || asset.ram || asset.specifications?.ram);
    const storage = cleanVal(asset.storage || asset.specifications?.storage);
    const os = cleanVal(asset.osVersion || asset.operatingSystem || asset.os);
    const host = cleanVal(asset.hostName);
    const ip = cleanVal(asset.ipAddress);

    const specBits = [
      cpu ? `CPU:${cpu}` : '',
      ram ? `RAM:${ram}` : '',
      storage ? `SSD/HDD:${storage}` : '',
      os ? `OS:${os}` : '',
      host ? `Host:${host}` : '',
      ip ? `IP:${ip}` : '',
    ].filter(Boolean);

    if (specBits.length > 0) {
      lines.push(`  Specs: ${specBits.join(', ')}`);
    }

    const pairedList = pairedPeripheralsMap?.get(String(asset._id)) || [];
    const periph = buildPeripheralSummary(asset, pairedList);
    if (periph) {
      lines.push(`  Peripherals: ${periph}`);
    }
  }

  // Line 4: Warranty & Purchase/PO details
  if (includeWarrantyPo) {
    const wtyBits = [];
    const wEnd = formatShortDate(asset.warrantyEndDate);
    const wDetails = cleanVal(asset.warrantyDetails);
    if (wEnd) {
      const wStatus = getWarrantyStatus(asset.warrantyEndDate);
      wtyBits.push(`Exp:${wEnd} (${wStatus.label})`);
    } else if (wDetails) {
      wtyBits.push(wDetails);
    }

    const po = cleanVal(asset.po);
    const bill = cleanVal(asset.billNo);
    const vendor = cleanVal(asset.vendorName);
    const pDate = formatShortDate(asset.purchaseDate);
    if (po) wtyBits.push(`PO:${po}`);
    if (bill) wtyBits.push(`Bill:${bill}`);
    if (vendor) wtyBits.push(`Vendor:${vendor}`);
    if (pDate) wtyBits.push(`Bought:${pDate}`);

    if (wtyBits.length > 0) {
      lines.push(`  Wty/PO: ${wtyBits.join(' | ')}`);
    }
  }

  return lines.join('\n');
}

/**
 * Summarizes status breakdown for the header of an inventory QR.
 */
export function summarizeAssetCounts(assets = []) {
  const counts = {
    total: assets.length,
    assigned: 0,
    available: 0,
    maintenance: 0,
    other: 0,
  };
  for (const a of assets) {
    const st = (a?.status || '').toLowerCase();
    if (st === 'assigned') counts.assigned++;
    else if (st === 'available' || st === 'in stock') counts.available++;
    else if (st.includes('maintenance') || st.includes('qc') || st === 'damaged') counts.maintenance++;
    else counts.other++;
  }
  return counts;
}

function buildChunkHeader({ totalCount, counts, filterSummary, partIndex, totalParts, startNum, endNum }) {
  const partSuffix = totalParts > 1 ? ` [QR ${partIndex}/${totalParts}]` : '';
  const lines = [
    `VITROMED INVENTORY QR${partSuffix}`,
    `Total Assets: ${totalCount} (Asg:${counts.assigned} Avl:${counts.available} Mnt:${counts.maintenance})`,
  ];
  if (filterSummary) {
    lines.push(`Filter: ${filterSummary}`);
  }
  if (totalCount > 0) {
    lines.push(`Showing: #${startNum}-${endNum} of ${totalCount}`);
  }
  lines.push('---');
  return lines.join('\n');
}

/**
 * Splits a list of assets into one or more plain-text QR chunks,
 * each guaranteed to stay within safe QR byte capacity.
 */
export function buildInventoryQrChunks({
  assets = [],
  allAssets = [],
  filterSummary = 'All Inventory',
  options = {},
  density = 'phone',
}) {
  const preset = QR_DENSITY_PRESETS[density] || QR_DENSITY_PRESETS.phone;
  const maxBytes = preset.maxBytes;
  const pairedMap = buildPairedPeripheralsMap(allAssets.length > 0 ? allAssets : assets);
  const counts = summarizeAssetCounts(assets);

  if (assets.length === 0) {
    const text = buildChunkHeader({
      totalCount: 0,
      counts,
      filterSummary,
      partIndex: 1,
      totalParts: 1,
      startNum: 0,
      endNum: 0,
    }) + '\nNo matching assets.';
    return [
      {
        partIndex: 1,
        totalParts: 1,
        startNum: 0,
        endNum: 0,
        assetCount: 0,
        text,
        byteLength: getUtf8ByteLength(text),
        errorCorrectionLevel: preset.errorCorrectionLevel,
      },
    ];
  }

  const blocks = assets.map((asset, idx) =>
    formatAssetQrBlock(asset, idx + 1, options, pairedMap)
  );

  // Reserve space for the chunk header (~190 bytes worst case)
  const reservedHeaderBytes = getUtf8ByteLength(
    buildChunkHeader({
      totalCount: assets.length,
      counts,
      filterSummary,
      partIndex: 99,
      totalParts: 99,
      startNum: assets.length,
      endNum: assets.length,
    })
  ) + 8;

  const maxBodyBytes = Math.max(400, maxBytes - reservedHeaderBytes);
  const groups = [];
  let currentGroup = [];
  let currentBytes = 0;

  for (let i = 0; i < blocks.length; i++) {
    let block = blocks[i];
    let blockBytes = getUtf8ByteLength(block);

    // Guard against a single unusually verbose asset exceeding hard QR limit
    if (blockBytes > HARD_QR_MAX_BYTES - reservedHeaderBytes) {
      block = formatAssetQrBlock(
        assets[i],
        i + 1,
        { ...options, compact: true },
        pairedMap
      );
      blockBytes = getUtf8ByteLength(block);
    }

    const sepBytes = currentGroup.length > 0 ? 1 : 0; // '\n'
    if (currentGroup.length > 0 && currentBytes + sepBytes + blockBytes > maxBodyBytes) {
      groups.push(currentGroup);
      currentGroup = [{ index: i + 1, block }];
      currentBytes = blockBytes;
    } else {
      currentGroup.push({ index: i + 1, block });
      currentBytes += sepBytes + blockBytes;
    }
  }
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  const totalParts = groups.length;
  return groups.map((group, idx) => {
    const startNum = group[0].index;
    const endNum = group[group.length - 1].index;
    const header = buildChunkHeader({
      totalCount: assets.length,
      counts,
      filterSummary,
      partIndex: idx + 1,
      totalParts,
      startNum,
      endNum,
    });
    const text = `${header}\n${group.map((g) => g.block).join('\n')}`;
    const byteLength = getUtf8ByteLength(text);
    return {
      partIndex: idx + 1,
      totalParts,
      startNum,
      endNum,
      assetCount: group.length,
      text,
      byteLength,
      // Automatically drop to 'L' if a single oversized item pushed slightly past 'M'
      errorCorrectionLevel: byteLength > 2100 ? 'L' : preset.errorCorrectionLevel,
    };
  });
}

/**
 * Formats a single-asset phone-readable offline plain-text QR payload.
 */
export function buildSingleAssetQrText(asset, allAssets = []) {
  if (!asset) return '';
  const pairedMap = buildPairedPeripheralsMap(allAssets.length > 0 ? allAssets : [asset]);
  const pairedList = pairedMap.get(String(asset._id)) || [];
  const block = formatAssetQrBlock(
    asset,
    null,
    {
      includeCore: true,
      includeCustody: true,
      includeSpecs: true,
      includeWarrantyPo: true,
      compact: false,
    },
    pairedMap
  );

  const headerLines = [
    'VITROMED ASSET QR',
    pairedList.length > 0 ? `Linked Peripherals: ${pairedList.length}` : null,
    '---',
  ].filter(Boolean);

  return `${headerLines.join('\n')}\n${block}`;
}
