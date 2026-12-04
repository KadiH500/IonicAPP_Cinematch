import { describe, it, expect } from 'vitest';
import { compare, cosine, jaccard, yearSimilarity, type Profile } from './matching';
import type { Movie } from '../models/movie.model';

const movie = (id: number, genres: string[], actors: string[], year = 2010, director = 'D'): Movie => ({
  id, title: `Film ${id}`, year, genres, actors, director, source: 'tmdb',
});

const action = [
  movie(1, ['Action', 'Science-Fiction'], ['A', 'B']),
  movie(2, ['Action'], ['A', 'C']),
];
const kids = [
  movie(3, ['Animation', 'Famille'], ['X', 'Y'], 1995, 'Z'),
  movie(4, ['Animation'], ['X', 'W'], 1996, 'Z'),
];
const profile = (movies: Movie[]): Profile => ({ ids: movies.map((m) => m.id), movies });

describe('matching', () => {
  it('jaccard : ensembles identiques = 1, disjoints = 0', () => {
    expect(jaccard([1, 2], [1, 2])).toBe(1);
    expect(jaccard([1, 2], [3, 4])).toBe(0);
    expect(jaccard([], [1])).toBe(0);
  });

  it('cosine : vecteurs identiques = 1, vides = 0', () => {
    const v = new Map([['a', 2]]);
    expect(cosine(v, v)).toBeCloseTo(1);
    expect(cosine(new Map(), v)).toBe(0);
  });

  it('années : proches = élevé, éloignées = 0', () => {
    expect(yearSimilarity([2010], [2010])).toBe(1);
    expect(yearSimilarity([1950], [2020])).toBe(0);
  });

  it('profils identiques = 100 %', () => {
    expect(compare(profile(action), profile(action)).score).toBe(100);
  });

  it('profils opposés < 75 %', () => {
    expect(compare(profile(action), profile(kids)).score).toBeLessThan(75);
  });

  it('sans favoris = 0 %', () => {
    expect(compare(profile([]), profile(action)).score).toBe(0);
  });
});