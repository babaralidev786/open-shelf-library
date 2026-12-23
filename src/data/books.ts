import { BOOKS_PART_1 } from './booksPart1';
import { BOOKS_PART_2 } from './booksPart2';
import type { Book } from '../types/library';

export const BOOKS: Book[] = [...BOOKS_PART_1, ...BOOKS_PART_2];
