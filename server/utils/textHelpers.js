/**
 * Shared string sanitization and regex escaping helpers for backend controllers.
 */

export const escapeRegex = (str) =>
  String(str ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const isNAOrDummy = (val) => {
  if (!val || typeof val !== 'string') return true;
  const s = val.trim().toLowerCase();
  if (!s) return true;
  if (['-', '--', '---', 'nil', 'null', 'none', 'unknown', 'not applicable', 'not available', 'assembled'].includes(s)) {
    return true;
  }
  const clean = s.replace(/[^a-z0-9]/g, '');
  return ['na', 'none', 'nil', 'null', 'notapplicable', 'notavailable', 'unknown', 'assembled'].includes(clean);
};

const DEPARTMENT_MERGE_ALIASES = {
  'bio tech & marketing': 'Bio Tech & Marketing',
  'bio tech & marketing delhi': 'Bio Tech & Marketing',
  store: 'Store',
  'store (main store)': 'Store',
  'store (component)': 'Store',
  'store (duplex)': 'Store',
  'store (duplex & mfg)': 'Store',
  'store (metal gate)': 'Store',
};

export const normalizeDepartmentName = (val) => {
  if (val === undefined || val === null) return '';
  const cleaned = String(val)
    .trim()
    .replace(/\s*\(\s*/g, ' (')
    .replace(/\s+\)/g, ')')
    .replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return DEPARTMENT_MERGE_ALIASES[cleaned.toLowerCase()] || cleaned;
};
