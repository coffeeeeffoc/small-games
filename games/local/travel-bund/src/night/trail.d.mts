// Renderer-facing surface of the deterministic, self-contained Node / WebGL rules.
import type { P, Point, Way } from './street.ts';
type Anchor = Point & { id: string };
type Obstacle = Point & { r: number };
type Segment = Pick<Way, 'a' | 'b' | 'length' | 'dx' | 'dz'>;
export const stairRails: number[];
export const flights: { z: number; half: number; start: number; end: number }[];
export const eye: number, top: number;
export const towers: Record<string, P>;
export const nodes: Record<string, Anchor>;
export const paths: Way[];
export const streets: [string, number, number, number, number, number][];
export const junctions: [string, number, number, number, number, number][];
export const fixtures: (Obstacle & { kind: string })[];
export const trees: Obstacle[],
  streetLights: Obstacle[],
  parkLights: Obstacle[],
  lamps: Obstacle[],
  seats: Obstacle[];
export const bank: Point[], southQuay: Point[], northQuay: Point[], zhongshan: Point[];
export function between(a: Point, b: Point, f: number): Point;
export function clamp(n: number, lo: number, hi: number): number;
export function mix(a: number, b: number, f: number): number;
export function route(from: string | Point, to: string | Point): Point[];
export function pathLength(path: Point[]): number;
export function projection<T extends Segment>(
  p: Point,
  e: T,
): { foot: Point; t: number; edge: T; d: number };
export function along(
  path: Point[],
  metres: number,
  lateral?: number,
  walking?: boolean,
): Point & { yaw: number };
export function distance(a: Point, b: Point): number;
export function atZ(line: Point[], z: number): number;
export function shore(z: number): number;
export function lip(z: number): number;
export function streetGrade(z: number): number;
export function height(p: Point): number;
export function constrain(p: Point): Point;
export function ferry(t: number, lane?: number): P;
