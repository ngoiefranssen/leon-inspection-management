import { PDFDocument } from 'pdf-lib';

function copyBytes(bytes: Uint8Array) {
  return new Uint8Array(bytes);
}

function pdfBlob(bytes: Uint8Array) {
  return new Blob([copyBytes(bytes)], { type: 'application/pdf' });
}

export function downloadPdf(name: string, bytes: Uint8Array) {
  const blob = pdfBlob(bytes);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name.toLowerCase().endsWith('.pdf') ? name : `${name}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function viewPdf(bytes: Uint8Array) {
  const url = URL.createObjectURL(pdfBlob(bytes));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Builds a new PDF. The source files stay unchanged. */
export async function mergePdfFiles(files: Uint8Array[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (const bytes of files) {
    const source = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  return merged.save();
}
