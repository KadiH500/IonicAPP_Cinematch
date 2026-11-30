import { Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { TmdbService } from '../core/services/tmdb.service';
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

  featured = signal<{ movie: Movie; backdropUrl?: string } | null>(null);
  popular = signal<Movie[]>([]);
  topRated = signal<Movie[]>([]);
  loading = signal(true);
  error = signal('');
  skeletons = [1, 2, 3, 4, 5, 6];

  private loaded = false;

  async ionViewWillEnter() {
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
}