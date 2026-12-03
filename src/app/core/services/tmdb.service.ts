import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import type { Movie } from '../models/movie.model';

const API = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';

export const poster = (path?: string | null) => (path ? `${IMG}/w500${path}` : undefined);
export const backdrop = (path?: string | null) => (path ? `${IMG}/w1280${path}` : undefined);

interface TmdbItem {
    id: number;
    title: string;
    release_date?: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
    overview?: string;
    vote_average?: number;
}

@Injectable({ providedIn: 'root' })
export class TmdbService {
    private async get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
        const qs = new URLSearchParams({
            api_key: environment.tmdbApiKey,
            language: 'fr-FR',
            ...params,
        });
        const res = await fetch(`${API}${path}?${qs}`);
        if (!res.ok) throw new Error(`TMDB ${res.status}`);
        return res.json() as Promise<T>;
    }

    async popular(page = 1): Promise<Movie[]> {
        const d = await this.get<{ results: TmdbItem[] }>('/movie/popular', { page: String(page) });
        return d.results.map((m) => this.light(m));
    }

    async topRated(page = 1): Promise<Movie[]> {
        const d = await this.get<{ results: TmdbItem[] }>('/movie/top_rated', { page: String(page) });
        return d.results.map((m) => this.light(m));
    }

    async search(query: string): Promise<Movie[]> {
        const d = await this.get<{ results: TmdbItem[] }>('/search/movie', { query });
        return d.results.map((m) => this.light(m));
    }

    /** Détail complet : genres, acteurs, réalisateur (utiles au matching). */
    async detail(id: number): Promise<Movie> {
        const m = await this.get<
            TmdbItem & {
                genres?: { name: string }[];
                credits?: { cast?: { name: string }[]; crew?: { job: string; name: string }[] };
            }
        >(`/movie/${id}`, { append_to_response: 'credits' });
        return {
            id: m.id,
            title: m.title,
            year: Number((m.release_date ?? '').slice(0, 4)) || 0,
            genres: (m.genres ?? []).map((g) => g.name),
            actors: (m.credits?.cast ?? []).slice(0, 8).map((a) => a.name),
            director: m.credits?.crew?.find((c) => c.job === 'Director')?.name,
            posterUrl: poster(m.poster_path),
            overview: m.overview,
            source: 'tmdb',
        };
    }

    /** Version légère (sans acteurs ni genres) pour les listes. */
    private light(m: TmdbItem): Movie {
        return {
            id: m.id,
            title: m.title,
            year: Number((m.release_date ?? '').slice(0, 4)) || 0,
            genres: [],
            actors: [],
            posterUrl: poster(m.poster_path),
            overview: m.overview,
            source: 'tmdb',
        };
    }

    /** Affiche panoramique pour la une. */
    async featured(): Promise<{ movie: Movie; backdropUrl?: string } | null> {
        const d = await this.get<{ results: TmdbItem[] }>('/trending/movie/week');
        const m = d.results.find((x) => x.backdrop_path) ?? d.results[0];
        return m ? { movie: this.light(m), backdropUrl: backdrop(m.backdrop_path) } : null;
    }

    /** Clé YouTube de la bande-annonce officielle (ou undefined). */
    async trailerKey(id: number): Promise<string | undefined> {
        const fetchVideos = async (lang?: string) => {
            const params: Record<string, string> = lang ? { include_video_language: lang } : {};
            const d = await this.get<{
                results: { key: string; site: string; type: string; official?: boolean }[];
            }>(`/movie/${id}/videos`, params);
            const yt = d.results.filter((v) => v.site === 'YouTube');
            return (
                yt.find((v) => v.type === 'Trailer' && v.official)?.key ??
                yt.find((v) => v.type === 'Trailer')?.key ??
                yt.find((v) => v.type === 'Teaser')?.key
            );
        };
        try {
            return (await fetchVideos('fr,en,null')) ?? (await fetchVideos());
        } catch {
            return undefined;
        }
    }
}