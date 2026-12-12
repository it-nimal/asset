/**
 * Data and text formatting utilities
 */

export const formatMakeModel = (make, model) => {
  if (make && model) return `${make} ${model}`;
  return make || model || '-';
};

export const formatCurrency = (amount, currencySymbol = '₹') => {
  if (amount === undefined || amount === null || amount === '') return '-';
  const num = Number(amount);
  if (isNaN(num)) return String(amount);
  return `${currencySymbol} ${num.toLocaleString('en-IN')}`;
};

export const truncateText = (str, maxLength = 30) => {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
};

export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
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

export const openAttachmentDocument = (doc) => {
  if (!doc) return;
  const fileUrl = typeof doc === 'string' ? doc : doc.fileUrl;
  const fileName = (typeof doc === 'object' && doc.fileName) ? doc.fileName : 'document';
  if (!fileUrl) return;

  try {
    if (fileUrl.startsWith('data:')) {
      const parts = fileUrl.split(',');
      const mime = parts[0].match(/:(.*?);/)?.[1] || 'application/octet-stream';
      const bstr = atob(parts[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });
      const blobUrl = URL.createObjectURL(blob);
      const win = window.open(blobUrl, '_blank');
      if (!win) {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } else {
      window.open(fileUrl, '_blank');
    }
  } catch (err) {
    console.error('Failed to open document preview:', err);
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};
