const ASSET_TYPE_CODE_MAP = {
  laptop: 'LAP',
  desktop: 'DSK',
  'all in one desktop': 'AIO',
  'all in one': 'AIO',
  aio: 'AIO',
  'mini intel': 'MPC',
  'mini pc': 'MPC',
  workstation: 'WKS',
  'thin client': 'THC',
  'eto machine': 'ETO',
  'rack server': 'SRV',
  'tower server': 'SRV',
  'blade server': 'SRV',
  'storage server': 'SRV',
  server: 'SRV',
  'network switch': 'SWT',
  switch: 'SWT',
  'poe switch': 'SWT',
  'router / gateway': 'RTR',
  router: 'RTR',
  firewall: 'FWL',
  'wireless access point': 'WAP',
  'access point': 'WAP',
  'wireless controller': 'WLC',
  'network appliance': 'NET',
  'laser printer': 'PRT',
  'inkjet printer': 'PRT',
  'multifunction printer': 'PRT',
  printer: 'PRT',
  'barcode printer': 'BPR',
  'barcode / label printer': 'BLP',
  scanner: 'SCN',
  'handheld scanner': 'SCN',
  mouse: 'MOU',
  'usb mouse': 'MOU',
  'wireless mouse': 'MOU',
  keyboard: 'KBD',
  'usb keyboard': 'KBD',
  'wireless keyboard': 'KBD',
  headphone: 'HDP',
  headset: 'HDP',
  'usb headphone': 'HDP',
  'headphone / headset': 'HDP',
  earphone: 'HDP',
  monitor: 'MON',
  'cctv monitor': 'MON',
  'tv display': 'DSP',
  'digital display': 'DSP',
  projector: 'PRJ',
  'keypad phone': 'MOB',
  smartphone: 'MOB',
  'mobile phone': 'MOB',
  tablet: 'TAB',
  'ups / inverter': 'UPS',
  'ups / inverter battery': 'UPS',
  'battery bank / rack': 'UPS',
  'battery bank': 'UPS',
  'power backup': 'UPS',
  ups: 'UPS',
  inverter: 'UPS',
  'pdu / power distribution': 'PDU',
  pdu: 'PDU',
  'voltage stabilizer / servo': 'STB',
  'biometric attendance device': 'BIO',
  'ip camera': 'CAM',
  'cctv camera': 'CAM',
  nvr: 'NVR',
  dvr: 'DVR',
};

const DEPARTMENT_CODE_MAP = {
  admin: 'ADM',
  accounts: 'ACC',
  audit: 'AUD',
  avacara: 'AVA',
  'bio tech & marketing': 'BTM',
  'bio tech & marketing delhi': 'BTM',
  conference: 'CNF',
  'eto & dispatch': 'ETO',
  hrd: 'HRD',
  it: 'IT',
  'it server': 'ITS',
  jppl: 'JPP',
  maintenance: 'MNT',
  marketing: 'MKT',
  moulding: 'MLD',
  opex: 'OPX',
  production: 'PRD',
  purchase: 'PUR',
  'quality lab': 'QLB',
  store: 'STR',
  'store (main store)': 'STR',
  'store (component)': 'STR',
  'store (duplex)': 'STR',
  'store (duplex & mfg)': 'STR',
  'store (metal gate)': 'STR',
  'tool room': 'TLR',
  trocar: 'TRC',
  tubing: 'TUB',
  'vitromed baisgodam 1st floor': 'BG1',
  'vitromed baisgodam 2nd floor': 'BG2',
  'vitromed baisgodam 3rd floor': 'BG3',
  general: 'GEN',
  unassigned: 'GEN',
};

function normalizeLabel(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s*\(\s*/g, ' (')
    .replace(/\s+\)/g, ')')
    .replace(/\s+/g, ' ');
}

function buildFallbackCode(label, fallback) {
  const words = String(label || '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 3);
  const initials = words.map((w) => w[0]).join('');
  return (initials.length >= 2 ? initials : words.join('')).slice(0, 4);
}

/**
 * Returns the short uppercase code for an asset's device type (e.g. Laptop -> LAP).
 */
export function getAssetTypeCode(deviceType, category = '') {
  const norm = normalizeLabel(deviceType);
  if (norm && ASSET_TYPE_CODE_MAP[norm]) return ASSET_TYPE_CODE_MAP[norm];

  const catNorm = normalizeLabel(category);
  if (catNorm && ASSET_TYPE_CODE_MAP[catNorm]) return ASSET_TYPE_CODE_MAP[catNorm];

  return buildFallbackCode(deviceType || category, 'AST');
}

/**
 * Returns a collision-free short uppercase code for a department (e.g. Admin -> ADM).
 */
export function getDepartmentCode(department) {
  const norm = normalizeLabel(department);
  if (!norm) return 'GEN';
  if (DEPARTMENT_CODE_MAP[norm]) return DEPARTMENT_CODE_MAP[norm];
  return buildFallbackCode(department, 'GEN');
}

/**
 * Formats an asset tag as AST-<TYPE>-<DEPT>-<NNN>.
 */
export function formatDepartmentAssetTag(deviceType, department, serialNumber, category = '') {
  const typeCode = getAssetTypeCode(deviceType, category);
  const deptCode = getDepartmentCode(department);
  const padded = String(Math.max(1, Number(serialNumber) || 1)).padStart(3, '0');
  return `AST-${typeCode}-${deptCode}-${padded}`;
}

/**
 * Computes the next sequential asset tag for a department without colliding with existing tags.
 */
export function generateNextDepartmentAssetTag({
  deviceType = 'Laptop',
  category = '',
  department = 'General',
  existingAssets = [],
  offset = 0,
  usedTags = null,
}) {
  const deptCode = getDepartmentCode(department);
  const tagPattern = new RegExp(`^AST-[A-Z0-9]+-${deptCode}-(\\d+)$`, 'i');

  let maxSerial = 0;
  let deptCount = 0;
  const taken = usedTags || new Set();

  for (const asset of existingAssets) {
    if (asset?.assetNo && !usedTags) {
      taken.add(String(asset.assetNo).trim().toUpperCase());
    }
    if (getDepartmentCode(asset?.department) === deptCode) {
      deptCount++;
      const match = String(asset?.assetNo || '').trim().match(tagPattern);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxSerial) maxSerial = n;
      }
    }
  }

  let candidateNum = Math.max(maxSerial, deptCount) + 1 + offset;
  let tag = formatDepartmentAssetTag(deviceType, department, candidateNum, category);
  while (taken.has(tag.toUpperCase())) {
    candidateNum++;
    tag = formatDepartmentAssetTag(deviceType, department, candidateNum, category);
  }
  return tag;
}
