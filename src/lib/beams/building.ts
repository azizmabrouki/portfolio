/**
 * The hero: a building that is a drawing on the left and solid on the right. The page shows
 * it as a flat SVG (components/beams/Building.astro) and the stage builds it in 3D; both
 * read the cells below, so they always match.
 *
 * Units are cells. x goes right, y up, and z toward the viewer before the building is tilted.
 * Ten of its blocks are the ten beams of the next section, waiting.
 */
import { ACCENT } from './figures';
import { mul, rotate, turn, type Quat, type Vec3 } from './math';

/** Floors per column, front row and back row. */
const FLOORS = [
  [3, 4, 4, 5, 5, 3, 4, 2],
  [2, 3, 4, 4, 5, 4, 3, 2],
];
/** Per floor, the first column that is already built. The back row is one ahead. */
const BUILT_FROM = [4, 3, 4, 3, 5];
const COLUMNS = 8;
const MIDDLE = 2.35;
/** The block on its way in: column, floor. */
const LAST = [4, 2] as const;
/** The blocks that become the next section's beams; the last block takes the accent's place. */
const TEN = ['4,0', '6,0', '7,0', '3,1', '5,1', '7,1', LAST.join(), '6,2', '3,3', '4,3'];

export const BLOCK = 0.945;
export const WIRE = 0.045;
/** How far in front of its place the last block waits. */
export const WAIT = 1.55;
/** Seen from the front right, a little from above. */
export const TILT: Quat = mul(turn([1, 0, 0], 0.421), turn([0, 1, 0], -0.528));

export interface Block {
  at: Vec3;
  /** 0 to 1: when it lands while the building goes up. */
  lands: number;
  /** Nothing solid stands in front of it, so it can move forward. */
  free: boolean;
}
export interface Wire {
  a: Vec3;
  b: Vec3;
  /** When the last block around it lands, or null if a cell beside it stays a drawing. */
  covered: number | null;
}

const exists = (x: number, row: number, floor: number): boolean => floor >= 0 && floor < (FLOORS[row]?.[x] ?? 0);
const isLast = (x: number, row: number, floor: number): boolean => row === 0 && x === LAST[0] && floor === LAST[1];
const isBuilt = (x: number, row: number, floor: number): boolean =>
  exists(x, row, floor) && !isLast(x, row, floor) && x >= (BUILT_FROM[floor] ?? COLUMNS) - row;
const point = (x: number, row: number, floor: number): Vec3 => [x - COLUMNS / 2, floor - MIDDLE, 1 - row];
/** From the ground up and from the built side to the drawn one. */
const landing = (x: number, row: number, floor: number): number => ((COLUMNS - 1 - x) * 0.55 + floor * 1.1 + (1 - row) * 0.5) / 10.6;

export const { blocks, wires } = (() => {
  const named = new Map<string, Block>();
  const edges = new Map<string, Wire & { open: boolean; last: number }>();
  FLOORS.forEach((columns, row) =>
    columns.forEach((floors, x) => {
      for (let floor = 0; floor < floors; floor++) {
        const last = isLast(x, row, floor);
        const built = isBuilt(x, row, floor);
        const [px, py, pz] = point(x, row, floor);
        if (built || last) {
          named.set(row ? `back ${x},${floor}` : `${x},${floor}`, {
            at: [px + 0.5, py + 0.5, pz - 0.5],
            lands: last ? 0.78 : landing(x, row, floor),
            free: !row || !isBuilt(x, 0, floor),
          });
        }
        const edge = (a: Vec3, b: Vec3): void => {
          const key = `${a}|${b}`;
          const known = edges.get(key) ?? { a, b, covered: null, open: false, last: 0 };
          known.open ||= !built;
          known.last = Math.max(known.last, landing(x, row, floor));
          edges.set(key, known);
        };
        for (const i of [0, 1]) {
          for (const j of [0, 1]) {
            edge([px, py + i, pz - j], [px + 1, py + i, pz - j]);
            edge([px + i, py, pz - j], [px + i, py + 1, pz - j]);
            edge([px + i, py + j, pz - 1], [px + i, py + j, pz]);
          }
        }
      }
    }),
  );
  const ten = TEN.map((name) => named.get(name) as Block);
  return {
    /** The ten that stay come first. */
    blocks: [...ten, ...[...named.values()].filter((block) => !ten.includes(block))],
    wires: [...edges.values()].map(({ a, b, open, last }): Wire => ({ a, b, covered: open ? null : last })),
  };
})();

/** The wires that stay in the grid nearest the wall, joined into long lines: enough for their shadow. */
export const lines: { a: Vec3; b: Vec3 }[] = (() => {
  const joined: { a: Vec3; b: Vec3 }[] = [];
  for (const axis of [0, 1] as const) {
    const left = wires.filter(({ a, b, covered }) => covered === null && a[axis] !== b[axis] && a[2] === -1).sort((p, q) => p.a[axis] - q.a[axis]);
    for (const { a, b } of left) {
      const before = joined.find((line) => line.b.every((v, i) => Math.abs(v - a[i as 0 | 1 | 2]) < 1e-6) && line.a[axis] !== line.b[axis]);
      if (before) before.b = b;
      else joined.push({ a, b });
    }
  }
  return joined;
})();

/* ---------- The flat drawing ---------- */
/** Where the building usually stands from the middle of a wide screen, so that the drawing and the 3D line up. */
const [EYE, SIZE, ASIDE] = [17, 0.8, 1.9];
export const project = (v: Vec3): [number, number] => {
  const [x, y, z] = rotate(TILT, v);
  const k = EYE / (EYE - z * SIZE);
  return [((x * SIZE + ASIDE) * k - ASIDE) / SIZE, y * k];
};

/** The drawing's box, y up, with the last block still waiting in front. */
export const frame = (() => {
  const points = [...wires.flatMap(({ a, b }) => [a, b]), ...(blocks[ACCENT] ? [blocks[ACCENT].at] : [])].map(project);
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [x, y] = [Math.min(...xs) - 0.05, Math.max(...ys) + 0.05];
  return { x, y, w: Math.max(...xs) + 0.05 - x, h: y - Math.min(...ys) + 0.05 };
})();

export interface Face {
  points: [number, number][];
  side: 'top' | 'front' | 'right';
  accent: boolean;
}

/** The faces of the blocks that can be seen, back to front. */
export const faces: Face[] = (() => {
  const h = BLOCK / 2;
  const depth = (v: Vec3): number => rotate(TILT, v)[2];
  return blocks
    .map((block, i) => ({ at: (i === ACCENT ? [block.at[0], block.at[1], block.at[2] + WAIT] : block.at) as Vec3, accent: i === ACCENT }))
    .sort((p, q) => depth(p.at) - depth(q.at))
    .flatMap(({ at: [x, y, z], accent }) => {
      const face = (side: Face['side'], corners: Vec3[]): Face => ({ side, accent, points: corners.map(project) });
      const covered = (dx: number, dy: number): boolean =>
        !accent && blocks.some((b, i) => i !== ACCENT && b.at[0] === x + dx && b.at[1] === y + dy && b.at[2] === z);
      return [
        ...(covered(0, 1) ? [] : [face('top', [[x - h, y + h, z + h], [x + h, y + h, z + h], [x + h, y + h, z - h], [x - h, y + h, z - h]])]),
        ...(covered(1, 0) ? [] : [face('right', [[x + h, y + h, z + h], [x + h, y + h, z - h], [x + h, y - h, z - h], [x + h, y - h, z + h]])]),
        face('front', [[x - h, y + h, z + h], [x + h, y + h, z + h], [x + h, y - h, z + h], [x - h, y - h, z + h]]),
      ];
    });
})();
