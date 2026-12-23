import type { SubjectInfo, SubjectKey } from '../types/library';

export const SUBJECTS: Record<SubjectKey, SubjectInfo> = {
  literature: {
    key: 'literature',
    title: 'Literature',
    shortLabel: 'Novels & Fiction',
    description:
      'Stories that stay with you. Discover enduring novels and imaginative worlds from some of the most loved authors in print.',
    accentTone: 'tone-olive',
  },
  science: {
    key: 'science',
    title: 'Science',
    shortLabel: 'Nature & Discovery',
    description:
      'Big questions, bold ideas, and the natural world — clear, curious classics for readers who want to know how things work.',
    accentTone: 'tone-teal',
  },
  history: {
    key: 'history',
    title: 'History',
    shortLabel: 'Civilizations & Strategy',
    description:
      'Step into the past through foundational works on power, people, statecraft, and the turning points that shaped our world.',
    accentTone: 'tone-rust',
  },
  philosophy: {
    key: 'philosophy',
    title: 'Philosophy',
    shortLabel: 'Ethics & Thought',
    description:
      "A shelf for life's largest questions: how to live, what to value, and how to see the world with steady eyes.",
    accentTone: 'tone-blue',
  },
  mystery: {
    key: 'mystery',
    title: 'Mystery',
    shortLabel: 'Detective & Suspense',
    description:
      'Follow the clues through foggy streets, country houses, and ingenious cases in classic detective and gothic fiction.',
    accentTone: 'tone-slate',
  },
  poetry: {
    key: 'poetry',
    title: 'Poetry & Drama',
    shortLabel: 'Verse & Stage',
    description:
      'Lyric collections, epic verse, and timeless plays crafted to be read slowly, spoken aloud, and revisited across seasons.',
    accentTone: 'tone-plum',
  },
  adventure: {
    key: 'adventure',
    title: 'Adventure',
    shortLabel: 'Voyages & Epics',
    description:
      'High seas, uncharted islands, mountain passes, and daring journeys across continents and centuries.',
    accentTone: 'tone-ochre',
  },
  essays: {
    key: 'essays',
    title: 'Essays & Memoir',
    shortLabel: 'Letters & Society',
    description:
      'Personal reflections, autobiographies, and sharp social essays from thinkers, reformers, and keen observers of everyday life.',
    accentTone: 'tone-cream',
  },
};

export const SUBJECT_KEYS = Object.keys(SUBJECTS) as SubjectKey[];

export interface HeroSlide {
  bookId: string;
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
  description: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    bookId: 'pride-and-prejudice',
    image: '/assets/aistudio/hero-library-1_294b027d.png',
    imageAlt: 'Ornate historic library with tall wooden bookshelves and a painted ceiling',
    eyebrow: 'A quiet corner of the internet',
    title: 'Find your next favourite.',
    description:
      'Thoughtful reads, timeless stories, and new ideas — over 130 classic books gathered in one calm library, ready when you are.',
  },
  {
    bookId: 'origin-of-species',
    image: '/assets/aistudio/hero-library-2_701ba0fa.png',
    imageAlt: 'Modern sunlit library with curved oak bookshelves',
    eyebrow: 'Ideas worth discovering',
    title: 'Explore the world of science.',
    description:
      'Meet landmark discoveries, vivid field journals, and clear explanations that changed how we understand nature.',
  },
  {
    bookId: 'art-of-war',
    image: '/assets/aistudio/hero-library-3_ef878ef1.png',
    imageAlt: 'Warm modern reading room with study tables and rows of books',
    eyebrow: 'Lessons from the past',
    title: 'Step into living history.',
    description:
      'Discover chronicles, biographies, and treatises on leadership and the events that shaped civilizations.',
  },
  {
    bookId: 'sherlock-holmes',
    image: '/assets/aistudio/hero-library-4_75914132.png',
    imageAlt: 'Contemporary multi-level library with a dark steel spiral staircase',
    eyebrow: 'Every clue leads somewhere',
    title: 'Follow the mystery.',
    description:
      'Enter foggy streets, locked rooms, and atmospheric tales from the masters of classic suspense.',
  },
];

export const READER_REVIEWS: Record<SubjectKey, string[]> = {
  literature: [
    'A timeless story with characters I wanted to keep reading about long after the final page.',
    'Richly observed prose that still feels remarkably fresh and human today.',
  ],
  science: [
    'Fascinating ideas that sparked my curiosity from the very first chapter.',
    'A clear, thought-provoking classic that makes complex discoveries feel approachable.',
  ],
  history: [
    'A compelling window into another era; I kept reflecting on its insights.',
    'An absorbing chronicle that brings distant peoples and turning points vividly to life.',
  ],
  philosophy: [
    'Quiet, memorable reflections that reward reading a few pages at a time.',
    'A steady starting point for thinking deeply about character, purpose, and perspective.',
  ],
  mystery: [
    'A clever puzzle with atmospheric twists that kept me guessing to the end.',
    'Wonderfully paced detective craft with small clues worth noticing.',
  ],
  poetry: [
    'Lines worth reading aloud — rhythmic, vivid, and deeply moving.',
    'A collection I return to whenever I want language distilled to its essence.',
  ],
  adventure: [
    'Sweeping momentum and unforgettable landscapes from start to finish.',
    'Pure storytelling energy — impossible to put down on a rainy evening.',
  ],
  essays: [
    'Candid, sharp, and unexpectedly comforting in its honesty about daily life.',
    'Every paragraph leaves you with an observation worth underlining.',
  ],
};
