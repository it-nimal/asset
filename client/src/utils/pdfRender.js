import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.js?url';

if (typeof window !== 'undefined' && pdfjsLib) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
  } catch (e) {
    console.warn('PDF.js worker initialization warning:', e);
  }
}

/**
 * Converts a base64 Data URL to a Blob
 */
export function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(';base64,');
  const contentType = parts[0].split(':')[1] || 'application/octet-stream';
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);
  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }
  return new Blob([uInt8Array], { type: contentType });
}

/**
 * Renders the first page of a PDF Data URL to a high-res PNG image Data URL
 * for crisp embedded display and printing.
 */
export async function renderPdfToImageDataUrl(pdfDataUrl, scale = 2) {
  if (!pdfDataUrl || !pdfDataUrl.startsWith('data:application/pdf')) {
    return null;
  }
  try {
    const base64Data = pdfDataUrl.split(',')[1];
    if (!base64Data) return null;
    const binaryStr = window.atob(base64Data);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const loadingTask = pdfjsLib.getDocument({ data: bytes });
    const pdfDoc = await loadingTask.promise;
    if (pdfDoc.numPages < 1) return null;

    const page = await pdfDoc.getPage(1);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');

    await page.render({
      canvasContext: ctx,
      viewport: viewport,
    }).promise;

    return canvas.toDataURL('image/png');
  } catch (err) {
    console.error('Failed to render PDF to canvas image:', err);
    return null;
  }
}

/**
 * Opens a clean printable window or triggers direct browser print for an attached bill/invoice
 * (works for both images and PDFs)
 */
export function printBillDirectly(invoiceUrl, asset = {}) {
  if (!invoiceUrl) return;

  const title = `Bill - ${asset.make || ''} ${asset.model || ''} (${asset.assetNo || asset.sr || 'Asset'})`;

  // 1. If it's a PDF:
  if (invoiceUrl.startsWith('data:application/pdf') || invoiceUrl.endsWith('.pdf')) {
    try {
      const blob = dataUrlToBlob(invoiceUrl);
      const blobUrl = URL.createObjectURL(blob);
      const printWin = window.open(blobUrl, '_blank');
      if (printWin) {
        printWin.focus();
      } else {
        // Fallback if popup blocked: create hidden iframe and trigger print
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.src = blobUrl;
        document.body.appendChild(iframe);
        iframe.onload = () => {
          setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          }, 600);
        };
      }
    } catch (e) {
      console.error('Error opening PDF print window:', e);
      window.open(invoiceUrl, '_blank');
    }
    return;
  }

  // 2. If it's an image:
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    window.open(invoiceUrl, '_blank');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - Vitromed IT Official Bill</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
          * {
            box-sizing: border-box;
            color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #0f172a;
          }
          .bill-print-card {
            width: 100%;
            display: flex;
            flex-direction: column;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 10px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #0284c7;
            padding-bottom: 8px;
            margin-bottom: 8px;
          }
          .brand {
            font-size: 15pt;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: 0.04em;
          }
          .subtitle {
            font-size: 7.5pt;
            color: #0284c7;
            font-weight: 700;
            text-transform: uppercase;
          }
          .meta {
            font-size: 7.5pt;
            color: #475569;
            text-align: right;
            line-height: 1.35;
          }
          .ribbon {
            display: flex;
            justify-content: space-between;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
            padding: 4px 10px;
            font-size: 7.5pt;
            margin-bottom: 8px;
          }
          .image-wrap {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 4px;
            min-height: 220mm;
          }
          img {
            max-width: 100%;
            max-height: 235mm;
            width: auto;
            height: auto;
            object-fit: contain;
            display: block;
          }
          .footer {
            font-size: 7pt;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 6px;
            margin-top: 8px;
            display: flex;
            justify-content: space-between;
          }
          @media print {
            .no-print { display: none !important; }
            body { background: transparent; }
          }
        </style>
      </head>
      <body>
        <div class="bill-print-card">
          <div class="header">
            <div>
              <div class="brand">VITROMED HEALTHCARE</div>
              <div class="subtitle">Official IT Hardware Invoice Scan • Annexure Copy</div>
            </div>
            <div class="meta">
              <div><strong>Asset:</strong> ${asset.make || ''} ${asset.model || ''}</div>
              <div><strong>Tag / S/N:</strong> #${asset.assetNo || 'N/A'} • ${asset.sr || 'N/A'}</div>
              <div><strong>Bill Ref:</strong> ${asset.billCopyDate || asset.billNo || 'Purchase Invoice'}</div>
            </div>
          </div>
          <div class="ribbon">
            <span>Custodian: <strong>${asset.userName || 'Unassigned'}</strong> (${asset.department || 'IT'})</span>
            <span>Plant: <strong>${asset.plant || 'Vitromed'}</strong></span>
            <span>Vendor: <strong>${asset.vendorName || asset.vendor || 'Authorized Supplier'}</strong></span>
          </div>
          <div class="image-wrap">
            <img src="${invoiceUrl}" alt="Purchase Bill Scan" onload="window.print();" />
          </div>
          <div class="footer">
            <span>Official Property of Vitromed Healthcare • IT Asset Inventory Billing Record</span>
            <span>Annexure Page 1 of 1</span>
          </div>
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
}
