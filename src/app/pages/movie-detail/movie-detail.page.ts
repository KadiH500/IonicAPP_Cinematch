import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { TmdbService } from '../../core/services/tmdb.service';
import { FavoriteService } from '../../core/services/favorite.service';
import type { Movie } from '../../core/models/movie.model';

@Component({
  selector: 'app-movie-detail',
  templateUrl: './movie-detail.page.html',
  styleUrls: ['./movie-detail.page.scss'],
  imports: [IonContent],
})
export class MovieDetailPage {
  private tmdb = inject(TmdbService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  fav = inject(FavoriteService);

  movie = signal<Movie | null>(null);
  loading = signal(true);
  error = signal('');

  async ionViewWillEnter() {
    this.fav.load().catch((e) => console.error('Favoris :', e));

    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading.set(true);
    this.error.set('');
    try {
      this.movie.set(await this.tmdb.detail(id));
    } catch (e) {
      console.error('Détail :', e);
      this.error.set('Impossible de charger ce film.');
    } finally {
      this.loading.set(false);
    }
  }

  back() {
    this.router.navigateByUrl('/tabs/tab1');
  }
}