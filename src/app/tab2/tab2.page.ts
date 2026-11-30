import { Component, effect, inject, signal, untracked } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { FavoriteService } from '../core/services/favorite.service';
import { MovieService } from '../core/services/movie.service';
import { MovieCardComponent } from '../shared/movie-card/movie-card.component';
import type { Movie } from '../core/models/movie.model';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonContent, MovieCardComponent],
})
export class Tab2Page {
  private favs = inject(FavoriteService);
  private movies = inject(MovieService);

  list = signal<Movie[]>([]);
  loading = signal(true);
  skeletons = [1, 2, 3, 4, 5, 6];

  private cache = new Map<number, Movie>();

  constructor() {
    // Se met à jour dès que les favoris changent (cœur retiré, etc.)
    effect(() => {
      const ids = this.favs.ids();
      untracked(() => this.refresh(ids));
    });
  }

  async ionViewWillEnter() {
    this.loading.set(true);
    try {
      await this.favs.load();
    } catch (e) {
      console.error('Favoris :', e);
    }
    await this.refresh(this.favs.ids());
  }

  private async refresh(ids: number[]) {
    const missing = ids.filter((id) => !this.cache.has(id));
    if (missing.length) {
      for (const m of await this.movies.byIds(missing)) this.cache.set(m.id, m);
    }
    this.list.set(
      ids.map((id) => this.cache.get(id)).filter((m): m is Movie => !!m),
    );
    this.loading.set(false);
  }
}