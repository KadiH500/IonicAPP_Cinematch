import { Injectable, inject } from '@angular/core';
import { collection, doc, getDocs, setDoc, writeBatch } from 'firebase/firestore';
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
        await setDoc(doc(this.col(), String(movie.id)), movie);
    }

    /**
     * Importe des films TMDB avec détails complets.
     * @param pages nombre de pages de 20 films (2 pages = 40 films)
     * @returns le nombre de films importés
     */
    async importFromTmdb(pages = 2, onProgress?: (done: number, total: number) => void): Promise<number> {
        const ids = new Set<number>();
        for (let p = 1; p <= pages; p++) {
            for (const m of await this.tmdb.popular(p)) ids.add(m.id);
        }
        const list = [...ids];
        const movies: Movie[] = [];
        let done = 0;

        // détails par lots de 5 pour ne pas saturer l'API
        for (let i = 0; i < list.length; i += 5) {
            const chunk = list.slice(i, i + 5);
            const res = await Promise.all(chunk.map((id) => this.tmdb.detail(id).catch(() => null)));
            for (const m of res) if (m) movies.push(m);
            done += chunk.length;
            onProgress?.(done, list.length);
        }

        const batch = writeBatch(this.fb.db);
        for (const m of movies) {
            // Firestore refuse les valeurs undefined
            const clean = JSON.parse(JSON.stringify(m)) as Movie;
            batch.set(doc(this.col(), String(m.id)), clean);
        }
        await batch.commit();
        return movies.length;
    }
}