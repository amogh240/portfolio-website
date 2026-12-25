import type { Point, Shot } from '../data/points';
import type { Vec } from './court3d';

/** One stretch of flight between two contacts (racquet or ground). */
export interface Leg { from: Shot; to: Shot; mine: boolean; length: number; ms: number }

export function legsOf(point: Point): Leg[] {
  let mine = false;
  let serving = false;
  return point.shots.slice(1).map((to, i) => {
    const from = point.shots[i];
    if (from.at === 'serve') mine = serving = true;
    if (from.at === 'hit') {
      mine = !mine;
      serving = false;
    }
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    return { from, to, mine, length, ms: (length / (serving ? 95 : 72)) * 1000 };
  });
}

function heightAt(s: Shot) {
  if (s.at === 'serve') return 9;
  if (s.at === 'hit') return s.volley ? 4 : 3;
  return s.at === 'end' ? 2 : 0;
}

export function flight({ from, to, length }: Leg, t: number): Vec {
  const a = heightAt(from);
  const arc = (from.at === 'hit' && from.arc) || Math.max(length / 14, 1.2);
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    z: a + (heightAt(to) - a) * t + arc * 4 * t * (1 - t),
  };
}

/** Points along the flight, up to time t. */
export function sample(leg: Leg, t = 1): Vec[] {
  return Array.from({ length: 33 }, (_, i) => flight(leg, (i / 32) * t));
}
