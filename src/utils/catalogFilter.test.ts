import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS } from '../data/books';
import { SUBJECT_KEYS } from '../data/subjects';
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  estimateReadingTime,
  filterAndSortBooks,
  getEffectiveRating,
  getUniqueLanguages,
  matchesEra,
  matchesLength,
} from './catalogFilter';

test('catalog contains 125+ unique books (original 25 + 100+ additions)', () => {
  assert.ok(
    BOOKS.length >= 125,
    `Expected at least 125 books, found ${BOOKS.length}`
  );
  const ids = new Set(BOOKS.map((b) => b.id));
  assert.equal(ids.size, BOOKS.length, 'Book IDs must be unique');
  for (const book of BOOKS) {
    assert.ok(book.title.length > 0);
    assert.ok(book.author.length > 0);
    assert.ok(SUBJECT_KEYS.includes(book.category));
    assert.ok(book.gutenberg.length > 0);
    assert.ok(book.pages > 0);
  }
});

test('multi-word search query filters across title, author, tags, and subject', () => {
  const darwinResults = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, query: 'charles darwin' },
    new Set()
  );
  assert.ok(darwinResults.length >= 3);
  assert.ok(darwinResults.every((b) => b.author === 'Charles Darwin'));

  const tagResults = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, query: 'stoicism' },
    new Set()
  );
  assert.ok(tagResults.some((b) => b.id === 'meditations'));
  assert.ok(tagResults.some((b) => b.id === 'enchiridion'));
});

test('era and length filters classify books accurately', () => {
  assert.equal(matchesEra(-450, 'ancient'), true);
  assert.equal(matchesEra(180, 'ancient'), true);
  assert.equal(matchesEra(1532, 'early-modern'), true);
  assert.equal(matchesEra(1859, 'nineteenth'), true);
  assert.equal(matchesEra(1925, 'twentieth'), true);

  assert.equal(matchesLength(96, 'short'), true);
  assert.equal(matchesLength(240, 'medium'), true);
  assert.equal(matchesLength(520, 'long'), true);

  const shortAncient = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, era: 'ancient', length: 'short' },
    new Set()
  );
  assert.ok(shortAncient.length >= 2);
  assert.ok(shortAncient.every((b) => b.yearNum < 500 && b.pages < 160));
});

test('savedOnly and language filters narrow results properly', () => {
  const saved = new Set(['pride-and-prejudice', 'meditations']);
  const savedResults = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, savedOnly: true },
    saved
  );
  assert.equal(savedResults.length, 2);

  const frenchBooks = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, language: 'French' },
    new Set()
  );
  assert.ok(frenchBooks.length >= 8);
  assert.ok(frenchBooks.every((b) => b.language === 'French'));
  assert.ok(getUniqueLanguages(BOOKS).includes('English'));
});

test('sorting orders books cleanly by year, title, and page count', () => {
  const byYearAsc = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, sortBy: 'year-asc' },
    new Set()
  );
  assert.ok(byYearAsc[0].yearNum <= byYearAsc[byYearAsc.length - 1].yearNum);

  const byPagesAsc = filterAndSortBooks(
    BOOKS,
    { ...DEFAULT_FILTERS, sortBy: 'pages-asc' },
    new Set()
  );
  assert.ok(byPagesAsc[0].pages <= byPagesAsc[byPagesAsc.length - 1].pages);
});

test('effective rating blends user reviews and active filter counter counts facets', () => {
  const book = BOOKS.find((b) => b.id === 'prince')!;
  const boosted = getEffectiveRating(book, {
    prince: [
      {
        id: 'r1',
        text: 'Great',
        rating: 5,
        authorName: 'Reader',
        createdAt: '2026-01-01',
      },
    ],
  });
  assert.ok(boosted > book.rating);
  assert.equal(estimateReadingTime(80), '~2 hrs read');
  assert.equal(estimateReadingTime(40), '~1 hr read');

  assert.equal(countActiveFilters(DEFAULT_FILTERS), 0);
  assert.equal(
    countActiveFilters({
      ...DEFAULT_FILTERS,
      query: 'austen',
      subject: 'literature',
      era: 'nineteenth',
    }),
    3
  );
});
