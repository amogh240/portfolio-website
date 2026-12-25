import { points, start, type Point, type Shot } from '../data/points';
import { Court, type Trail, type Vec } from './court3d';
import { flight, legsOf, sample } from './flight';

// The court persists across pages (transition:persist), so these live for the whole visit.
const canvas = document.querySelector<HTMLCanvasElement>('#court')!;
const scorebug = document.querySelector<HTMLElement>('#score')!;
const court = new Court(canvas);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const played = new Set<string>();
let current = '';
let frame = 0;

function setScore(score: string) {
  scorebug.dataset.score = score;
  const [mine, theirs = ''] = score.split('–');
  const cells = scorebug.querySelectorAll('dd');
  cells[0].textContent = mine;
  cells[1].textContent = theirs;
}

/** The button belongs to the page, not the court, so look it up each time. Home has none. */
function showReplay(show: boolean) {
  const button = document.querySelector<HTMLButtonElement>('#replay');
  if (button) button.hidden = !show;
}

const ground = (s: Shot): Vec => ({ x: s.x, y: s.y, z: 0 });
const bounces = (shots: Shot[]) => shots.filter((s) => s.at === 'bounce').map(ground);

/* ---------- playing points ---------- */

function showStart() {
  cancelAnimationFrame(frame);
  setScore(start.score);
  court.render({ ball: { ...start.ball, z: 0 }, trails: [], marks: [] });
}

function showResult(point: Point) {
  cancelAnimationFrame(frame);
  const trails = legsOf(point).map((leg) => ({ mine: leg.mine, path: sample(leg) }));
  const last = trails[trails.length - 1].path;
  court.render({ ball: last[last.length - 1], trails, marks: bounces(point.shots) });
  setScore(point.score);
  showReplay(!reduced.matches);
}

function play(point: Point) {
  if (reduced.matches) return showResult(point);
  cancelAnimationFrame(frame);
  showReplay(false);
  const index = points.indexOf(point);
  setScore(index > 0 ? points[index - 1].score : start.score);

  const legs = legsOf(point);
  const done: Trail[] = [];
  let i = 0;
  let legStart = performance.now();

  const step = (now: number) => {
    while (now - legStart >= legs[i].ms) {
      legStart += legs[i].ms;
      done.push({ mine: legs[i].mine, path: sample(legs[i]) });
      if (++i === legs.length) {
        played.add(point.id);
        showResult(point);
        return;
      }
    }
    const t = Math.max(0, (now - legStart) / legs[i].ms);
    court.render({
      ball: flight(legs[i], t),
      trails: [...done, { mine: legs[i].mine, path: sample(legs[i], t) }],
      marks: bounces(point.shots.slice(0, i + 1)),
    });
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

/** The ritual before the first serve: a few bounces at the baseline, then still. */
function bounceAtBaseline() {
  if (reduced.matches) return;
  const t0 = performance.now();
  const step = (now: number) => {
    const t = Math.max(0, now - t0) / 520;
    const z = t >= 4 ? 0 : Math.abs(Math.sin(t * Math.PI)) * 4;
    court.render({ ball: { ...start.ball, z }, trails: [], marks: [] });
    if (t < 4) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

/* ---------- following the tabs ---------- */

function enter(id: string) {
  const first = current === '';
  current = id;
  const point = points.find((p) => p.id === id);
  if (!point) {
    showStart();
    if (first) bounceAtBaseline();
  } else if (played.has(id)) showResult(point);
  else play(point);
}

document.addEventListener('astro:page-load', () => {
  enter(document.querySelector<HTMLElement>('main')!.dataset.page!);
  showSurface();
  document.querySelector('#replay')?.addEventListener('click', () => {
    const point = points.find((p) => p.id === current);
    if (point) play(point);
  });
});

/* ---------- looking around: the camera swings with the pointer ---------- */

let turn = 0;
let target = 0;
let turning = false;

function ease() {
  turn += (target - turn) * 0.12;
  turning = Math.abs(target - turn) > 0.001;
  if (!turning) turn = target;
  court.turn(turn);
  if (turning) requestAnimationFrame(ease);
}

function aim(to: number) {
  target = to;
  if (turning || reduced.matches) return;
  turning = true;
  requestAnimationFrame(ease);
}

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const box = canvas.getBoundingClientRect();
  aim(((e.clientX - box.left) / box.width - 0.5) * 0.5);
});
canvas.addEventListener('pointerleave', () => aim(0));

/* ---------- surface switch ---------- */

// Changing page replaces the attributes on <html>, so carry the surface over.
document.addEventListener('astro:before-swap', (e) => {
  e.newDocument.documentElement.dataset.surface = document.documentElement.dataset.surface;
});

/** The switch itself is handled by the inline script in Page.astro. */
function showSurface() {
  for (const input of document.querySelectorAll<HTMLInputElement>('input[name="surface"]')) {
    input.checked = input.value === document.documentElement.dataset.surface;
  }
  court.redraw();
}
document.addEventListener('change', showSurface);
