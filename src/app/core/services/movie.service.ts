import { Injectable, inject } from '@angular/core';
import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { TmdbService } from './tmdb.service';
import type { Movie } from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class MovieService {
    private fb = inject(FirebaseService);
    private tmdb = inject(TmdbService);

    private col() {
        return collection(this.fb.db, 'movies');
    }

    /** Tous les films de la base. */
    async all(): Promise<Movie[]> {
        const snap = await getDocs(this.col());
        return snap.docs.map((d) => d.data() as Movie);
    }

    /** Ajoute ou remplace un film (utilisé par l'admin en Phase 5). */
    async save(movie: Movie): Promise<void> {
        const clean = JSON.parse(JSON.stringify(movie)) as Movie;
        await setDoc(doc(this.col(), String(movie.id)), clean);
    }

    /** Retrouve des films par ID : Firestore d'abord, TMDB en secours. */
    async byIds(ids: number[]): Promise<Movie[]> {
        const out = await Promise.all(
            ids.map(async (id) => {
                try {
                    const snap = await getDoc(doc(this.col(), String(id)));
                    if (snap.exists()) return snap.data() as Movie;
                } catch (e) {
                    console.error('Film Firestore :', e);
                }
                return this.tmdb.detail(id).catch(() => null);
            }),
        );
        return out.filter((m): m is Movie => m !== null);
    }

    /** Importe des films TMDB avec détails complets (2 pages = 40 films). */
    async importFromTmdb(
        pages = 2,
        onProgress?: (done: number, total: number) => void,
    ): Promise<number> {
        const ids = new Set<number>();
        for (let p = 1; p <= pages; p++) {
            for (const m of await this.tmdb.popular(p)) ids.add(m.id);
        }
        const list = [...ids];
        const movies: Movie[] = [];
        let done = 0;

        for (let i = 0; i < list.length; i += 5) {
            const chunk = list.slice(i, i + 5);
            const res = await Promise.all(chunk.map((id) => this.tmdb.detail(id).catch(() => null)));
            for (const m of res) if (m) movies.push(m);
            done += chunk.length;
            onProgress?.(done, list.length);
        }

        const batch = writeBatch(this.fb.db);
        for (const m of movies) {
            batch.set(doc(this.col(), String(m.id)), JSON.parse(JSON.stringify(m)) as Movie);
        }
        await batch.commit();
        return movies.length;
    }
}