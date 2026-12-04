import type { Movie } from '../models/movie.model';

export const WEIGHTS = {
  films: 0.35,
  genres: 0.25,
  actors: 0.2,
  years: 0.1,
  directors: 0.1,
} as const;

export const THRESHOLD = 75;

export interface Profile {
  ids: number[];
  movies: Movie[];
}

export interface Breakdown {
  films: number;
  genres: number;
  actors: number;
  years: number;
  directors: number;
}

export interface MatchResult {
  score: number; // 0 à 100
  breakdown: Breakdown; // chaque critère de 0 à 100
}

type Vec = Map<string, number>;

function count(items: string[]): Vec {
  const v: Vec = new Map();
  for (const i of items) v.set(i, (v.get(i) ?? 0) + 1);
  return v;
}

export function cosine(a: Vec, b: Vec): number {
  if (!a.size || !b.size) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [k, v] of a) {
    na += v * v;
    const w = b.get(k);
    if (w) dot += v * w;
  }
  for (const v of b.values()) nb += v * v;
  return dot / Math.sqrt(na * nb);
}

export function jaccard(a: number[], b: number[]): number {
  const A = new Set(a);
  const B = new Set(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

export function yearSimilarity(a: number[], b: number[]): number {
  const ya = a.filter((y) => y > 0);
  const yb = b.filter((y) => y > 0);
  if (!ya.length || !yb.length) return 0;
  const avg = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length;
  return Math.max(0, 1 - Math.abs(avg(ya) - avg(yb)) / 30);
}

const genres = (p: Profile) => count(p.movies.flatMap((m) => m.genres));
const actors = (p: Profile) => count(p.movies.flatMap((m) => m.actors));
const directors = (p: Profile) =>
  count(p.movies.map((m) => m.director).filter((d): d is string => !!d));

export function compare(a: Profile, b: Profile): MatchResult {
  const raw = {
    films: jaccard(a.ids, b.ids),
    genres: cosine(genres(a), genres(b)),
    actors: cosine(actors(a), actors(b)),
    years: yearSimilarity(a.movies.map((m) => m.year), b.movies.map((m) => m.year)),
    directors: cosine(directors(a), directors(b)),
  };
  const total =
    raw.films * WEIGHTS.films +
    raw.genres * WEIGHTS.genres +
    raw.actors * WEIGHTS.actors +
    raw.years * WEIGHTS.years +
    raw.directors * WEIGHTS.directors;
  const pct = (x: number) => Math.round(x * 100);
  return {
    score: pct(total),
    breakdown: {
      films: pct(raw.films),
      genres: pct(raw.genres),
      actors: pct(raw.actors),
      years: pct(raw.years),
      directors: pct(raw.directors),
    },
  };
}