/** The little vector and rotation maths the stage needs. Rotations are quaternions, [x, y, z, w]. */
export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];

export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Moves toward a target at the same speed on every screen, whatever its frame rate. */
export const damp = (a: number, b: number, rate: number, dt: number): number => mix(a, b, 1 - Math.exp(-rate * dt));

/** Follows a moving target smoothly, never faster than `limit`. Changes `speed`, which the caller keeps. */
export const follow = (at: Vec3, to: Vec3, speed: Vec3, time: number, limit: number, dt: number): Vec3 => {
  const omega = 2 / time;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x ** 3);
  const gap: Vec3 = [at[0] - to[0], at[1] - to[1], at[2] - to[2]];
  const short = Math.min(1, (limit * time) / (Math.hypot(...gap) || 1));
  return at.map((v, k) => {
    const change = (gap[k] ?? 0) * short;
    const pull = ((speed[k] ?? 0) + omega * change) * dt;
    speed[k] = ((speed[k] ?? 0) - omega * pull) * decay;
    return v - change + (change + pull) * decay;
  }) as Vec3;
};

export const mul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const inverse = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
export const turn = (axis: Vec3, angle: number): Quat => {
  const s = Math.sin(angle / 2) / Math.hypot(...axis);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
export const rotate = (q: Quat, v: Vec3): Vec3 => {
  const p = mul(mul(q, [v[0], v[1], v[2], 0]), inverse(q));
  return [p[0], p[1], p[2]];
};
export const dot = (a: Quat, b: Quat): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
export const slerp = (a: Quat, to: Quat, t: number): Quat => {
  let d = dot(a, to);
  const b: Quat = d < 0 ? [-to[0], -to[1], -to[2], -to[3]] : to;
  d = Math.abs(d);
  let [x, y] = [1 - t, t];
  if (d < 0.9995) {
    const o = Math.acos(d);
    x = Math.sin((1 - t) * o) / Math.sin(o);
    y = Math.sin(t * o) / Math.sin(o);
  }
  const q: Quat = [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y, a[3] * x + b[3] * y];
  const n = Math.hypot(...q);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};
export const unit = (v: Vec3): Vec3 => {
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};

/** Lets the browser answer the visitor between two pieces of start-up work. */
export const breathe = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

/** '#b0382c' in linear light, which is what the renderer mixes. */
export const linear = (hex: string): Vec3 => {
  const channel = (i: number): number => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [channel(1), channel(3), channel(5)];
};
