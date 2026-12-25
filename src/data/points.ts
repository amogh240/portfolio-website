// The match. Coordinates are feet on a real court seen from above:
// x 0-36 across the doubles court, y 0-78 from the far baseline to yours.
// Net y=39, service lines y=18 and y=60, singles sidelines x=4.5 and x=31.5.
// Amogh serves from the bottom, so his score is always called first.
// Even points are served from the right (x>18), odd points from the left.

export type Shot =
  | { x: number; y: number; at: 'serve' | 'bounce' | 'end' }
  | { x: number; y: number; at: 'hit'; volley?: boolean; /** Extra height in feet, for touch shots. */ arc?: number };

export interface Point {
  id: string;
  label: string;
  score: string;
  /** How the point was won. */
  call: string;
  shots: Shot[];
}

export const start = { id: 'home', label: 'Home', score: '0–0', ball: { x: 20.5, y: 79.5 } };

export const points: Point[] = [
  {
    id: 'projects',
    label: 'Projects',
    score: '15–0',
    call: 'Ace down the T',
    shots: [
      { x: 20.5, y: 79.5, at: 'serve' },
      { x: 17, y: 20, at: 'bounce' },
      { x: 15.4, y: -9, at: 'end' },
    ],
  },
  {
    id: 'experience',
    label: 'Experience',
    score: '30–0',
    call: 'Wide serve, forehand winner',
    shots: [
      { x: 15.5, y: 79.5, at: 'serve' },
      { x: 30, y: 24, at: 'bounce' },
      { x: 37, y: -3, at: 'hit' },
      { x: 15, y: 57, at: 'bounce' },
      { x: 11, y: 72, at: 'hit' },
      { x: 6.5, y: 6, at: 'bounce' },
      { x: 5.4, y: -9, at: 'end' },
    ],
  },
  {
    id: 'about',
    label: 'About',
    score: '40–0',
    call: 'Drop shot',
    shots: [
      { x: 20.5, y: 79.5, at: 'serve' },
      { x: 8, y: 22, at: 'bounce' },
      { x: 3, y: -4, at: 'hit' },
      { x: 26, y: 66, at: 'bounce' },
      { x: 30, y: 80, at: 'hit' },
      { x: 9, y: 6, at: 'bounce' },
      { x: 5.5, y: -6, at: 'hit' },
      { x: 9, y: 65, at: 'bounce' },
      { x: 10, y: 77, at: 'hit', arc: 9 },
      { x: 27.5, y: 33, at: 'bounce' },
      { x: 29.5, y: 28, at: 'bounce' },
      { x: 30.5, y: 25.5, at: 'end' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    score: 'Game',
    call: 'Serve and volley',
    shots: [
      { x: 15.5, y: 79.5, at: 'serve' },
      { x: 24, y: 21, at: 'bounce' },
      { x: 26.5, y: -3, at: 'hit' },
      { x: 17, y: 47, at: 'hit', volley: true },
      { x: 6.5, y: 24, at: 'bounce' },
      { x: -4, y: 1, at: 'end' },
    ],
  },
];
