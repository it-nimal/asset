import { formatDate } from './date.js';
import { getWarrantyStatus } from './warrantyUtils.js';
import { getEmployeeAssets } from './employeeAssets.js';

/**
 * Maximum safe UTF-8 byte limits for offline QR codes.
 * Version 40 Error Correction L supports up to 2,953 bytes (M: 2,331 bytes),
 * while ~750 bytes keeps QR module density crisp for fast phone camera scanning.
 */
export const QR_DENSITY_PRESETS = {
  phone: {
    id: 'phone',
    label: 'Phone Camera Friendly (~750 B / QR)',
    maxBytes: 750,
    errorCorrectionLevel: 'M',
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced (~1.3 KB / QR)',
    maxBytes: 1350,
    errorCorrectionLevel: 'M',
  },
  dense: {
    id: 'dense',
    label: 'Max Capacity (~2.1 KB / QR)',
    maxBytes: 2100,
    errorCorrectionLevel: 'L',
  },
};

export const HARD_QR_MAX_BYTES = 2850;

const utf8Encoder = new TextEncoder();

export function getUtf8ByteLength(text) {
  return utf8Encoder.encode(String(text || '')).length;
}

function truncateUtf8Bytes(text, maxBytes) {
  const str = String(text || '');
  if (getUtf8ByteLength(str) <= maxBytes) return str;
  const suffix = '...';
  const target = Math.max(0, maxBytes - getUtf8ByteLength(suffix));
  let out = '';
  let used = 0;
  for (const ch of str) {
    const chBytes = getUtf8ByteLength(ch);
    if (used + chBytes > target) break;
    out += ch;
    used += chBytes;
  }
  return out + suffix;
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
    const safeSummary = filterSummary.length > 100 ? `${filterSummary.slice(0, 97)}...` : filterSummary;
    lines.push(`Filter: ${safeSummary}`);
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
    const maxSingleBlockBytes = Math.max(200, HARD_QR_MAX_BYTES - reservedHeaderBytes);
    if (blockBytes > maxSingleBlockBytes) {
      block = formatAssetQrBlock(
        assets[i],
        i + 1,
        { ...options, compact: true },
        pairedMap
      );
      blockBytes = getUtf8ByteLength(block);
      if (blockBytes > maxSingleBlockBytes) {
        block = truncateUtf8Bytes(block, maxSingleBlockBytes);
        blockBytes = getUtf8ByteLength(block);
      }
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
 * Finds all active assets assigned to the same user as the given asset.
 */
export function getUserAssignedAssetsForAsset(asset, allAssets = []) {
  if (!asset) return [];
  const rawUser = cleanVal(asset.userName || asset.currentAssignment?.employeeName);
  const rawCode = cleanVal(asset.empCode || asset.currentAssignment?.empCode);
  const empIdRaw = asset.assignedEmployeeId;
  const empId =
    empIdRaw && typeof empIdRaw === 'object'
      ? String(empIdRaw._id || empIdRaw.id || '')
      : String(empIdRaw || '');

  const isUnassignedUser = !rawUser || /^(unassigned|available|in stock|spare)$/i.test(rawUser);
  if (!empId && !rawCode && isUnassignedUser) {
    return [];
  }

  const list = allAssets.length > 0 ? allAssets : [asset];
  const matched = getEmployeeAssets(
    {
      _id: empId || undefined,
      empCode: rawCode || undefined,
      name: !isUnassignedUser ? rawUser : undefined,
    },
    list
  );

  const seen = new Set(matched.map((a) => String(a._id || a.id || a.assetNo)));
  const currentKey = String(asset._id || asset.id || asset.assetNo);
  const currentStatus = (asset.status || '').trim().toLowerCase();
  if (
    !seen.has(currentKey) &&
    currentStatus !== 'available' &&
    currentStatus !== 'retired' &&
    currentStatus !== 'disposed'
  ) {
    return [asset, ...matched];
  }
  return matched;
}

/**
 * Formats a concise, sticker-optimized single-asset QR payload (~140-260 bytes)
 * so physical barcode/QR stickers remain low-density and fast-scanning on any phone camera,
 * while listing all assets assigned to that user when applicable.
 */
export function buildCompactAssetQrText(asset, allAssets = []) {
  if (!asset) return '';
  const tag = cleanVal(asset.assetNo || asset.assetTag) || 'NO-TAG';
  const sr = cleanVal(asset.sr || asset.serialNo || asset.serialNumber) || 'N/A';
  const type = cleanVal(asset.deviceType || asset.category) || 'Asset';
  const makeModel = cleanVal([asset.make, asset.model].filter(Boolean).join(' ')) || type;
  const status = cleanVal(asset.status) || 'Unknown';
  const user = cleanVal(asset.userName || asset.currentAssignment?.employeeName) || 'Unassigned';
  const empCode = cleanVal(asset.empCode);
  const dept = cleanVal(asset.department || asset.dept || asset.currentAssignment?.department);
  const plant = cleanVal(asset.plant || asset.location);
  const wEnd = formatShortDate(asset.warrantyEndDate);

  const lines = [
    `VITROMED ASSET #${tag}`,
    `${type}: ${makeModel}`,
    `SN: ${sr} | ${status}`,
    `User: ${empCode && user !== 'Unassigned' ? `${user} (${empCode})` : user}`,
  ];
  const locBits = [dept, plant].filter(Boolean).join(' / ');
  if (locBits) lines.push(`Dept/Loc: ${locBits}`);
  if (wEnd) lines.push(`Wty Exp: ${wEnd}`);

  const userAssets = getUserAssignedAssetsForAsset(asset, allAssets);
  if (userAssets.length > 0) {
    const summaryItems = userAssets.map((a) => {
      const aTag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
      const aType = cleanVal(a.deviceType || a.category) || 'Asset';
      return `#${aTag} (${aType})`;
    });
    lines.push(`User Assets (${userAssets.length}): ${summaryItems.join(', ')}`);
  }

  return truncateUtf8Bytes(lines.join('\n'), 550);
}

/**
 * Formats a single-asset phone-readable offline plain-text QR payload,
 * including all assets currently assigned to that user.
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

  const userAssets = getUserAssignedAssetsForAsset(asset, allAssets);
  const currentKey = String(asset._id || asset.id || asset.assetNo);
  const userName = cleanVal(asset.userName || asset.currentAssignment?.employeeName);

  const headerLines = [
    'VITROMED ASSET QR',
    pairedList.length > 0 ? `Linked Peripherals: ${pairedList.length}` : null,
    userAssets.length > 0 ? `User Assigned Assets: ${userAssets.length}` : null,
    '---',
  ].filter(Boolean);

  const sections = [`${headerLines.join('\n')}\n${block}`];

  if (userAssets.length > 0) {
    const userTitle = userName && !/^unassigned$/i.test(userName)
      ? `ALL ASSETS ASSIGNED TO ${userName.toUpperCase()} (${userAssets.length}):`
      : `ALL ASSETS ASSIGNED TO USER (${userAssets.length}):`;
    const itemLines = userAssets.map((a, idx) => {
      const aTag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
      const aType = cleanVal(a.deviceType || a.category) || 'Asset';
      const aMakeModel = cleanVal([a.make, a.model].filter(Boolean).join(' ')) || aType;
      const aSn = cleanVal(a.sr || a.serialNo || a.serialNumber) || 'N/A';
      const isCurrent = String(a._id || a.id || a.assetNo) === currentKey;
      return `${idx + 1}. #${aTag} | ${aType}: ${aMakeModel} | SN:${aSn}${isCurrent ? ' [This]' : ''}`;
    });
    sections.push(`---\n${userTitle}\n${itemLines.join('\n')}`);
  }

  return truncateUtf8Bytes(sections.join('\n'), 2200);
}

/**
 * Packs as many assets as physically fit into ONE single offline plain-text QR
 * (ISO Version 40 max capacity: ~2,850 UTF-8 bytes at ECL L / ~2,100 bytes at ECL M),
 * progressively compacting detail level until all assets fit in 1 QR.
 */
export function buildSingleInventoryQr({
  assets = [],
  allAssets = [],
  filterSummary = 'All Inventory',
  options = {},
}) {
  const counts = summarizeAssetCounts(assets);
  const pairedMap = buildPairedPeripheralsMap(allAssets.length > 0 ? allAssets : assets);
  const safeSummary = filterSummary
    ? filterSummary.length > 90
      ? `${filterSummary.slice(0, 87)}...`
      : filterSummary
    : 'All Inventory';

  if (assets.length === 0) {
    const text = [
      'VITROMED INVENTORY QR',
      'Total Assets: 0',
      safeSummary ? `Filter: ${safeSummary}` : null,
      '---',
      'No matching assets.',
    ]
      .filter(Boolean)
      .join('\n');
    return {
      text,
      byteLength: getUtf8ByteLength(text),
      errorCorrectionLevel: 'M',
      packedCount: 0,
      totalCount: 0,
      levelLabel: 'Empty',
      truncated: false,
      assetCount: 0,
      partIndex: 1,
      totalParts: 1,
      startNum: 0,
      endNum: 0,
    };
  }

  const formatUltraCompact = (a, idx) => {
    const tag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
    const type = cleanVal(a.deviceType || a.category) || 'Asset';
    const sn = cleanVal(a.sr || a.serialNo || a.serialNumber);
    const user = cleanVal(a.userName);
    const userBit = user && !/^unassigned$/i.test(user) ? user : '';
    return `${idx}. #${tag}|${type}${sn ? `|${sn}` : ''}${userBit ? `|${userBit}` : ''}`;
  };

  const formatTagAndUser = (a) => {
    const tag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
    const type = cleanVal(a.deviceType || a.category) || '';
    const user = cleanVal(a.userName);
    const userBit = user && !/^unassigned$/i.test(user) ? `:${user}` : '';
    return `#${tag}${type ? `(${type}${userBit})` : ''}`;
  };

  const formatTagOnly = (a) => `#${cleanVal(a.assetNo || a.assetTag) || 'NO-TAG'}`;

  const levels = [
    {
      label: 'Full Details',
      joiner: '\n',
      format: (a, idx) => formatAssetQrBlock(a, idx + 1, { ...options, compact: false }, pairedMap),
    },
    {
      label: 'Compact',
      joiner: '\n',
      format: (a, idx) => formatAssetQrBlock(a, idx + 1, { ...options, compact: true }, pairedMap),
    },
    {
      label: 'Ultra-Compact',
      joiner: '\n',
      format: (a, idx) => formatUltraCompact(a, idx + 1),
    },
    {
      label: 'Tags + User',
      joiner: ', ',
      format: (a) => formatTagAndUser(a),
    },
    {
      label: 'Asset Tags Only',
      joiner: ', ',
      format: (a) => formatTagOnly(a),
    },
  ];

  const makeHeader = (packedCount, levelLabel, truncated) => {
    const lines = [
      'VITROMED INVENTORY QR',
      `Total Assets: ${assets.length} (Asg:${counts.assigned} Avl:${counts.available} Mnt:${counts.maintenance})`,
      safeSummary ? `Filter: ${safeSummary}` : null,
      truncated
        ? `Packed ${packedCount} of ${assets.length} (${levelLabel}, 2.9KB QR limit)`
        : `All ${assets.length} Assets (${levelLabel})`,
      '---',
    ].filter(Boolean);
    return lines.join('\n');
  };

  // Try each compaction level to see if ALL assets fit within 2850 bytes
  for (const level of levels) {
    const header = makeHeader(assets.length, level.label, false);
    const body = assets.map((a, idx) => level.format(a, idx)).join(level.joiner);
    const fullText = `${header}\n${body}`;
    const byteLength = getUtf8ByteLength(fullText);
    if (byteLength <= HARD_QR_MAX_BYTES) {
      return {
        text: fullText,
        byteLength,
        errorCorrectionLevel: byteLength > 2100 ? 'L' : 'M',
        packedCount: assets.length,
        totalCount: assets.length,
        levelLabel: level.label,
        truncated: false,
        assetCount: assets.length,
        partIndex: 1,
        totalParts: 1,
        startNum: 1,
        endNum: assets.length,
      };
    }
  }

  // Even Asset Tags Only exceeds 2,850 bytes: pack maximum possible assets into 1 QR
  const fallbackLevel = levels[levels.length - 1];
  const estHeader = makeHeader(assets.length, fallbackLevel.label, true);
  const maxBodyBytes = HARD_QR_MAX_BYTES - getUtf8ByteLength(estHeader) - 16;
  const packedItems = [];
  let usedBytes = 0;

  for (let i = 0; i < assets.length; i++) {
    const piece = fallbackLevel.format(assets[i], i);
    const pieceBytes = getUtf8ByteLength(piece) + (packedItems.length > 0 ? fallbackLevel.joiner.length : 0);
    if (usedBytes + pieceBytes > maxBodyBytes) break;
    packedItems.push(piece);
    usedBytes += pieceBytes;
  }

  const finalHeader = makeHeader(packedItems.length, fallbackLevel.label, true);
  const finalText = `${finalHeader}\n${packedItems.join(fallbackLevel.joiner)}`;
  const finalBytes = getUtf8ByteLength(finalText);

  return {
    text: finalText,
    byteLength: finalBytes,
    errorCorrectionLevel: finalBytes > 2100 ? 'L' : 'M',
    packedCount: packedItems.length,
    totalCount: assets.length,
    levelLabel: fallbackLevel.label,
    truncated: packedItems.length < assets.length,
    assetCount: packedItems.length,
    partIndex: 1,
    totalParts: 1,
    startNum: packedItems.length > 0 ? 1 : 0,
    endNum: packedItems.length,
  };
}

/**
 * Formats an offline plain-text QR listing ONLY the assets assigned to a specific user,
 * progressively compacting detail level so all of the user's assets fit in 1 QR.
 */
export function buildUserAssetsOnlyQrText({ userName = '', empCode = '', assets = [] }) {
  const cleanUser = cleanVal(userName) || 'Employee';
  const cleanCode = cleanVal(empCode);
  const userLabel = cleanCode ? `${cleanUser} (${cleanCode})` : cleanUser;

  if (!assets || assets.length === 0) {
    const text = [
      'VITROMED USER ASSETS',
      `User: ${userLabel}`,
      'Assigned Assets: 0',
      '---',
      'No assets currently assigned.',
    ].join('\n');
    return {
      text,
      byteLength: getUtf8ByteLength(text),
      errorCorrectionLevel: 'M',
      packedCount: 0,
      totalCount: 0,
      levelLabel: 'Empty',
      truncated: false,
      assetCount: 0,
      partIndex: 1,
      totalParts: 1,
      startNum: 0,
      endNum: 0,
    };
  }

  const levels = [
    {
      label: 'Full User Asset List',
      joiner: '\n',
      format: (a, idx) => {
        const tag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
        const type = cleanVal(a.deviceType || a.category) || 'Asset';
        const makeModel = cleanVal([a.make, a.model].filter(Boolean).join(' ')) || type;
        const sr = cleanVal(a.sr || a.serialNo || a.serialNumber) || 'N/A';
        const plant = cleanVal(a.plant || a.location);
        return `${idx + 1}. #${tag} | ${type} | ${makeModel} | SN:${sr}${plant ? ` | ${plant}` : ''}`;
      },
    },
    {
      label: 'Compact User List',
      joiner: '\n',
      format: (a, idx) => {
        // const tag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
        const type = cleanVal(a.deviceType || a.category) || 'Asset';
        const makeModel = cleanVal([a.make, a.model].filter(Boolean).join(' '));
        const sr = cleanVal(a.sr || a.serialNo || a.serialNumber);
        return `${idx + 1}. #${tag} | ${type}${makeModel && makeModel !== type ? ` (${makeModel})` : ''}${sr ? ` | SN:${sr}` : ''}`;
      },
    },
    {
      label: 'Tags + Type',
      joiner: ', ',
      format: (a) => {
        const tag = cleanVal(a.assetNo || a.assetTag) || 'NO-TAG';
        const type = cleanVal(a.deviceType || a.category) || '';
        return `#${tag}${type ? ` (${type})` : ''}`;
      },
    },
  ];

  const makeHeader = (packedCount, truncated) => {
    const lines = [
      'VITROMED IT ASSETS',
      `User: ${userLabel}`,
      truncated
        ? `Assigned Assets: ${packedCount} of ${assets.length}`
        : `Assigned Assets: ${assets.length}`,
      '---',
    ];
    return lines.join('\n');
  };

  for (const level of levels) {
    const header = makeHeader(assets.length, false);
    const body = assets.map((a, idx) => level.format(a, idx)).join(level.joiner);
    const text = `${header}\n${body}`;
    const byteLength = getUtf8ByteLength(text);
    if (byteLength <= HARD_QR_MAX_BYTES) {
      return {
        text,
        byteLength,
        errorCorrectionLevel: byteLength > 2100 ? 'L' : 'M',
        packedCount: assets.length,
        totalCount: assets.length,
        levelLabel: level.label,
        truncated: false,
        assetCount: assets.length,
        partIndex: 1,
        totalParts: 1,
        startNum: 1,
        endNum: assets.length,
      };
    }
  }

  const fallback = levels[levels.length - 1];
  const estHeader = makeHeader(assets.length, true);
  const maxBodyBytes = HARD_QR_MAX_BYTES - getUtf8ByteLength(estHeader) - 16;
  const packed = [];
  let used = 0;
  for (let i = 0; i < assets.length; i++) {
    const piece = fallback.format(assets[i], i);
    const pieceBytes = getUtf8ByteLength(piece) + (packed.length > 0 ? fallback.joiner.length : 0);
    if (used + pieceBytes > maxBodyBytes) break;
    packed.push(piece);
    used += pieceBytes;
  }
  const text = `${makeHeader(packed.length, true)}\n${packed.join(fallback.joiner)}`;
  const byteLength = getUtf8ByteLength(text);
  return {
    text,
    byteLength,
    errorCorrectionLevel: byteLength > 2100 ? 'L' : 'M',
    packedCount: packed.length,
    totalCount: assets.length,
    levelLabel: fallback.label,
    truncated: packed.length < assets.length,
    assetCount: packed.length,
    partIndex: 1,
    totalParts: 1,
    startNum: packed.length > 0 ? 1 : 0,
    endNum: packed.length,
  };
}
