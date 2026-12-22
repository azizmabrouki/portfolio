/**
 * The colours of the site: one painted room per subject. They come from La Muralla Roja, a
 * building made of blocks and stairs: brick, pink, sky and indigo. The stage lights `paint`;
 * `flat` is the same wall as it looks once lit, used by the page itself before (or without) 3D.
 */
export interface Room {
  paint: string;
  flat: string;
  /** The seventh beam. */
  accent: string;
  /** The other nine. */
  beam: string;
  /** A light wall: the words are in ink. */
  ink?: boolean;
}

/** Beams: bone on dark walls, a little brighter on light ones, ink on paper. */
const [bone, white, ink] = ['#f4efe6', '#fffaf0', '#1d1a17'];

export const rooms = {
  brick: { paint: '#b0382c', flat: '#ba3e32', accent: '#7cc3ee', beam: bone },
  indigo: { paint: '#333279', flat: '#383785', accent: '#f58f84', beam: bone },
  pink: { paint: '#e8968a', flat: '#efa398', accent: '#a52f25', beam: white, ink: true },
  sky: { paint: '#79b2d8', flat: '#84bce0', accent: '#b0382c', beam: white, ink: true },
  wine: { paint: '#6b1d2c', flat: '#742131', accent: '#f58f84', beam: bone },
  paper: { paint: '#ecdccd', flat: '#f7e9db', accent: '#b0382c', beam: ink, ink: true },
} satisfies Record<string, Room>;

export type RoomName = keyof typeof rooms;
