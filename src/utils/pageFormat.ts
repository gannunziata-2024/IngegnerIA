const PDF_TO_GUIDA_OFFSET = 2;

export function toGuidaPage(pdfPage: number): number | null {
  return pdfPage >= 3 ? pdfPage - PDF_TO_GUIDA_OFFSET : null;
}

function groupConsecutivePages(pages: number[]): string {
  if (pages.length === 0) return '';
  const sorted = Array.from(new Set(pages)).sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let end = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      parts.push(start === end ? String(start) : `${start}–${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  parts.push(start === end ? String(start) : `${start}–${end}`);
  return parts.join(', ');
}

export function formatPdfPage(pdfPage: number): string {
  const guidaPage = toGuidaPage(pdfPage);
  if (guidaPage === null) {
    return `PDF pag. ${pdfPage}`;
  }
  return `Guida pag. ${guidaPage} (PDF pag. ${pdfPage})`;
}

export function formatPdfRange(startPdf: number, endPdf: number): string {
  if (startPdf === endPdf) {
    return formatPdfPage(startPdf);
  }
  const pdfPart = `PDF pag. ${startPdf}–${endPdf}`;
  if (endPdf < 3) {
    return pdfPart;
  }
  const startGuida = startPdf >= 3 ? startPdf - PDF_TO_GUIDA_OFFSET : 1;
  const endGuida = endPdf - PDF_TO_GUIDA_OFFSET;
  const guidaPart =
    startGuida === endGuida
      ? `Guida pag. ${startGuida}`
      : `Guida pag. ${startGuida}–${endGuida}`;
  return `${guidaPart} (${pdfPart})`;
}

export function formatPdfPageList(pdfPages?: number[]): string {
  if (!pdfPages || pdfPages.length === 0) return '';
  const sorted = Array.from(new Set(pdfPages)).sort((a, b) => a - b);
  const pdfStr = groupConsecutivePages(sorted);
  const guidaNums = sorted
    .map((p) => toGuidaPage(p))
    .filter((p): p is number => p !== null);

  if (guidaNums.length === 0) {
    return `PDF pag. ${pdfStr}`;
  }
  const guidaStr = groupConsecutivePages(guidaNums);
  return `Guida pag. ${guidaStr} (PDF pag. ${pdfStr})`;
}
