/**
 * The stage: ten beams behind the page, rebuilt into each section's figure as it scrolls in.
 *
 * The trick is an old one, anamorphosis. Every figure is drawn flat, then each beam is
 * pushed toward or away from the viewer along its line of sight and resized to match, so
 * the figure only lines up from the front. Between two sections the beams cross one at a
 * time, and build the next figure from the ground up. The scroll says where a beam should
 * be; the beam goes there at its own calm speed, however fast the page moves.
 *
 * The hero is the exception: a building made of blocks and wires (building.ts). Ten of its
 * blocks are the ten beams; the others are gone by the time the second section is there.
 *
 * The page is complete without this file: sections carry their own colour and a flat SVG
 * of the figure. The stage hides those once its first frame is drawn, never before.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { rooms, type Room, type RoomName } from '@/config/rooms';
import { BLOCK, TILT, WAIT, WIRE, blocks, frame as drawing, lines, wires, type Wire } from './building';
import { ACCENT, PHONE, bounds, slope, strokes, type FigureName, type Stroke } from './figures';
import { breathe, clamp, damp, dot, easeInOut, follow, inverse, linear, mix, mix3, mul, rotate, slerp, smooth, turn, unit, type Quat, type Vec3 } from './math';
import { EYE, HALF, createRenderer, type Beam, type Extra, type Renderer, type View } from './renderer';

interface Pose {
  p: Vec3;
  q: Quat;
  length: number;
  w: number;
  c1: number;
  c2: number;
}
interface Figure {
  center: Vec3;
  /** Beams around the centre, lined up for the viewer. */
  beams: Pose[];
  /** For each beam, its turn when the figure is built: lowest first, as on a building site. */
  turns: number[];
  /** Its lowest and highest beam, around the centre. */
  low: number;
  high: number;
}
/** Where a beam is drawn, on its way to where it should be. */
interface Shown {
  p: Vec3;
  speed: Vec3;
  q: Quat;
  length: number;
  w: number;
  c1: number;
  c2: number;
  color: Vec3;
}
interface Panel {
  section: HTMLElement;
  view: HTMLElement;
  figure: FigureName;
  room: Room;
  paint: Vec3;
  beam: Vec3;
  accent: Vec3;
  /** Plain content follows: the beams scroll away with the section. */
  away: boolean;
  /** Its words stand inside the figure. */
  inside: boolean;
  /** On upright phones its figure stays on top, and its words fade out below it. */
  pinned: boolean;
  words: HTMLElement | null;
}

const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(selector)];

/** The same "random" numbers on every visit, one per beam. */
const seeded = (() => {
  let s = 77;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
})();
const R1 = Array.from({ length: 10 }, seeded);
const r1 = (i: number): number => R1[i] ?? 0;

const FULL = Math.PI * 2;

export async function startStage(): Promise<void> {
  const root = document.documentElement;
  const canvas = document.querySelector<HTMLCanvasElement>('#stage');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const panels: Panel[] = all('[data-fig]').map((section) => {
    const room: Panel['room'] = rooms[section.dataset.room as RoomName];
    return {
      section,
      view: section.querySelector<HTMLElement>('.v') ?? section,
      figure: section.dataset.fig as FigureName,
      room,
      paint: linear(room.paint),
      beam: linear(room.beam),
      accent: linear(room.accent),
      away: section.hasAttribute('data-away'),
      inside: section.querySelector('.inside') !== null,
      pinned: section.hasAttribute('data-pinned'),
      words: section.querySelector<HTMLElement>('.v > :not(.drawn)'),
    };
  });
  const last = panels.length - 1;
  if (!canvas || last < 0) return;
  /* The height of the screen with the browser's bars showing. On phones innerHeight changes
     while scrolling, as they come and go, and the beams would move with every change. */
  const ruler = document.createElement('div');
  ruler.style.cssText = 'position:absolute;top:0;width:0;height:100svh;visibility:hidden';
  document.body.append(ruler);
  let high = ruler.offsetHeight;
  /** How much taller than the screen a section's content is: small phones, mostly. */
  const overflow = (view: HTMLElement): number => Math.max(0, view.offsetHeight - high);

  /* ---------- Smooth scrolling and links inside the page ---------- */
  const lenis = calm ? null : new Lenis({ lerp: 0.085 });
  if (lenis) {
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      lenis.scrollTo(target, { duration: 1.7, easing: easeInOut });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  await breathe();

  /* ---------- Words: each section's text rises once, as the section arrives ---------- */
  const reveals: (gsap.core.Timeline | null)[] = panels.map(() => null);
  if (!calm) {
    gsap.registerPlugin(SplitText);
    await document.fonts.ready;
    for (const [i, { section, view }] of panels.entries()) {
      await breathe();
      // Text already on screen stays put.
      if (!i || section.getBoundingClientRect().top < innerHeight * 0.6) continue;
      const timeline = gsap.timeline({ paused: true });
      const heading = view.querySelector('h2');
      if (heading) {
        // Its non-breaking spaces stay, or the lines would break elsewhere until the end of the animation.
        const split = new SplitText(heading, { type: 'lines', mask: 'lines', linesClass: 'ln', reduceWhiteSpace: false });
        timeline.from(split.lines, { yPercent: 125, duration: 1.05, ease: 'expo.out', stagger: 0.08 }, 0);
        timeline.eventCallback('onComplete', () => split.revert());
      }
      const rest = all('.up', view);
      if (rest.length) timeline.from(rest, { y: 30, opacity: 0, duration: 0.85, ease: 'power3.out', stagger: 0.06, clearProps: 'all' }, 0.15);
      for (const el of all('[data-count]', view)) {
        const [end, count] = [Number(el.dataset.count), { v: 0 }];
        timeline.fromTo(count, { v: 0 }, { v: end, duration: 1.4, ease: 'power3.out', immediateRender: false, onUpdate: () => (el.textContent = Math.round(count.v).toLocaleString('en')) }, 0.3);
      }
      reveals[i] = timeline;
    }
    // A keyboard can reach a section before the scroll does: show its words and go there.
    document.addEventListener('focusin', (event) => {
      const target = event.target as HTMLElement;
      if (!target.matches(':focus-visible')) return;
      panels.forEach(({ section, view }, i) => {
        if (section === target || !section.contains(target)) return;
        reveals[i]?.progress(1);
        const over = overflow(view);
        if (Math.abs(view.getBoundingClientRect().top + over) > innerHeight * 0.05) lenis?.scrollTo(section, { offset: over, duration: 0.7, force: true });
      });
    });
  }

  /* ---------- Layout: figures in world units, from the size of the screen ---------- */
  let [W, H, phone, upright] = [0, 0, false, false];
  /** Where a pinned figure ends, in pixels from the top of the screen. */
  let ends: number[] = [];
  let figures: Figure[] = [];
  /** Size of one cell of the hero's building, in world units. 0 on pages without it. */
  let cell = 0;
  const perPixel = (): number => (2 * HALF) / H;
  const worldX = (x: number): number => (x - W / 2) * perPixel();
  const worldY = (y: number): number => (H / 2 - y) * perPixel();

  /** Pushes a stroke along the line of sight to its depth; from the front nothing moves. */
  const poseOf = (s: Stroke, c: Vec3, depth: number): Pose => {
    const [x, y] = [(s.x1 + s.x2) / 2 + c[0], (s.y1 + s.y2) / 2 + c[1]];
    const angle = Math.atan2(s.y2 - s.y1, s.x2 - s.x1);
    const z = s.z * depth;
    const f = (EYE - z) / EYE;
    const w = s.w * f;
    return {
      p: [x * f - c[0], y * f - c[1], z - w / 2],
      q: [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)],
      length: Math.hypot(s.x2 - s.x1, s.y2 - s.y1) * f,
      w,
      c1: slope(s.c1, angle),
      c2: slope(s.c2, angle),
    };
  };

  const drawnIn = (section: HTMLElement): HTMLElement | null => section.querySelector<HTMLElement>('.drawn');
  const pinnedTop = (section: HTMLElement): number => parseFloat(getComputedStyle(drawnIn(section) ?? section).top) || 0;

  /** A point of the building, from cells to world units around its middle. */
  const inBuilding = (v: Vec3): Vec3 => rotate(TILT, v).map((n) => n * cell) as Vec3;

  const layout = (): void => {
    W = root.clientWidth;
    H = canvas.clientHeight;
    high = ruler.offsetHeight;
    phone = W < PHONE;
    upright = phone && high > 480;
    panels.forEach(({ section, view }) => section.style.setProperty('--over', `${overflow(view)}px`));
    ends = panels.map(({ section, pinned }) => (upright && pinned ? pinnedTop(section) + (drawnIn(section)?.offsetHeight ?? 0) : 0));
    const u = perPixel();
    /** The box a section keeps for its figure: its flat drawing's own place, on screen once the section is. */
    const boxOf = ({ section, view, pinned }: Panel): { x: number; y: number; w: number; h: number } => {
      const box = section.querySelector(section.dataset.fig === 'plan' ? '.building' : phone ? '.narrow' : '.wide')?.getBoundingClientRect();
      const frame = view.getBoundingClientRect();
      if (!box) return { x: W / 2, y: H / 2, w: W, h: H };
      if (upright && pinned) return { x: box.left + box.width / 2, y: pinnedTop(section) + box.height / 2, w: box.width, h: box.height };
      return { x: box.left + box.width / 2, y: box.top - frame.top + box.height / 2, w: box.width, h: box.height };
    };

    /* `depth`: how far apart the beams stand from front to back. On phones it follows the size of
       the figure, or a small one would come apart when it is turned. */
    const fit = (panel: Panel): { center: Vec3; list: Stroke[]; depth: number } => {
      const { figure, view } = panel;
      const pad = parseFloat(getComputedStyle(view).paddingLeft);
      if (figure === 'rules') {
        // Five lines on the rows of the table, each in two halves.
        const rows = all('li', view);
        const offset = (el: HTMLElement): number => {
          let [y, node]: [number, HTMLElement | null] = [0, el];
          while (node && node !== view) {
            y += node.offsetTop;
            node = node.offsetParent as HTMLElement | null;
          }
          return y;
        };
        const lines = rows.map(offset);
        const end = rows[rows.length - 1];
        if (end) lines.push(offset(end) + end.offsetHeight);
        const middle = worldY(((lines[0] ?? 0) + (lines[lines.length - 1] ?? 0)) / 2);
        const thick = (phone ? 3 : 4) * u;
        return {
          center: [0, middle, 0],
          depth: phone ? 0.4 : 1,
          list: Array.from({ length: 10 }, (_, k): Stroke => {
            const y = worldY(lines[Math.min(k >> 1, lines.length - 1)] ?? 0) - middle;
            const [x1, x2] = k % 2 ? [W / 2 - 0.5, W - pad] : [pad, W / 2 + 0.5];
            return { x1: worldX(x1), x2: worldX(x2), y1: y, y2: y, w: thick, c1: 0, c2: 0, z: (k >> 1) % 2 ? 0.5 : -0.5 };
          }),
        };
      }
      const at = boxOf(panel);
      const list = strokes(figure, phone);
      const box = bounds(list);
      const scale = Math.min(at.w / box.w, at.h / box.h) * u;
      const [cx, cy] = [box.x + box.w / 2, box.y - box.h / 2];
      return {
        center: [worldX(at.x), worldY(at.y), 0],
        depth: phone ? Math.min(0.4, 0.1 * scale * Math.min(box.w, box.h)) : 1,
        list: list.map((s) => ({ ...s, x1: (s.x1 - cx) * scale, x2: (s.x2 - cx) * scale, y1: (s.y1 - cy) * scale, y2: (s.y2 - cy) * scale, w: s.w * scale })),
      };
    };

    /** The building where its flat drawing is. */
    const site = (panel: Panel): { center: Vec3; beams: Pose[] } => {
      const at = boxOf(panel);
      cell = Math.min(at.w / drawing.w, at.h / drawing.h) * u;
      const [x, y] = [worldX(at.x) - (drawing.x + drawing.w / 2) * cell, worldY(at.y) - (drawing.y - drawing.h / 2) * cell];
      // A small building stands closer to the wall, or its shadow would fall somewhere else.
      const back = clamp(5.2 - 6.5 * cell, 0, 3.4);
      const k = (EYE + back) / EYE;
      cell *= k;
      return {
        center: [x * k, y * k, -back],
        beams: blocks.slice(0, 10).map((block) => ({ p: inBuilding(block.at), q: TILT, length: BLOCK * cell, w: BLOCK * cell, c1: 0, c2: 0 })),
      };
    };

    figures = [];
    cell = 0;
    panels.forEach((panel, i) => {
      const previous = figures[i - 1];
      const flat = (): Pick<Figure, 'center' | 'beams'> => {
        const { center, list, depth } = fit(panel);
        return { center, beams: list.map((s) => poseOf(s, center, depth)) };
      };
      const next = panel.figure === 'plan' ? site(panel) : flat();
      // A beam looks the same turned half round: take the shorter way.
      if (previous) {
        next.beams.forEach((b, j) => {
          const half = mul(b.q, [0, 0, 1, 0]);
          const from = previous.beams[j]?.q ?? b.q;
          if (Math.abs(dot(from, half)) > Math.abs(dot(from, b.q)) + 0.001) {
            b.q = half;
            [b.c1, b.c2] = [b.c2, b.c1];
          }
        });
      }
      const heights = next.beams.map((b) => b.p[1]);
      const lowest = heights.map((_, j) => j).sort((j, k) => (heights[j] ?? 0) - (heights[k] ?? 0) || j - k);
      figures.push({ ...next, turns: heights.map((_, j) => lowest.indexOf(j)), low: Math.min(...heights), high: Math.max(...heights) });
    });
  };
  await breathe();
  layout();
  await breathe();

  /* ---------- Input: drag turns the figure, moving looks around it, crossing a beam rolls it ---------- */
  const pointer = { x: 0, y: 0, px: -1e4, py: -1e4 };
  const drag = { on: false, x: 0, y: 0, yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, vYaw: 0, vPitch: 0 };
  const rolls = Array.from({ length: 10 }, () => ({ v: 0, to: 0, over: false }));
  if (mouse && !calm) {
    addEventListener('pointermove', (e) => {
      pointer.x = (e.clientX / W) * 2 - 1;
      pointer.y = 1 - (e.clientY / innerHeight) * 2;
      pointer.px = e.clientX;
      pointer.py = e.clientY;
    }, { passive: true });
  }
  if (!calm) {
    for (const el of all('[data-grab]')) {
      el.addEventListener('pointerdown', (e) => {
        if (e.button || (e.target as Element).closest('a, button, p, h1, h2')) return;
        Object.assign(drag, { on: true, x: e.clientX, y: e.clientY });
        el.setPointerCapture(e.pointerId);
        el.classList.add('held');
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag.on) return;
        drag.toYaw = clamp(((e.clientX - drag.x) / W) * (phone ? 3 : 4.2), -2.6, 2.6);
        drag.toPitch = e.pointerType === 'mouse' ? clamp(((e.clientY - drag.y) / H) * 2.4, -1.1, 1.1) : 0;
      });
      const release = (): void => {
        Object.assign(drag, { on: false, toYaw: 0, toPitch: 0 });
        el.classList.remove('held');
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    }
  }
  let row = -1;
  all('[data-fig="rules"] li').forEach((li, i) => {
    li.addEventListener('pointerenter', () => (row = i));
    li.addEventListener('pointerleave', () => row === i && (row = -1));
  });

  /* ---------- Drawing ---------- */
  let gl: Renderer | null = null;
  /* Pixels per CSS pixel: as many as the graphics chip draws in time. The frame rate alone can't
     tell, since phones halve it to save their battery whatever the page draws. So a few frames
     are timed. The building fills more of the screen and finds its own balance. */
  const [bluntest, sharpest] = [phone ? 1.25 : 0.75, Math.min(devicePixelRatio || 1, phone ? 3 : 1.5)];
  const first = Math.min(sharpest, phone ? 2 : 1.5);
  const ratios = { beams: first, building: first };
  let sharpness: keyof typeof ratios = 'beams';
  /** Frames left to time, how long the quickest took, and how often each figure may be timed again. */
  let [toTime, quickest] = [0, Infinity];
  const checks = { beams: 4, building: 4 };
  const check = (): void => {
    if (calm || checks[sharpness]-- <= 0) return;
    [toTime, quickest] = [8, Infinity];
  };
  const size = (): void => {
    canvas.width = Math.round(W * ratios[sharpness]);
    canvas.height = Math.round(H * ratios[sharpness]);
  };
  let dirty = true;
  let resized = false;
  let timer = 0;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      // Only the browser's bars came or went.
      if (root.clientWidth === W && canvas.clientHeight === H && ruler.offsetHeight === high) return;
      if (root.clientWidth !== W) {
        reveals.forEach((timeline) => timeline?.progress(1));
        shown = [];
      }
      layout();
      resized = dirty = true;
    }, 80);
  });

  let shown: Shown[] = [];
  /** Plain content hides the whole stage. */
  let covered = false;
  /** The section the last frame left from, and the one whose beams wait below the screen. */
  let [left, sunk] = [0, -1];
  /** How far the beam furthest from its place still has to go. */
  let far = 0;
  /** How far each section's figure has moved with the page: when it is the next one, and when it is the last one. */
  let rides = panels.map(() => ({ landing: 0, leaving: 0 }));
  const heat = Array<number>(10).fill(0);
  const meters = Array.from({ length: 6 }, (_, i) => ({ v: 0.5 + r1(i) * 0.4, to: 0.5 + r1(i) * 0.4 }));
  const eye: [number, number] = [0, 0];
  const covers = all('[data-cover]');
  const tones = all('[data-tone]');
  const bars = all('[data-bar]');
  const tint = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const under = new Map<HTMLElement, HTMLElement>();
  const links = all<HTMLAnchorElement>('[data-bar] a[data-for]');
  let [time, position, spin, nextMeter, slowTime, slowFrames, current, before] = [0, 0, 0, 0, 0, 0, -1, performance.now()];
  /** 0 to 1: the building going up, on the home page's first screen only. */
  let intro = 1;
  /* On phones the small idle movements fade out a while after the last touch. Then nothing
     changes, nothing is drawn, and the battery rests. */
  let [stir, awake, seen] = [1, 0, ''];
  /** Everything the last drawn frame showed. */
  let drawn: number[] = [];
  let fresh = true;
  /** Per block, 0 to 1: how far the pointer has moved it. */
  const pushed = Array<number>(blocks.length).fill(0);
  let touched = -1;

  /** The block under the pointer, or -1. The ray is followed inside the building, where every block is upright. */
  const blockAt = (center: Vec3, world: Quat): number => {
    const back = inverse(mul(world, TILT));
    const inside = (v: Vec3): Vec3 => rotate(back, [v[0] - center[0], v[1] - center[1], v[2] - center[2]]).map((n) => n / cell) as Vec3;
    const start = inside([eye[0], eye[1], EYE]);
    const end = inside([worldX(pointer.px), worldY(pointer.py), 0]);
    let [found, nearest] = [-1, Infinity];
    blocks.forEach(({ at }, k) => {
      let [enter, leave] = [0, Infinity];
      for (const axis of [0, 1, 2] as const) {
        const way = end[axis] - start[axis] || 1e-9;
        // The last block goes home under the pointer: its whole way counts, or it would come straight back.
        const [near, far] = axis !== 2 ? [0, 0] : k === ACCENT && touched === k ? [0, WAIT] : [forward(k), forward(k)];
        const middle = at[axis] - start[axis];
        const [one, two] = [(middle + near - 0.5) / way, (middle + far + 0.5) / way];
        enter = Math.max(enter, Math.min(one, two));
        leave = Math.min(leave, Math.max(one, two));
      }
      if (enter < leave && enter < nearest) [found, nearest] = [k, enter];
    });
    return found;
  };
  /** How far a block stands in front of its place, in cells. The last one waits there, and goes home when touched. */
  const forward = (k: number): number => (k === ACCENT ? WAIT * (1 - (pushed[k] ?? 0)) : (pushed[k] ?? 0) * 0.42);
  const pace = (starts: number): number => clamp((intro - starts * 0.95) / 0.2);

  /** One block at this moment, before the building turns. `f`: how far the page is toward the next section. */
  const blockNow = (k: number, f: number): { p: Vec3; size: number } => {
    const { at, lands } = blocks[k] as (typeof blocks)[number];
    const t = pace(lands);
    const left = (1 - t) ** 3;
    const home = k === ACCENT ? 1 - smooth(0, 0.12, f) : 1;
    const idle = k === ACCENT && !calm ? Math.sin(time * 1.3) * 0.07 * stir * (1 - (pushed[k] ?? 0)) * home : 0;
    const p: Vec3 = [at[0], at[1] + (k === ACCENT ? 0 : left * 1.7), at[2] + forward(k) * home + idle + (k === ACCENT ? left * 2.4 : 0)];
    return { p: inBuilding(p), size: BLOCK * cell * smooth(0, 0.4, t) };
  };

  /** Everything in the building that isn't one of the ten beams, and what shades what. */
  const around = (f: number, turned: Quat, center: Vec3, color: Vec3, ten: Beam[]): Extra => {
    const q = mul(turned, TILT);
    const put = (v: Vec3): Vec3 => {
      const p = rotate(turned, v);
      return [p[0] + center[0], p[1] + center[1], p[2] + center[2]];
    };
    const thin = WIRE * cell * (1 - smooth(0.03, 0.26, f));
    const wire = ({ a, b }: Pick<Wire, 'a' | 'b'>, w: number): Beam => {
      const along = a[0] !== b[0] ? ([0, 0, 0, 1] as Quat) : a[1] !== b[1] ? turn([0, 0, 1], Math.PI / 2) : turn([0, 1, 0], Math.PI / 2);
      return { p: put(inBuilding(mix3(a, b, 0.5))), q: mul(q, along), length: (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + WIRE) * cell, w, c1: 0, c2: 0, color };
    };
    const others = blocks.slice(10).flatMap((_, n) => {
      const { p, size } = blockNow(n + 10, f);
      const begin = 0.04 + r1(n % 10) * 0.12;
      const w = size * (1 - smooth(begin, begin + 0.22, f));
      return w > 0.004 ? [{ k: n + 10, beam: { p: put(p), q, length: w, w, c1: 0, c2: 0, color } satisfies Beam }] : [];
    });
    /* Blocks at rest beside each other shade as one long beam: a quarter of the work. */
    const bodies: Beam[] = [];
    const part: number[] = [];
    const seen = [...ten.map((beam, k) => ({ k, beam })), ...others];
    const resting = (k: number): boolean => k !== ACCENT && f <= 0.04 && pace(blocks[k]?.lands ?? 1) === 1 && (pushed[k] ?? 0) < 0.01;
    const byPlace = new Map(seen.map(({ k }, i) => [resting(k) ? `${blocks[k]?.at}` : `${k}`, i]));
    seen.forEach(({ k, beam }, i) => {
      if (part[i] !== undefined) return;
      const at = blocks[k]?.at;
      const next = (step: number): number | undefined => at && byPlace.get(`${[at[0] + step, at[1], at[2]]}`);
      if (!resting(k) || !at) {
        part[i] = bodies.push(beam) - 1;
        return;
      }
      let [left, right] = [0, 0];
      while (next(left - 1) !== undefined) left--;
      while (next(right + 1) !== undefined) right++;
      const [one, two] = [seen[next(left) ?? i]?.beam ?? beam, seen[next(right) ?? i]?.beam ?? beam];
      const body = bodies.push({ ...beam, p: mix3(one.p, two.p, 0.5), length: beam.length + (right - left) * cell }) - 1;
      for (let step = left; step <= right; step++) part[next(step) ?? i] = body;
    });
    return {
      blocks: others.map(({ beam }) => beam),
      bodies,
      part,
      wires: (thin > 0.0005 ? wires : []).flatMap((one) => {
        const gone = one.covered === null ? 0 : smooth(0.5, 1, pace(one.covered));
        return gone < 1 ? [wire(one, thin * (1 - gone))] : [];
      }),
      lines: thin > 0.0005 ? lines.map((one) => wire(one, thin)) : [],
    };
  };

  const progress = (tops: number[]): number => tops.reduce((sum, top, i) => (i ? sum + clamp((high - top) / high) : sum), 0);
  /** What lies at this height of the screen. */
  const toneAt = (y: number): HTMLElement | null => {
    let found: HTMLElement | null = null;
    for (const el of tones) {
      const box = el.getBoundingClientRect();
      if (box.top <= y && box.bottom > y) found = el;
    }
    return found;
  };

  const frame = (): void => {
    const now = performance.now();
    const elapsed = (now - before) / 1000;
    const dt = Math.min(0.05, elapsed);
    before = now;
    time += dt;

    const tops = panels.map(({ section }) => section.getBoundingClientRect().top);
    const goal = progress(tops);
    const was = position;
    const scrolled = `${tops[0]} ${tops[last]} ${innerHeight}`;
    if (mouse || seen !== scrolled || drag.on || intro < 1) awake = time;
    seen = scrolled;
    stir = damp(stir, time - awake < 3 ? 1 : 0, 1.5, dt);
    position = calm ? Math.round(goal) : Math.abs(goal - position) > 2.5 ? goal : damp(position, goal, 9, dt);
    // Nothing of the figure is on screen, so nothing has to change gradually.
    if (sunk >= 0 && goal <= sunk) position = goal;

    /* The page around the beams */
    const near = clamp(Math.round(goal), 0, last);
    if (near !== current) {
      current = near;
      const { section } = panels[near] as Panel;
      links.forEach((link) => (link.dataset.for?.split(' ').includes(section.dataset.nav || '-') ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
    }
    bars.forEach((bar) => {
      const behind = toneAt(bar.dataset.bar === 'bottom' ? innerHeight - 28 : 36);
      if (!behind || under.get(bar) === behind) return;
      under.set(bar, behind);
      bar.dataset.on = behind.dataset.tone;
      // Its words scroll all the way up, under the bar.
      bar.toggleAttribute('data-solid', behind.hasAttribute('data-solid') || panels.some(({ section, view, away }, i) => section === behind && (away || (i === last && overflow(view) > 0))));
      const colour = getComputedStyle(behind).getPropertyValue('--room') || getComputedStyle(root).getPropertyValue('--bg');
      bar.style.setProperty('--under', colour);
      // The browser paints around the page: above it, and below it on phones.
      if (bar.dataset.bar === 'bottom') document.body.style.backgroundColor = colour;
      else tint?.setAttribute('content', colour.trim());
    });
    reveals.forEach((timeline, i) => {
      if (timeline && goal > i - (i === last ? 0.22 : 0.42)) {
        timeline.play();
        reveals[i] = null;
      }
    });
    panels.forEach(({ view, away, inside, words }, i) => {
      if (i === last || away) return;
      const end = ends[i] ?? 0;
      if (words && Math.abs(goal - i) < 1.6) {
        // Under a pinned figure the words fade out line by line.
        const cut = end ? Math.round(end - words.getBoundingClientRect().top) : -99;
        const mask = cut > -22 ? `linear-gradient(transparent ${cut}px, #000 ${cut + 22}px)` : '';
        if (words.dataset.cut !== mask) words.style.maskImage = words.dataset.cut = mask;
      }
      if (end) {
        view.style.opacity = view.style.pointerEvents = '';
        return;
      }
      // The first words stand beside the building: gone before its beams fly past them.
      let opacity = 1 - (i ? smooth(0.06, 0.46, goal - i) : smooth(0.04, 0.24, goal));
      // Words inside the loop wait until it has closed around them.
      if (inside && !phone) opacity *= (goal < i ? smooth(0.7, 0.96, goal - i + 1) : 1) * (1 - smooth(0.4, 2, far));
      const text = opacity === 1 ? '' : opacity.toFixed(3);
      if (view.style.opacity !== text) {
        view.style.opacity = text;
        view.style.pointerEvents = opacity < 0.3 ? 'none' : '';
      }
    });

    if (!gl) return;
    if (covers.some((el) => el.getBoundingClientRect().top <= 0 && el.getBoundingClientRect().bottom >= innerHeight)) {
      covered = true;
      return;
    }
    // Nobody saw the beams while they were covered: they start from where they should be.
    if (covered) [covered, position, shown] = [false, goal, []];
    // Beams move with content that scrolls: all the way, or just to the end of a tall section.
    const shift = panels.map(({ away, view }, k) => ends[k] ? 0 : clamp(-view.getBoundingClientRect().top, 0, away ? Infinity : overflow(view)) * perPixel());
    if (calm && !dirty && position === was && shift.every((s) => s === 0)) return;
    dirty = false;
    // Whoever scrolls on right away doesn't wait for it.
    if (intro < 1) intro = Math.min(1, intro + (dt / 3.2) * (1 + 14 * position));

    /* Which two figures, and how far between them */
    const i = clamp(Math.floor(position), 0, Math.max(0, last - 1));
    const f = last ? position - i : 0;
    const a = panels[i] as Panel;
    const b = panels[Math.min(last, i + 1)] as Panel;
    const from = figures[i] as Figure;
    const to = figures[Math.min(last, i + 1)] as Figure;
    /** 1 while a figure is in place, 0 once it is well on its way. */
    const weight = (name: FigureName): number => clamp(1 - (a.figure === name ? f : b.figure === name ? 1 - f : 1) * 2.2);
    const previous = rides;
    const gone = panels.map(({ away }, k) => away && (figures[k] as Figure).center[1] + (shift[k] ?? 0) + (figures[k] as Figure).low > HALF + 0.5);
    rides = panels.map(({ figure }, k) => {
      const { center, high } = figures[k] as Figure;
      const own = shift[k] ?? 0;
      return {
        // Lines are laid on the rows of a table while it is still rising.
        landing: own - (figure === 'rules' || gone[k - 1] ? Math.max(0, tops[k] ?? 0) * perPixel() : 0),
        // After plain content the beams have left through the top. They come back from below the
        // screen to the next section as it rises, so they never cross the text being read. On
        // upright phones the figure is above the words, so they slide in beside it instead.
        leaving: gone[k] ? -HALF - high - 1.5 - center[1] : own,
      };
    });
    const next = Math.min(last, i + 1);
    /** Where the two figures stand now: each beam leaves one for the other when its turn comes. */
    const aside = Boolean(gone[i]) && upright;
    const beside = rides[i];
    if (aside && beside) beside.leaving = to.center[1] + (rides[next]?.landing ?? 0) - from.center[1];
    const leaving: Vec3 = [from.center[0] + (aside ? (3.2 * HALF * W) / H : 0), from.center[1] + (rides[i]?.leaving ?? 0), from.center[2]];
    const landing: Vec3 = [to.center[0], to.center[1] + (rides[next]?.landing ?? 0), to.center[2]];
    /** How far the page has carried them since the last frame. */
    const carried = [(rides[i]?.leaving ?? 0) - (previous[i]?.leaving ?? 0), (rides[next]?.landing ?? 0) - (previous[next]?.landing ?? 0)] as const;

    const sinking = Boolean(gone[i]) && sunk !== i && left <= i;
    // Scrolling back up to that content, they wait above the screen where they left it, and come down with the page.
    const returning = !gone[i] && sunk === i;
    sunk = gone[i] ? i : -1;
    left = i;

    /* Drag: follow the hand, then spring back */
    if (drag.on) {
      drag.yaw = damp(drag.yaw, drag.toYaw, 14, dt);
      drag.pitch = damp(drag.pitch, drag.toPitch, 14, dt);
      drag.vYaw = drag.vPitch = 0;
    } else {
      drag.vYaw += (-drag.yaw * 70 - drag.vYaw * 9) * dt;
      drag.vPitch += (-drag.pitch * 70 - drag.vPitch * 9) * dt;
      drag.yaw += drag.vYaw * dt;
      drag.pitch += drag.vPitch * dt;
    }
    const ringing = weight('ring');
    // The loop turns while it is whole, and is back in place before its beams leave.
    if (ringing > 0.78 && !calm) spin += dt * 0.32;
    else spin = damp(spin, Math.round(spin / FULL) * FULL, 6, dt);
    const spun = spin - Math.round(spin / FULL) * FULL;
    const opening = Math.sin(smooth(0.12, 1, intro) * Math.PI) * -0.5 * weight('plan');
    const world = mul(turn([0, 1, 0], drag.yaw + opening), turn([1, 0, 0], drag.pitch));
    const building = a.figure === 'plan' && f < 0.5;
    if (sharpness !== (building ? 'building' : 'beams')) {
      sharpness = building ? 'building' : 'beams';
      resized = true;
      slowTime = slowFrames = 0;
      check();
    }
    // Resizing empties the canvas, so it happens right before drawing, never after.
    if (resized) {
      size();
      fresh = true;
    }
    resized = false;
    if (building) {
      touched = mouse && !calm && !drag.on && intro === 1 && f < 0.04 ? blockAt(leaving, world) : -1;
      pushed.forEach((v, k) => (pushed[k] = damp(v, k === touched && blocks[k]?.free ? 1 : 0, k === touched ? 11 : 5, dt)));
    }
    const start = building
      ? from.beams.map((beam, j): Pose => {
          const { p, size } = blockNow(j, f);
          return { ...beam, p, length: size, w: size };
        })
      : from.beams;

    if (time > nextMeter) {
      nextMeter = time + 1.5;
      meters.forEach((m) => (m.to = 0.34 + Math.random() * 0.62));
    }
    meters.forEach((m) => (m.v = calm ? m.to : damp(m.v, m.to, 5, dt)));

    const ruled = weight('rules');
    let furthest = 0;
    const beams: Beam[] = start.map((A, j) => {
      const B = to.beams[j] as Pose;
      /* Each beam lifts off in turn, tilts on its way, and settles with a small overshoot. */
      const raw = last ? clamp((f - 0.08 - (to.turns[j] ?? 0) * 0.05) / 0.38) : 0;
      const eased = easeInOut(raw);
      const s = eased + Math.sin(clamp((raw - 0.62) / 0.38) * Math.PI) * 0.035;
      const flight = Math.sin(eased * Math.PI);
      const at = mix3(leaving, landing, s);
      at[1] += flight * 0.7;
      at[2] += flight * 3.4;
      let p = mix3(A.p, B.p, s);
      let q = mul(slerp(A.q, B.q, s), turn([1, 0, 0], flight * 0.7));
      let length = mix(A.length, B.length, s);
      let w = mix(A.w, B.w, s);

      const live = weight('rack');
      const meter = meters[j - 3];
      if (live > 0 && meter) {
        // The server's meters grow from the left.
        const whole = length;
        length *= mix(1, meter.v, live);
        const along = rotate(q, [1, 0, 0]);
        const side = along[0] > 0 ? 1 : -1;
        p = p.map((v, k) => v - ((along[k] ?? 0) * side * (whole - length)) / 2) as Vec3;
      }
      // The beam on the crane's cable swings a little.
      if (!calm && j === ACCENT) q = mul(turn([0, 0, 1], Math.sin(time * 1.1) * 0.045 * stir * weight('crane')), q);
      heat[j] = damp(heat[j] ?? 0, ruled > 0.5 && row >= 0 && (j >> 1 === row || j >> 1 === row + 1) ? 1 : 0, 12, dt);
      const hot = heat[j] ?? 0;
      w *= 1 + hot * 1.6;

      const own = a.figure === 'ring' ? 1 - s : b.figure === 'ring' ? s : 0;
      if (own) {
        // Beams at different depths turn around the line of sight, or the loop would come apart.
        const hub = (a.figure === 'ring' ? from : to).center;
        const along = -(p[2] + w / 2) / EYE;
        const [x, y] = [hub[0] * along, hub[1] * along];
        const spinning = turn([0, 0, 1], spun * own);
        p = rotate(spinning, [p[0] - x, p[1] - y, p[2]]);
        p = [p[0] + x, p[1] + y, p[2]];
        q = mul(spinning, q);
      }
      const color = mix3(mix3(a.beam, b.beam, s), mix3(a.accent, b.accent, s), Math.max(j === ACCENT ? 1 - ruled : 0, hot));

      /* The beam follows at its own speed. What the page carries, it carries at once. */
      const goal: Vec3 = [p[0] + at[0], p[1] + at[1], p[2] + at[2]];
      const [c1, c2] = [mix(A.c1, B.c1, s), mix(A.c2, B.c2, s)];
      const one = (shown[j] ??= { p: goal, speed: [0, 0, 0], q, length, w, c1, c2, color });
      if (calm || intro < 1) Object.assign(one, { p: goal, q, length, w, c1, c2, color });
      else {
        if (returning) Object.assign(one, { speed: [0, 0, 0], q, length, w, c1, c2, color });
        const start: Vec3 = sinking || returning ? [A.p[0] + leaving[0], A.p[1] + leaving[1], A.p[2] + leaving[2]] : [one.p[0], one.p[1] + mix(...carried, clamp(s)), one.p[2]];
        // The longer the way, the faster, within reason: everything arrives in about a second.
        const way = Math.hypot(goal[0] - start[0], goal[1] - start[1]);
        one.p = follow(start, goal, one.speed, 0.16, phone ? 4.5 + way * 0.5 : 6 + way * 0.8, dt);
        const angle = 2 * Math.acos(Math.min(1, Math.abs(dot(one.q, q))));
        one.q = slerp(one.q, q, Math.min(1 - Math.exp(-10 * dt), (3 * dt) / (angle || 1)));
        const near = 1 - Math.exp(-8 * dt);
        one.length = mix(one.length, length, near);
        one.w = mix(one.w, w, near);
        one.c1 = mix(one.c1, c1, near);
        one.c2 = mix(one.c2, c2, near);
        one.color = mix3(one.color, color, near);
      }
      furthest = Math.max(furthest, Math.hypot(goal[0] - one.p[0], goal[1] - one.p[1]));
      // Turning the figure by hand is on top of that, and immediate.
      const held = rotate(world, p);
      q = mul(world, one.q);
      const roll = rolls[j];
      if (roll) {
        roll.v = damp(roll.v, roll.to, 5.5, dt);
        q = mul(q, turn([1, 0, 0], roll.v));
      }
      return { ...one, p: [one.p[0] + held[0] - p[0], one.p[1] + held[1] - p[1], one.p[2] + held[2] - p[2]], q };
    });
    far = furthest;

    if (mouse && !calm && !drag.on && intro === 1 && ruled === 0 && weight('plan') === 0) {
      beams.forEach((beam, j) => {
        const half = rotate(beam.q, [beam.length / 2, 0, 0]);
        const project = (side: number): [number, number, number] => {
          const k = EYE / (EYE - beam.p[2] - side * half[2]) / perPixel();
          return [(beam.p[0] + side * half[0]) * k + W / 2, H / 2 - (beam.p[1] + side * half[1]) * k, k];
        };
        const [u, v] = [project(-1), project(1)];
        const [dx, dy] = [v[0] - u[0], v[1] - u[1]];
        const n = clamp(((pointer.px - u[0]) * dx + (pointer.py - u[1]) * dy) / (dx * dx + dy * dy + 1e-6));
        const over = Math.hypot(pointer.px - u[0] - dx * n, pointer.py - u[1] - dy * n) < (beam.w * u[2]) / 2;
        const roll = rolls[j];
        if (!roll) return;
        if (over && !roll.over && far < 0.3) roll.to += FULL;
        roll.over = over;
      });
    }

    const look = calm ? 0 : (1 - ruled) * intro * stir;
    eye[0] = damp(eye[0], (pointer.x * 1.9 + Math.sin(time * 0.5) * 0.3) * look, 3.2, dt);
    eye[1] = damp(eye[1], (pointer.y * 1.1 + Math.cos(time * 0.37) * 0.25) * look, 3.2, dt);

    /* The sun crosses the page once; the paint changes exactly at the edge of the incoming section */
    const day = last > 1 ? position / last : 0.3;
    // Softer where shadows fall behind dark words: on the light walls of phones, and inside the loop.
    const pale = phone ? 0.25 + 0.25 * mix(a.room.ink ? 1 : 0, b.room.ink ? 1 : 0, f) : 0.7 * ringing;
    const center = mix3(leaving, landing, easeInOut(f));
    let above = 0;
    tops.forEach((top, k) => k && top <= 0 && (above = k));
    const below = Math.min(last, above + 1);
    const view: View = {
      light: unit([mix(-0.42, 0.42, day), 0.46 - 0.1 * Math.abs(day - 0.5), 1]),
      above: (panels[above] as Panel).paint,
      below: (panels[below] as Panel).paint,
      edge: below === above ? 0 : clamp(1 - Math.max(0, tops[below] ?? 0) / H),
      center: [center[0] * 0.5, center[1] * 0.4 + 0.6],
      eye,
      shadow: (1 - Math.max(0.72 * ruled, pale)) * (intro < 1 ? easeInOut(clamp(intro * 3)) : 1),
      solid: building ? 1 - smooth(0.05, 0.4, f) : 0,
    };
    const shows = [above, below, view.edge, view.shadow, view.solid, ...view.light, ...view.center, ...eye, intro, position, drag.yaw, drag.pitch, ...pushed];
    for (const { p, q, length, w, c1, c2, color } of beams) shows.push(...p, ...q, length, w, c1, c2, ...color);
    if (!toTime && !fresh && shows.length === drawn.length && shows.every((v, k) => Math.abs(v - (drawn[k] ?? 0)) < 0.0003)) return;
    [drawn, fresh] = [shows, false];
    const begun = performance.now();
    gl.draw(beams, view, building ? around(f, world, leaving, a.beam, beams) : undefined);

    /* Slow graphics: fewer pixels rather than fewer frames */
    if (toTime && intro === 1) {
      gl.finish();
      // The first ones also wait for whatever was drawn before them.
      if (--toTime < 5) quickest = Math.min(quickest, performance.now() - begun);
      if (!toTime) {
        const ratio = clamp(ratios[sharpness] * Math.sqrt(9 / Math.max(1, quickest)), bluntest, sharpest);
        if (Math.abs(ratio / ratios[sharpness] - 1) > 0.08) {
          ratios[sharpness] = ratio;
          resized = true;
        }
      }
    } else if (!calm && elapsed < 0.2) {
      slowTime += elapsed;
      if (++slowFrames === 50) {
        if (slowTime / 50 > 0.0225) check();
        slowTime = slowFrames = 0;
      }
    }
  };

  position = progress(panels.map(({ section }) => section.getBoundingClientRect().top));
  gsap.ticker.add(frame);
  frame();

  gl = await createRenderer(canvas);
  if (!gl) {
    root.classList.add('flat');
    return;
  }
  layout();
  size();
  await breathe();
  if (!calm && panels[0]?.figure === 'plan' && scrollY < innerHeight * 0.3) intro = 0;
  before = performance.now();
  check();
  frame();
  root.classList.add('gl');
  // Phones take the graphics chip away from pages in the background. Until it is back, the flat figures show.
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    gl = null;
    root.classList.remove('gl');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    void createRenderer(canvas).then((again) => {
      gl = again;
      if (!gl) return;
      [resized, shown] = [true, []];
      frame();
      root.classList.add('gl');
    });
  });
}
