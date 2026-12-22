/**
 * Every figure after the hero is exactly ten straight strokes: the projects, "TALK" (also
 * ten) and the 404. The hero's building has its own file (building.ts); here is its icon.
 * This file is the one source for all of them: the pages draw the strokes as flat SVG, and
 * the 3D stage turns them into beams.
 *
 * Units: y goes up and a figure is about 1 high. `z` is how far a beam floats toward the
 * viewer in 3D; seen from the front it changes nothing. Stroke 7 of 10 carries the accent.
 */

export type FigureName = 'plan' | 'win' | 'tick' | 'rack' | 'crane' | 'steps' | 'ring' | 'rules' | 'talk' | 'lost';

/** How a stroke ends: square to itself (0), cut level ('h') or cut upright ('v'). */
type Cut = 0 | 'h' | 'v';

export interface Stroke {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
  c1: Cut;
  c2: Cut;
  z: number;
}

export const ACCENT = 6;
/** Stroke width of the letters. */
const T = 0.2;
/** Stroke width of a thin frame. */
const F = 0.05;

const st = (x1: number, y1: number, x2: number, y2: number, w: number, c1: Cut = 0, c2: Cut = c1, z = 0): Stroke => ({
  x1, y1, x2, y2, w, c1, c2, z,
});

const move = (dx: number, dy: number, strokes: Stroke[]): Stroke[] =>
  strokes.map((s) => ({ ...s, x1: s.x1 + dx, x2: s.x2 + dx, y1: s.y1 + dy, y2: s.y2 + dy }));

const stem = (x: number, z: number): Stroke => st(x + T / 2, -0.5, x + T / 2, 0.5, T, 0, 0, z);

const letterA = (x: number, z: [number, number, number]): Stroke[] => {
  const h = T * 1.06;
  return [
    st(x + h / 2, -0.5, x + 0.485, 0.5, T, 'h', 'h', z[0]),
    st(x + 1 - h / 2, -0.5, x + 0.515, 0.5, T, 'h', 'h', z[1]),
    st(x + 0.26, -0.2, x + 0.74, -0.2, T * 0.72, 0, 0, z[2]),
  ];
};

const letterT = (x: number): Stroke[] => [
  st(x, 0.5 - T / 2, x + 0.78, 0.5 - T / 2, T, 0, 0, 1.5),
  st(x + 0.39, 0.5, x + 0.39, -0.5, T, 0, 0, -1.5),
];

const letterL = (x: number): Stroke[] => [stem(x, 2.3), st(x, -0.5 + T / 2, x + 0.62, -0.5 + T / 2, T, 0, 0, -2.2)];

const letterK = (x: number): Stroke[] => [
  stem(x, -1.8),
  st(x + T * 0.9, -0.1, x + 0.71, 0.5, T * 0.98, 'v', 'h', 1.2),
  st(x + 0.36, 0.1, x + 0.72, -0.5, T, 0, 'h', -0.4),
];

const digit4 = (x: number, z: [number, number, number]): Stroke[] => [
  st(x + T / 2, 0.5, x + T / 2, -0.24, T, 0, 0, z[0]),
  st(x, -0.14, x + 0.8, -0.14, T, 0, 0, z[1]),
  st(x + 0.52, 0.5, x + 0.52, -0.5, T, 0, 0, z[2]),
];

/** The hero's building, small and flat, for the menu: a drawing on the left, blocks on the right. */
const plan: Stroke[] = [
  ...[0.47, 0, -0.47].map((y) => st(-0.8, y, -0.02, y, F)),
  ...[-0.775, -0.4].map((x) => st(x, -0.47, x, 0.47, F)),
  st(0.02, 0.255, 0.45, 0.255, 0.43),
  st(0.5, 0.255, 0.93, 0.255, 0.43),
  st(0.02, -0.255, 0.45, -0.255, 0.43),
  st(0.5, -0.255, 0.93, -0.255, 0.43),
  st(-0.02, -0.47, -0.02, 0.47, F),
];

function talkStrokes(phone: boolean): Stroke[] {
  const [t1, t2, a1, a2, a3] = move(0, phone ? 0.56 : 0, [...letterT(0), ...letterA(0.74, [-0.6, 1.7, -2.3])]) as [Stroke, Stroke, Stroke, Stroke, Stroke];
  const [l1, l2] = (phone ? move(0.12, -0.56, letterL(0)) : letterL(1.79)) as [Stroke, Stroke];
  const [k1, k2, k3] = (phone ? move(0.12, -0.56, letterK(0.7)) : letterK(2.48)) as [Stroke, Stroke, Stroke];
  return [a1, a2, a3, t1, t2, k1, l1, l2, k2, k3];
}

/** A page in a browser window; the accent is its order button. */
const win: Stroke[] = [
  st(-0.8, 0.5, 0.8, 0.5, F, 0, 0, -1),
  st(-0.8 + F / 2, 0.5, -0.8 + F / 2, -0.5, F, 0, 0, 0.6),
  st(0.8 - F / 2, 0.5, 0.8 - F / 2, -0.5, F, 0, 0, -1.6),
  st(-0.8, 0.29, 0.8, 0.29, F * 0.7, 0, 0, 1.5),
  st(-0.58, 0.02, 0.1, 0.02, 0.13, 0, 0, 1.8),
  st(-0.58, -0.16, 0.42, -0.16, 0.05, 0, 0, -0.4),
  st(0.2, -0.33, 0.58, -0.33, 0.15, 0, 0, 2.4),
  st(-0.58, -0.26, 0, -0.26, 0.05, 0, 0, 0.9),
  st(-0.58, 0.395, -0.3, 0.395, 0.05, 0, 0, 2),
  st(-0.8, -0.5, 0.8, -0.5, F, 0, 0, -2),
];

/** One check mark, five beams deep: the payment that counts once. */
const tick: Stroke[] = (() => {
  const pairs = Array.from({ length: 5 }, (_, k) => {
    const o = k * 0.158 - 0.3;
    return [st(-0.66, -0.02 + o, -0.2, -0.42 + o, 0.088, 'v', 'v', k * 0.9 - 2), st(-0.2, -0.42 + o, 0.68, 0.36 + o, 0.088, 'v', 'v', 1.8 - k * 0.8)];
  }).flat();
  return [0, 1, 2, 3, 4, 5, 9, 6, 7, 8].map((k) => pairs[k] as Stroke);
})();

/** Six units in one frame: a server, and the modules of a monolith. Strokes 4 to 9 are the units. */
const rack: Stroke[] = [
  st(-0.62, 0.5, 0.62, 0.5, F, 0, 0, -1.2),
  st(-0.62 + F / 2, 0.5, -0.62 + F / 2, -0.5, F, 0, 0, 1),
  st(0.62 - F / 2, 0.5, 0.62 - F / 2, -0.5, F, 0, 0, -0.6),
  ...[1.6, -0.8, 2.2, 0.4, -1.7, 1.1].map((z, k) => st(-0.5, 0.355 - k * 0.142, 0.5, 0.355 - k * 0.142, 0.092, 0, 0, z)),
  st(-0.62, -0.5, 0.62, -0.5, F, 0, 0, -2),
];

/** A crane at work: the accent is the beam it carries, over the ones already in place. */
const crane: Stroke[] = [
  st(-0.17, -0.5, -0.17, 0.5, 0.075, 0, 0, 0.4),
  st(-0.6, 0.27, 0.72, 0.27, 0.06, 0, 0, -1),
  st(-0.17, 0.48, -0.56, 0.29, 0.03, 0, 0, 1.8),
  st(-0.17, 0.48, 0.6, 0.29, 0.03, 0, 0, -2),
  st(0.44, 0.25, 0.44, 0, 0.022, 0, 0, 1.2),
  st(-0.6, 0.17, -0.42, 0.17, 0.14, 0, 0, -0.6),
  st(0.14, -0.06, 0.74, -0.06, 0.12, 0, 0, 2.3),
  st(0.1, -0.44, 0.78, -0.44, 0.12, 0, 0, -1.7),
  st(0.1, -0.295, 0.78, -0.295, 0.12, 0, 0, 0.9),
  st(-0.4, -0.47, 0.03, -0.47, 0.06, 0, 0, -2.2),
];

/** Six crooked steps on the left, three straight ones on the right. */
const steps: Stroke[] = [
  ...[1.6, -1.2, 2.2, -0.4, 1, -2].map((z, k) => st(-0.86 + (k % 2) * 0.16, 0.44 - k * 0.176, -0.42 + (k % 2) * 0.16, 0.44 - k * 0.176, 0.07, 0, 0, z)),
  st(-0.13, 0, 0.17, 0, 0.09, 0, 0, 2.4),
  ...[-1.6, 0.8, -0.6].map((z, k) => st(0.3, 0.352 - k * 0.352, 0.88, 0.352 - k * 0.352, 0.15, 0, 0, z)),
];

/** Ten beams around a circle: the loop from a file to a running app. */
const ring: Stroke[] = Array.from({ length: 10 }, (_, k) => {
  const at = (j: number) => (j / 10) * Math.PI * 2 + 0.31;
  const [p, n] = [at(k + 0.08), at(k + 0.92)];
  return st(Math.cos(p) / 2, Math.sin(p) / 2, Math.cos(n) / 2, Math.sin(n) / 2, k === ACCENT ? 0.13 : 0.06, 0, 0, -2 + k * 0.44);
});

/** Five lines in two halves. On the page the stage lays them on the rows of the Experience table. */
const rules: Stroke[] = Array.from({ length: 10 }, (_, k) => {
  const y = 0.4 - (k >> 1) * 0.2;
  return k % 2 ? st(0.02, y, 0.5, y, 0.07) : st(-0.5, y, -0.02, y, 0.07);
});

/** 4 0 4 is ten strokes too. One of them has slipped. */
const lost: Stroke[] = [
  ...digit4(0, [1.4, -1.6, 0.4]),
  st(0.9, 0.5 - T / 2, 1.62, 0.5 - T / 2, T, 0, 0, 1.8),
  st(0.9, -0.5 + T / 2, 1.62, -0.5 + T / 2, T, 0, 0, -1.2),
  st(0.9 + T / 2, 0.5, 0.9 + T / 2, -0.5, T, 0, 0, -0.4),
  st(1.57, 0.36, 1.35, -0.55, T, 0, 0, 2.6),
  ...digit4(1.74, [-1, 1.5, -2]),
];

export function strokes(name: FigureName, phone = false): Stroke[] {
  switch (name) {
    case 'talk':
      return talkStrokes(phone);
    default:
      return { plan, win, tick, rack, crane, steps, ring, rules, lost }[name];
  }
}

/** The end cut as a slope: how far the end moves along the stroke per unit across it. */
export function slope(cut: Cut, angle: number): number {
  if (cut === 'h') return -Math.cos(angle) / Math.sin(angle);
  if (cut === 'v') return Math.tan(angle);
  return 0;
}

/** The four corners of a stroke, y up. */
export function corners(s: Stroke): [number, number][] {
  const a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1);
  const [cos, sin, h] = [Math.cos(a), Math.sin(a), s.w / 2];
  const at = (x: number, y: number, cut: Cut, side: number): [number, number] => {
    const along = side * h * slope(cut, a);
    return [x + along * cos - side * h * sin, y + along * sin + side * h * cos];
  };
  return [at(s.x1, s.y1, s.c1, 1), at(s.x2, s.y2, s.c2, 1), at(s.x2, s.y2, s.c2, -1), at(s.x1, s.y1, s.c1, -1)];
}

export interface Box {
  x: number;
  /** Top edge, y up. */
  y: number;
  w: number;
  h: number;
}

export function bounds(list: Stroke[]): Box {
  const points = list.flatMap(corners);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x, y] = [Math.min(...xs), Math.max(...ys)];
  return { x, y, w: Math.max(...xs) - x, h: y - Math.min(...ys) };
}

/**
 * Where a figure sits in its section on wide screens, as fractions of the section: its
 * centre, and the box it is fitted into. `inner` measures the width inside the side padding.
 * On phones a figure fills whatever room the words leave (Scene.astro).
 */
export interface Placement {
  x: number;
  y: number;
  w: number;
  h: number;
  inner?: boolean;
}

export function placement(name: FigureName): Placement {
  return places[name] ?? { x: 0.73, y: 0.52, w: 0.4, h: 0.6 };
}

/** Sides swap from section to section, and big figures reach the edge of the screen. */
const places: Partial<Record<FigureName, Placement>> = {
  win: { x: 0.77, y: 0.54, w: 0.49, h: 0.8 },
  tick: { x: 0.23, y: 0.5, w: 0.52, h: 0.94 },
  rack: { x: 0.77, y: 0.54, w: 0.44, h: 0.8 },
  crane: { x: 0.27, y: 0.54, w: 0.47, h: 0.86 },
  steps: { x: 0.76, y: 0.52, w: 0.42, h: 0.74 },
  ring: { x: 0.5, y: 0.55, w: 0.9, h: 0.88 }, // its words stand inside it
  talk: { x: 0.5, y: 0.68, w: 1, h: 0.48, inner: true },
  lost: { x: 0.5, y: 0.38, w: 1, h: 0.46, inner: true },
};

/** Screens narrower than this get the phone figures and placements. */
export const PHONE = 820;
