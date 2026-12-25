// Experience page: the ball hops from job to job as the reader scrolls.

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n: number) => Math.min(1, Math.max(0, n));

let cleanup = new AbortController();

document.addEventListener('astro:page-load', () => {
  cleanup.abort();
  cleanup = new AbortController();
  const ball = document.querySelector<HTMLElement>('.timeline-ball');
  if (ball) follow(ball, ball.parentElement!, cleanup.signal);
});

function follow(ball: HTMLElement, timeline: HTMLElement, signal: AbortSignal) {
  const jobs = [...timeline.querySelectorAll<HTMLElement>('.job')];
  const last = jobs.length - 1;
  let stops: number[] = []; // each circle's distance below the first one
  let from = 0; // scroll position where the ball sets off
  let to = 0; // scroll position where it lands on the last job
  let shown = 0; // where the ball is, in jobs: 1.5 is halfway from the second to the third
  let frame = 0;

  function measure() {
    stops = jobs.map((job) => job.offsetTop - jobs[0].offsetTop);
    const first = timeline.getBoundingClientRect().top + scrollY;
    // Finish at the very end of the page, since the last job may never reach mid-screen.
    to = document.documentElement.scrollHeight - innerHeight;
    from = Math.max(0, first - innerHeight * 0.7);
  }

  function target() {
    if (to <= from) return 0;
    const y = clamp((scrollY - from) / (to - from)) * stops[last];
    let i = 0;
    while (i < last - 1 && y >= stops[i + 1]) i++;
    return i + clamp((y - stops[i]) / (stops[i + 1] - stops[i]));
  }

  function place() {
    const i = Math.min(Math.floor(shown), last - 1);
    // Rest at each circle for a while, then hop.
    const t = clamp((shown - i - 0.2) / 0.6);
    const along = t * t * (3 - 2 * t);
    const y = stops[i] + (stops[i + 1] - stops[i]) * along;
    const arc = Math.sin(along * Math.PI);
    ball.style.transform = `translate(calc(var(--hop) * ${-arc}), ${y}px)`;
  }

  function step() {
    const goal = target();
    shown += (goal - shown) * 0.16;
    if (Math.abs(goal - shown) < 0.002) shown = goal;
    place();
    frame = shown === goal ? 0 : requestAnimationFrame(step);
  }

  function move() {
    if (reduced.matches) {
      shown = Math.round(target());
      place();
    } else if (!frame) frame = requestAnimationFrame(step);
  }

  function reset() {
    measure();
    shown = reduced.matches ? Math.round(target()) : target();
    place();
  }

  if (last < 1) return;
  reset();
  addEventListener('scroll', move, { passive: true, signal });
  const resize = new ResizeObserver(reset);
  resize.observe(document.body);
  addEventListener('resize', reset, { signal });
  signal.addEventListener('abort', () => {
    resize.disconnect();
    cancelAnimationFrame(frame);
  });
}
