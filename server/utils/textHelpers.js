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
