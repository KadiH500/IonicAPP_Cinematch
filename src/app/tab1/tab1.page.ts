import { Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { TmdbService } from '../core/services/tmdb.service';
import { FavoriteService } from '../core/services/favorite.service';
import { MovieCardComponent } from '../shared/movie-card/movie-card.component';
import type { Movie } from '../core/models/movie.model';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonContent, MovieCardComponent],
})
export class Tab1Page {
  private tmdb = inject(TmdbService);
  private favs = inject(FavoriteService);

  featured = signal<{ movie: Movie; backdropUrl?: string } | null>(null);
  popular = signal<Movie[]>([]);
  topRated = signal<Movie[]>([]);
  loading = signal(true);
  error = signal('');
  skeletons = [1, 2, 3, 4, 5, 6];

  // Recherche
  query = signal('');
  results = signal<Movie[]>([]);
  searching = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private searchId = 0;

  private loaded = false;

  async ionViewWillEnter() {
    this.favs.load().catch((e) => console.error('Favoris :', e));
    if (this.loaded) return;
    try {
      const [f, p, t] = await Promise.all([
        this.tmdb.featured(),
        this.tmdb.popular(),
        this.tmdb.topRated(),
      ]);
      this.featured.set(f);
      this.popular.set(p);
      this.topRated.set(t);
      this.loaded = true;
    } catch (e) {
      console.error('Accueil :', e);
      this.error.set('Impossible de charger les films. Vérifiez votre connexion.');
    } finally {
      this.loading.set(false);
    }
  }

  onInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    clearTimeout(this.timer);

    if (value.trim().length < 2) {
      this.results.set([]);
      this.searching.set(false);
      return;
    }
    this.searching.set(true);
    this.timer = setTimeout(() => this.runSearch(value.trim()), 400);
  }

  clear() {
    clearTimeout(this.timer);
    this.query.set('');
    this.results.set([]);
    this.searching.set(false);
  }

  private async runSearch(q: string) {
    const id = ++this.searchId;
    try {
      const res = await this.tmdb.search(q);
      if (id === this.searchId) this.results.set(res);
    } catch (e) {
      console.error('Recherche :', e);
      if (id === this.searchId) this.results.set([]);
    } finally {
      if (id === this.searchId) this.searching.set(false);
    }
  }
}