import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoriteService } from '../../core/services/favorite.service';
import type { Movie } from '../../core/models/movie.model';

@Component({
  selector: 'app-movie-card',
  imports: [RouterLink],
  template: `
    <article class="card">
      <a [routerLink]="['/movie', movie().id]" class="link">
        @if (showImage()) {
          <img [src]="src()" [alt]="movie().title" decoding="async" (error)="onError()" />
        } @else {
          <div class="noimg" [style.--h]="hue()">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor"
                 stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" /><path d="M10 8l6 4-6 4z" />
            </svg>
            <span>{{ movie().title }}</span>
          </div>
        }
      </a>
      <button type="button" class="heart" [class.on]="fav.isFavorite(movie().id)"
              (click)="fav.toggle(movie().id)"
              [attr.aria-label]="fav.isFavorite(movie().id) ? 'Retirer des favoris' : 'Ajouter aux favoris'">
        <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round"
             [attr.fill]="fav.isFavorite(movie().id) ? 'currentColor' : 'none'">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
      </button>
      <div class="info">
        <b>{{ movie().title }}</b>
        @if (movie().year) { <small>{{ movie().year }}</small> }
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; flex: 0 0 auto; width: 132px; }
    .card { position: relative; }
    .link { display: block; transition: transform .2s ease; }
    .link:active { transform: scale(.96); }
    img, .noimg {
      width: 100%; aspect-ratio: 2/3; object-fit: cover; display: block;
      border-radius: 14px; background: #1b1b2b;
      box-shadow: 0 10px 24px rgba(0,0,0,.45);
    }
    .noimg {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
      padding: 12px; text-align: center; font-size: .78rem; font-weight: 700; color: #fff;
      background: linear-gradient(160deg, hsl(var(--h) 70% 38%), hsl(calc(var(--h) + 40) 60% 14%));
    }
    .noimg svg { opacity: .85; }
    .noimg span {
      display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
    }
    .heart {
      position: absolute; top: 8px; right: 8px; width: 34px; height: 34px;
      border-radius: 50%; border: 1px solid rgba(255,255,255,.2); cursor: pointer;
      background: rgba(11,11,20,.6); color: #fff;
      display: flex; align-items: center; justify-content: center;
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      transition: transform .15s, color .2s;
    }
    .heart:active { transform: scale(.85); }
    .heart.on { color: #ff3b5c; border-color: rgba(255,59,92,.6); }
    .info { margin-top: 8px; }
    b { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        font-size: .82rem; color: #f0f0f0; line-height: 1.25; }
    small { color: rgba(240,240,240,.55); font-size: .72rem; }
  `],
})
export class MovieCardComponent {
  fav = inject(FavoriteService);
  movie = input.required<Movie>();

  private attempt = signal(0); // 0 = première tentative, 1 = nouvel essai, 2 = abandon

  showImage = computed(() => !!this.movie().posterUrl && this.attempt() < 2);

  /** Au second essai, on force un rechargement avec un paramètre différent. */
  src = computed(() => {
    const url = this.movie().posterUrl ?? '';
    return this.attempt() === 1 ? `${url}?retry=1` : url;
  });

  /** Teinte stable déduite de l'identifiant du film. */
  hue = computed(() => (this.movie().id * 47) % 360);

  onError() {
    this.attempt.update((n) => n + 1);
  }
}