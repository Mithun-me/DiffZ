import * as pdfjsLib from 'pdfjs-dist';

// Use matching CDN worker for pdfjs-dist v3.11.174
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

/**
 * Extract text content from a PDF file.
 * Returns the text with page separators.
 */
export async function extractPDFText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Group text items by their Y position to reconstruct lines
    const lineMap = new Map<number, { x: number; str: string }[]>();
    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      // Round Y to group items on the same line (PDF Y coords go bottom-up)
      const y = Math.round(item.transform[5]);
      if (!lineMap.has(y)) lineMap.set(y, []);
      lineMap.get(y)!.push({ x: item.transform[4], str: item.str });
    }

    // Sort lines top-to-bottom (higher Y = higher on page)
    const sortedYs = [...lineMap.keys()].sort((a, b) => b - a);
    const pageLines: string[] = [];

    for (const y of sortedYs) {
      const items = lineMap.get(y)!;
      // Sort items left-to-right within a line
      items.sort((a, b) => a.x - b.x);
      const lineText = items.map((it) => it.str).join(' ').trim();
      if (lineText) pageLines.push(lineText);
    }

    if (pageLines.length > 0) {
      pages.push(`--- Page ${i} ---\n${pageLines.join('\n')}`);
    }
  }

  return pages.join('\n\n');
}

/**
 * Check if a file is a PDF
 */
export function isPDFFile(file: File): boolean {
  return (
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
}
