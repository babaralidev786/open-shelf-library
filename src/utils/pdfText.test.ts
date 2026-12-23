import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookPdfUrl,
  extractTextFromGutenbergHtml,
  sanitizeFilename,
  stripGutenbergBoilerplate,
} from './pdfText';

test('sanitizeFilename creates clean lowercase pdf filename', () => {
  assert.equal(
    sanitizeFilename("Alice's Adventures in Wonderland"),
    'alice-s-adventures-in-wonderland.pdf'
  );
  assert.equal(sanitizeFilename('!!!'), 'open-shelf-book.pdf');
});

test('stripGutenbergBoilerplate isolates body between START and END markers', () => {
  const sample = [
    'Project Gutenberg Header',
    '*** START OF THE PROJECT GUTENBERG EBOOK PRIDE AND PREJUDICE ***',
    '',
    'Chapter 1',
    'It is a truth universally acknowledged.',
    '',
    '*** END OF THE PROJECT GUTENBERG EBOOK PRIDE AND PREJUDICE ***',
    'Project Gutenberg License Footer',
  ].join('\n');

  const cleaned = stripGutenbergBoilerplate(sample);
  assert.match(cleaned, /^Chapter 1/);
  assert.match(cleaned, /truth universally acknowledged\./);
  assert.doesNotMatch(cleaned, /Project Gutenberg Header/);
  assert.doesNotMatch(cleaned, /License Footer/);
});

test('extractTextFromGutenbergHtml strips markup and decodes entities', () => {
  const html = `
    <html>
      <head><title>Test</title><style>body{color:red}</style></head>
      <body>
        <h1>The &ldquo;Test&rdquo; Book</h1>
        <p>First paragraph &mdash; with <em>emphasis</em> &amp; entities.</p>
      </body>
    </html>
  `;
  const text = extractTextFromGutenbergHtml(html);
  assert.match(text, /The “Test” Book/);
  assert.match(text, /First paragraph — with emphasis & entities\./);
  assert.doesNotMatch(text, /color:red/);
});

test('buildBookPdfUrl encodes metadata query params and download flag', () => {
  const url = buildBookPdfUrl(
    {
      gutenberg: '1342',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      year: '1813',
      language: 'English',
      category: 'literature',
      description: 'Classic novel.',
    },
    { download: true }
  );
  assert.ok(url.startsWith('/api/books/1342/pdf?'));
  assert.match(url, /download=1/);
  assert.match(url, /title=Pride\+and\+Prejudice/);
});
