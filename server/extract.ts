// eslint-disable-next-line @typescript-eslint/no-explicit-any
import * as pdfModule from 'pdf-parse';

export async function extractTextFromBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType?: string
): Promise<string> {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  // Plain text / Markdown / JSON / CSV
  if (['txt', 'md', 'json', 'csv', 'tsv', 'yaml', 'yml'].includes(ext) || mimeType?.startsWith('text/')) {
    return buffer.toString('utf-8');
  }

  // PDF extraction
  if (ext === 'pdf' || mimeType === 'application/pdf') {
    try {
      // Check if PDFParse constructor is available
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const anyPdf = pdfModule as any;
      if (typeof anyPdf.PDFParse === 'function') {
        const parser = new anyPdf.PDFParse({ data: buffer });
        const textResult = await parser.getText();
        if (typeof textResult === 'string') return textResult;
        if (textResult && typeof textResult === 'object' && 'text' in textResult) {
          return textResult.text;
        }
      } else if (typeof anyPdf === 'function') {
        const res = await anyPdf(buffer);
        if (res && res.text) return res.text;
      }
    } catch (err: unknown) {
      console.warn('PDF parsing error, attempting raw text fallback:', err);
    }

    // Fallback: extract ASCII/UTF-8 readable chunks from buffer
    const raw = buffer.toString('latin1');
    const matches = raw.match(/[A-Za-z0-9\s.,!?:;'"()-]{5,}/g);
    if (matches && matches.length > 0) {
      return matches.join(' ');
    }
    return '';
  }

  // DOCX simple extraction (DOCX is a zip file containing word/document.xml)
  if (ext === 'docx') {
    try {
      const raw = buffer.toString('latin1');
      const textMatches: string[] = [];
      const regex = /<w:t[^>]*>(.*?)<\/w:t>/g;
      let match;
      while ((match = regex.exec(raw)) !== null) {
        textMatches.push(match[1]);
      }
      if (textMatches.length > 0) {
        return textMatches.join(' ');
      }
    } catch {
      // ignore
    }
  }

  // Fallback string conversion
  return buffer.toString('utf-8');
}
