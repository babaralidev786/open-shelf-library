import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import {
  extractTextFromGutenbergHtml,
  sanitizeFilename,
  stripGutenbergBoilerplate,
} from './src/utils/pdfText.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_PDF_CHARS = 180_000;

async function fetchWithTimeout(
  url: string,
  timeoutMs: number
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'OpenShelfLibrary/1.0 (+https://www.gutenberg.org)',
      },
    });
    return res.ok ? res : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGutenbergBookText(
  gutenbergId: string
): Promise<{ text: string; truncated: boolean } | null> {
  const textUrls = [
    `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`,
    `https://www.gutenberg.org/ebooks/${gutenbergId}.txt.utf-8`,
  ];

  for (const url of textUrls) {
    const res = await fetchWithTimeout(url, 9000);
    if (res) {
      const raw = await res.text();
      const cleaned = stripGutenbergBoilerplate(raw);
      if (cleaned.length > 100) {
        const truncated = cleaned.length > MAX_PDF_CHARS;
        return {
          text: truncated ? cleaned.slice(0, MAX_PDF_CHARS) : cleaned,
          truncated,
        };
      }
    }
  }

  const htmlRes = await fetchWithTimeout(
    `https://www.gutenberg.org/ebooks/${gutenbergId}.html.images`,
    9000
  );
  if (htmlRes) {
    const html = await htmlRes.text();
    const cleaned = extractTextFromGutenbergHtml(html);
    if (cleaned.length > 100) {
      const truncated = cleaned.length > MAX_PDF_CHARS;
      return {
        text: truncated ? cleaned.slice(0, MAX_PDF_CHARS) : cleaned,
        truncated,
      };
    }
  }

  return null;
}

async function fetchGutenbergCover(
  gutenbergId: string
): Promise<Buffer | null> {
  const coverRes = await fetchWithTimeout(
    `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.cover.medium.jpg`,
    4500
  );
  if (!coverRes) return null;
  const contentType = coverRes.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) return null;
  const arrayBuffer = await coverRes.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

function toSafePdfText(input: string): string {
  // PDFKit built-in Helvetica / Times-Roman fonts use WinAnsi encoding.
  // Replace unsupported Unicode characters gracefully to avoid glyph boxes.
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' -- ')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, ' ');
}

async function startServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/books/:gutenberg/pdf', async (req, res) => {
    const gutenbergId = String(req.params.gutenberg || '').trim();
    if (!/^\d+$/.test(gutenbergId)) {
      res.status(400).json({ error: 'Invalid Project Gutenberg book ID.' });
      return;
    }

    const title = String(req.query.title || `Book #${gutenbergId}`).slice(0, 180);
    const author = String(req.query.author || 'Classic Author').slice(0, 140);
    const year = String(req.query.year || 'Public Domain').slice(0, 40);
    const language = String(req.query.language || 'English').slice(0, 40);
    const subject = String(req.query.subject || 'Library Edition').slice(0, 60);
    const description = String(req.query.description || '').slice(0, 600);
    const shouldDownload = req.query.download === '1';

    const filename = sanitizeFilename(title);

    const [bookData, coverBuffer] = await Promise.all([
      fetchGutenbergBookText(gutenbergId),
      fetchGutenbergCover(gutenbergId),
    ]);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${shouldDownload ? 'attachment' : 'inline'}; filename="${filename}"`
    );
    res.setHeader('Cache-Control', 'public, max-age=3600');

    const doc = new PDFDocument({
      size: 'LETTER',
      margins: { top: 64, bottom: 64, left: 64, right: 64 },
      info: {
        Title: toSafePdfText(title),
        Author: toSafePdfText(author),
        Subject: toSafePdfText(`${subject} - Open Shelf Public Domain Edition`),
        Creator: 'Open Shelf Digital Library',
      },
    });

    doc.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.end();
      }
    });

    doc.pipe(res);

    // Page 1: Archival Title Page
    doc
      .font('Helvetica-Bold')
      .fontSize(9)
      .fillColor('#355342')
      .text('OPEN SHELF DIGITAL LIBRARY  |  PUBLIC DOMAIN PDF EDITION', {
        align: 'center',
        characterSpacing: 1.2,
      });

    doc.moveDown(1.4);

    if (coverBuffer) {
      try {
        const pageWidth = doc.page.width;
        const imgWidth = 175;
        const imgX = (pageWidth - imgWidth) / 2;
        doc.image(coverBuffer, imgX, doc.y, {
          fit: [imgWidth, 250],
          align: 'center',
        });
        doc.y += 268;
      } catch {
        // Ignore non-JPEG/PNG cover edge cases cleanly
      }
    }

    doc
      .font('Times-Bold')
      .fontSize(26)
      .fillColor('#232820')
      .text(toSafePdfText(title), { align: 'center' });

    doc.moveDown(0.5);

    doc
      .font('Times-Italic')
      .fontSize(15)
      .fillColor('#4f534a')
      .text(`by ${toSafePdfText(author)}`, { align: 'center' });

    doc.moveDown(0.9);

    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#65685e')
      .text(
        toSafePdfText(
          `${subject.toUpperCase()}  •  PUBLISHED ${year}  •  ${language.toUpperCase()}`
        ),
        { align: 'center' }
      );

    if (description) {
      doc.moveDown(1.6);
      doc
        .font('Times-Roman')
        .fontSize(11.5)
        .fillColor('#3b3f37')
        .text(toSafePdfText(description), {
          align: 'center',
          lineGap: 4,
        });
    }

    doc.moveDown(2.2);
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#77796f')
      .text(
        `Source Edition: Project Gutenberg eBook #${gutenbergId}\nhttps://www.gutenberg.org/ebooks/${gutenbergId}`,
        { align: 'center', lineGap: 3 }
      );

    // Book Text Pages
    if (bookData && bookData.text) {
      doc.addPage();
      doc
        .font('Times-Roman')
        .fontSize(11.2)
        .fillColor('#232820')
        .text(toSafePdfText(bookData.text), {
          align: 'left',
          lineGap: 3.5,
        });

      if (bookData.truncated) {
        doc.moveDown(2);
        doc
          .font('Helvetica-Oblique')
          .fontSize(9.5)
          .fillColor('#55594f')
          .text(
            `Note: This PDF excerpt contains the opening ${Math.round(
              MAX_PDF_CHARS / 1000
            )}k characters for fast download. Read the complete edition online or download the EPUB at https://www.gutenberg.org/ebooks/${gutenbergId}`,
            { align: 'left', lineGap: 3 }
          );
      }
    } else {
      doc.moveDown(2);
      doc
        .font('Helvetica-Oblique')
        .fontSize(10)
        .fillColor('#55594f')
        .text(
          `Full plain-text could not be retrieved automatically for eBook #${gutenbergId}. Please use the "Read online" or "Download EPUB" links on Open Shelf to access the complete volume at https://www.gutenberg.org/ebooks/${gutenbergId}.`,
          { align: 'center', lineGap: 4 }
        );
    }

    doc.end();
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Open Shelf server running on http://localhost:${PORT}`);
  });
}

startServer();
