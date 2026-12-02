import { Injectable, inject } from '@angular/core';
import { FirebaseService } from './firebase.service';
import { MovieService } from './movie.service';
import { UserAdminService } from './user-admin.service';
import { compare, type Breakdown, type Profile } from '../matching/matching';
import type { AppUser } from '../models/user.model';
import type { Movie } from '../models/movie.model';

export interface MatchEntry {
  user: AppUser;
  score: number;
  breakdown: Breakdown;
  commonTitles: string[];
}

@Injectable({ providedIn: 'root' })
export class MatchingService {
  private fb = inject(FirebaseService);
  private users = inject(UserAdminService);
  private movies = inject(MovieService);

  /** Compare l'utilisateur connecté aux autres comptes actifs, du plus proche au plus éloigné. */
  async compute(): Promise<MatchEntry[]> {
    await this.fb.auth.authStateReady();
    const meUid = this.fb.auth.currentUser?.uid;
    if (!meUid) return [];

    const all = await this.users.all();
    const me = all.find((u) => u.uid === meUid);
    if (!me) return [];

    // catalogue : Firestore d'abord, TMDB pour les films manquants
    const catalog = new Map<number, Movie>();
    for (const m of await this.movies.all()) catalog.set(m.id, m);
    const wanted = new Set<number>();
    for (const u of all) for (const id of u.favorites ?? []) wanted.add(id);
    const missing = [...wanted].filter((id) => !catalog.has(id));
    if (missing.length) {
      for (const m of await this.movies.byIds(missing)) catalog.set(m.id, m);
    }

    const profile = (u: AppUser): Profile => {
      const ids = u.favorites ?? [];
      return {
        ids,
        movies: ids.map((i) => catalog.get(i)).filter((m): m is Movie => !!m),
      };
    };

    const mine = profile(me);
    return all
      .filter((u) => u.uid !== meUid && u.active)
      .map((u) => {
        const p = profile(u);
        const r = compare(mine, p);
        const common = p.ids.filter((id) => mine.ids.includes(id));
        return {
          user: u,
          score: r.score,
          breakdown: r.breakdown,
          commonTitles: common.map((id) => catalog.get(id)?.title).filter((t): t is string => !!t),
        };
      })
      .sort((a, b) => b.score - a.score);
  }
}