// Reads study material on the device itself (browser or Android app), so
// uploads work offline and never send whole documents to the server.

const TEXT_EXT = /\.(txt|md|json|csv|tsv|yaml|yml)$/i;
const MAX_PDF_PAGES = 60;

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&');
}

async function extractPdf(data: ArrayBuffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const task = pdfjs.getDocument({ data: new Uint8Array(data) });
  const doc = await task.promise;
  const pages: string[] = [];
  const count = Math.min(doc.numPages, MAX_PDF_PAGES);
  for (let i = 1; i <= count; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let text = '';
    for (const item of content.items) {
      if ('str' in item) text += item.str + (item.hasEOL ? '\n' : ' ');
    }
    pages.push(text.replace(/[ \t]+/g, ' ').trim());
  }
  await task.destroy();
  const joined = pages.filter(Boolean).join('\n\n');
  return doc.numPages > MAX_PDF_PAGES
    ? `${joined}\n\n[Only the first ${MAX_PDF_PAGES} of ${doc.numPages} pages were read.]`
    : joined;
}

async function extractDocx(data: ArrayBuffer): Promise<string> {
  const { unzipSync, strFromU8 } = await import('fflate');
  const files = unzipSync(new Uint8Array(data), { filter: (f) => f.name === 'word/document.xml' });
  const xml = files['word/document.xml'];
  if (!xml) throw new Error('This Word file has no readable document text.');
  return strFromU8(xml)
    .split(/<\/w:p>/)
    .map((para) => [...para.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join(''))
    .map((t) => decodeXmlEntities(t).trim())
    .filter(Boolean)
    .join('\n');
}

export async function extractTextFromFile(file: File): Promise<string> {
  if (file.type.startsWith('text/') || TEXT_EXT.test(file.name)) {
    return await file.text();
  }
  const data = await file.arrayBuffer();
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    const text = await extractPdf(data);
    if (!text.trim()) throw new Error('No text found in this PDF — it may be scanned images. Try uploading a page as an image instead.');
    return text;
  }
  if (/\.docx$/i.test(file.name)) {
    return await extractDocx(data);
  }
  throw new Error('Unsupported file type. Use PDF, Word (.docx), TXT, Markdown, or an image.');
}
