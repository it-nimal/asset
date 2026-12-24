export function compareSortValues(aVal, bVal, sortOrder = 'asc') {
  const aEmpty = aVal === null || aVal === undefined || aVal === '';
  const bEmpty = bVal === null || bVal === undefined || bVal === '';
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;

  if (typeof aVal === 'number' && typeof bVal === 'number') {
    return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
  }

  const cmp = String(aVal)
    .trim()
    .localeCompare(String(bVal).trim(), undefined, { numeric: true, sensitivity: 'base' });
  return sortOrder === 'asc' ? cmp : -cmp;
}

export function getMakeModelLabel(item, makeKey = 'make', modelKey = 'model') {
  return `${item?.[makeKey] || ''} ${item?.[modelKey] || ''}`.trim();
}
