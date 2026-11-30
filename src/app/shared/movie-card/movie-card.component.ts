import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Movie } from '../../core/models/movie.model';

@Component({
    selector: 'app-movie-card',
    imports: [RouterLink],
    template: `
    <article class="card" [routerLink]="['/movie', movie().id]">
      @if (movie().posterUrl) {
        <img [src]="movie().posterUrl" [alt]="movie().title" loading="lazy" />
      } @else {
        <div class="noimg">{{ movie().title }}</div>
      }
      <div class="info">
        <b>{{ movie().title }}</b>
        @if (movie().year) { <small>{{ movie().year }}</small> }
      </div>
    </article>
  `,
    styles: [`
    :host { display: block; flex: 0 0 auto; width: 132px; }
    .card { cursor: pointer; transition: transform .2s ease; }
    .card:active { transform: scale(.96); }
    img, .noimg {
      width: 100%; aspect-ratio: 2/3; object-fit: cover; display: block;
      border-radius: 14px; background: #1b1b2b;
      box-shadow: 0 10px 24px rgba(0,0,0,.45);
    }
    .noimg {
      display: flex; align-items: center; justify-content: center;
      padding: 10px; text-align: center; font-size: .8rem; color: #f5c518;
    }
    .info { margin-top: 8px; }
    b { display: block; font-size: .82rem; color: #f0f0f0; line-height: 1.25;
        overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    small { color: rgba(240,240,240,.55); font-size: .72rem; }
  `],
})
export class MovieCardComponent {
    movie = input.required<Movie>();
}