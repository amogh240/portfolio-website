// Draws the court as a TV replay would: a real 3D projection onto a 2D canvas.
// World units are feet: x across, y away from the far baseline, z up.

export interface Vec { x: number; y: number; z: number }
export interface Trail { mine: boolean; path: Vec[] }
export interface Scene { ball: Vec; trails: Trail[]; marks: Vec[] }

const BASE_YAW = -0.42;
const CAMERA = { back: 92, height: 56 };
const FOCUS = { y: 40, z: 0 };

export class Court {
  private ctx: CanvasRenderingContext2D;
  private yaw = BASE_YAW;
  private scale = 1;
  private cx = 0;
  private cy = 0;
  private scene: Scene = { ball: { x: 18, y: 78, z: 0 }, trails: [], marks: [] };

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  render(scene: Scene) {
    this.scene = scene;
    this.draw();
  }

  /** Swing the camera; 0 is the resting angle. */
  turn(offset: number) {
    this.yaw = BASE_YAW + offset;
    this.draw();
  }

  redraw() {
    this.draw();
  }

  /** Camera-space position, before fitting to the canvas. */
  private project({ x, y, z }: Vec, yaw = this.yaw) {
    const dx = x - 18;
    const dy = y - 39;
    const wx = dx * Math.cos(yaw) - dy * Math.sin(yaw);
    const wy = dx * Math.sin(yaw) + dy * Math.cos(yaw) + 39;
    const camY = 39 + CAMERA.back;
    let fy = FOCUS.y - camY;
    let fz = FOCUS.z - CAMERA.height;
    const len = Math.hypot(fy, fz);
    fy /= len;
    fz /= len;
    const ry = wy - camY;
    const rz = z - CAMERA.height;
    const depth = ry * fy + rz * fz;
    return { x: wx / depth, y: -(ry * fz - rz * fy) / depth, depth };
  }

  private at(v: Vec) {
    const p = this.project(v);
    return { x: this.cx + p.x * this.scale, y: this.cy + p.y * this.scale, r: this.scale / p.depth };
  }

  /** Fit the court, plus room for shots beyond the baselines, inside the canvas. */
  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const extent = [
      [-3, -8, 6], [39, -8, 6], [-3, 82, 0], [39, 82, 0], [18, 80, 12],
    ].map(([x, y, z]) => this.project({ x, y, z }, BASE_YAW));
    const xs = extent.map((p) => p.x);
    const ys = extent.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    this.scale = Math.min(w / (x1 - x0), h / (y1 - y0)) * 0.97;
    this.cx = w / 2 - ((x0 + x1) / 2) * this.scale;
    this.cy = h / 2 - ((y0 + y1) / 2) * this.scale;
    this.draw();
  }

  private trace(points: Vec[], close = false) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach((v, i) => {
      const p = this.at(v);
      if (i) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    });
    if (close) ctx.closePath();
  }

  /** A flat strip on the ground, so lines get thinner with distance. */
  private groundLine(x0: number, y0: number, x1: number, y1: number, width = 0.34) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = (-(y1 - y0) / len) * (width / 2);
    const ny = ((x1 - x0) / len) * (width / 2);
    this.trace(
      [
        { x: x0 + nx, y: y0 + ny, z: 0 }, { x: x1 + nx, y: y1 + ny, z: 0 },
        { x: x1 - nx, y: y1 - ny, z: 0 }, { x: x0 - nx, y: y0 - ny, z: 0 },
      ],
      true,
    );
    this.ctx.fill();
  }

  private disc(c: Vec, radius: number) {
    this.trace(
      Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return { x: c.x + Math.cos(a) * radius, y: c.y + Math.sin(a) * radius, z: 0 };
      }),
      true,
    );
  }

  private drawTrails(near: boolean, accent: string) {
    const { ctx } = this;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const { mine, path } of this.scene.trails) {
      const part = path.filter((p) => (near ? p.y >= 36 : p.y <= 42));
      if (part.length < 2) continue;
      this.trace(part);
      ctx.strokeStyle = mine ? accent : 'rgb(255 255 255 / 0.7)';
      ctx.lineWidth = mine ? 3 : 1.5;
      ctx.setLineDash(mine ? [] : [5, 6]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  private drawBall(accent: string) {
    const { ctx } = this;
    const p = this.at({ ...this.scene.ball, z: this.scene.ball.z + 0.7 });
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(4.5, p.r * 0.85), 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  }

  private draw() {
    const { ctx, scene } = this;
    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue('--ball').trim();
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.trace([{ x: 0, y: 0, z: 0 }, { x: 36, y: 0, z: 0 }, { x: 36, y: 78, z: 0 }, { x: 0, y: 78, z: 0 }], true);
    ctx.fillStyle = css.getPropertyValue('--court').trim();
    ctx.fill();

    ctx.fillStyle = '#fff';
    for (const x of [0, 4.5, 31.5, 36]) this.groundLine(x, 0, x, 78);
    for (const y of [0, 78]) this.groundLine(-0.17, y, 36.17, y, 0.5);
    for (const y of [18, 60]) this.groundLine(4.5, y, 31.5, y);
    this.groundLine(18, 18, 18, 60);
    this.groundLine(18, 0, 18, 1.4);
    this.groundLine(18, 78, 18, 76.6);

    // Ground shadows of the flight paths, then the bounces.
    ctx.strokeStyle = 'rgb(0 0 0 / 0.28)';
    ctx.lineWidth = 2;
    for (const { path } of scene.trails) {
      this.trace(path.map((p) => ({ ...p, z: 0 })));
      ctx.stroke();
    }
    ctx.strokeStyle = accent;
    for (const m of scene.marks) {
      this.disc(m, 0.9);
      ctx.stroke();
    }
    this.disc(scene.ball, 0.8);
    ctx.fillStyle = 'rgb(0 0 0 / 0.4)';
    ctx.fill();

    this.drawTrails(false, accent);
    if (scene.ball.y < 39) this.drawBall(accent);
    this.drawNet();
    this.drawTrails(true, accent);
    if (scene.ball.y >= 39) this.drawBall(accent);
  }

  private drawNet() {
    const { ctx } = this;
    // Regulation: 3.5 ft at the posts, 3 ft in the middle.
    const height = (x: number) => 3 + 0.5 * (Math.abs(x - 18) / 21);
    const xs = Array.from({ length: 43 }, (_, i) => i - 3);
    const tape = xs.map((x) => ({ x, y: 39, z: height(x) }));
    this.trace([...tape, { x: 39, y: 39, z: 0 }, { x: -3, y: 39, z: 0 }], true);
    ctx.fillStyle = 'rgb(8 10 12 / 0.45)';
    ctx.fill();
    ctx.strokeStyle = 'rgb(255 255 255 / 0.16)';
    ctx.lineWidth = 1;
    for (const x of xs) {
      this.trace([{ x, y: 39, z: 0 }, { x, y: 39, z: height(x) }]);
      ctx.stroke();
    }
    for (const k of [0.33, 0.66]) {
      this.trace(tape.map((p) => ({ ...p, z: p.z * k })));
      ctx.stroke();
    }
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    this.trace(tape);
    ctx.stroke();
    for (const x of [-3, 39]) {
      this.trace([{ x, y: 39, z: 0 }, { x, y: 39, z: 3.7 }]);
      ctx.stroke();
    }
  }
}
