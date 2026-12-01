import type { PageItem } from '@/lib/page-items';

export function makeSvgDataUrl(width: number, height: number, color: string, text: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="middle" dy=".3em">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FIXTURE_TUTORIALS: PageItem[] = [
  {
    id: 'tut-1',
    kind: 'IMAGE',
    title: 'Sample image 1',
    url: makeSvgDataUrl(960, 540, '#2b3a4a', 'Sample image 1'),
    width: 960,
    height: 540,
    sortOrder: 1,
  },
  {
    id: 'tut-2',
    kind: 'PDF',
    title: 'Sample blueprint handbook',
    url: '/sample-handbook.pdf',
    sizeBytes: 2516582,
    sortOrder: 2,
  },
  {
    id: 'tut-3',
    kind: 'IMAGE',
    title: 'Sample image 2',
    url: makeSvgDataUrl(960, 540, '#3a4a2b', 'Sample image 2'),
    width: 960,
    height: 540,
    sortOrder: 3,
  },
  {
    id: 'tut-4',
    kind: 'IMAGE',
    title: 'Sample image 3',
    url: makeSvgDataUrl(960, 540, '#4a2b3a', 'Sample image 3'),
    width: 960,
    height: 540,
    sortOrder: 4,
  },
];

export const FIXTURE_COSPLAYS: PageItem[] = [
  {
    id: 'cos-1',
    kind: 'IMAGE',
    title: 'Sample image 1',
    url: makeSvgDataUrl(600, 800, '#1a3344', 'Sample image 1'),
    width: 600,
    height: 800,
    sortOrder: 1,
  },
  {
    id: 'cos-2',
    kind: 'IMAGE',
    title: 'Sample image 2',
    url: makeSvgDataUrl(600, 500, '#33441a', 'Sample image 2'),
    width: 600,
    height: 500,
    sortOrder: 2,
  },
  {
    id: 'cos-3',
    kind: 'IMAGE',
    title: 'Sample image 3',
    url: makeSvgDataUrl(600, 900, '#441a33', 'Sample image 3'),
    width: 600,
    height: 900,
    sortOrder: 3,
  },
  {
    id: 'cos-4',
    kind: 'IMAGE',
    title: 'Sample image 4',
    url: makeSvgDataUrl(600, 650, '#223355', 'Sample image 4'),
    width: 600,
    height: 650,
    sortOrder: 4,
  },
  {
    id: 'cos-5',
    kind: 'IMAGE',
    title: 'Sample image 5',
    url: makeSvgDataUrl(600, 750, '#553322', 'Sample image 5'),
    width: 600,
    height: 750,
    sortOrder: 5,
  },
  {
    id: 'cos-6',
    kind: 'IMAGE',
    title: 'Sample image 6',
    url: makeSvgDataUrl(600, 600, '#225533', 'Sample image 6'),
    width: 600,
    height: 600,
    sortOrder: 6,
  },
];

export const FIXTURE_FEATURED: PageItem[] = [
  {
    id: 'feat-1',
    kind: 'IMAGE',
    title: 'Sample image 1',
    url: makeSvgDataUrl(800, 1000, '#1b2a4a', 'Sample image 1'),
    width: 800,
    height: 1000,
    sortOrder: 1,
  },
  {
    id: 'feat-2',
    kind: 'IMAGE',
    title: 'Sample image 2',
    url: makeSvgDataUrl(800, 1000, '#2a4a1b', 'Sample image 2'),
    width: 800,
    height: 1000,
    sortOrder: 2,
  },
  {
    id: 'feat-3',
    kind: 'IMAGE',
    title: 'Sample image 3',
    url: makeSvgDataUrl(800, 1000, '#4a1b2a', 'Sample image 3'),
    width: 800,
    height: 1000,
    sortOrder: 3,
  },
  {
    id: 'feat-4',
    kind: 'IMAGE',
    title: 'Sample image 4',
    url: makeSvgDataUrl(800, 1000, '#2a3b4a', 'Sample image 4'),
    width: 800,
    height: 1000,
    sortOrder: 4,
  },
  {
    id: 'feat-5',
    kind: 'IMAGE',
    title: 'Sample image 5',
    url: makeSvgDataUrl(800, 1000, '#3b4a2a', 'Sample image 5'),
    width: 800,
    height: 1000,
    sortOrder: 5,
  },
  {
    id: 'feat-6',
    kind: 'IMAGE',
    title: 'Sample image 6',
    url: makeSvgDataUrl(800, 1000, '#4a2a3b', 'Sample image 6'),
    width: 800,
    height: 1000,
    sortOrder: 6,
  },
];
