import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { MovieService } from '../../core/services/movie.service';
import { UserAdminService } from '../../core/services/user-admin.service';
import { FirebaseService } from '../../core/services/firebase.service';
import type { AppUser } from '../../core/models/user.model';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [IonContent, FormsModule],
})
export class AdminPage {
  private movies = inject(MovieService);
  private admin = inject(UserAdminService);
  private fb = inject(FirebaseService);
  private router = inject(Router);

  tab = signal<'users' | 'film'>('users');
  users = signal<AppUser[]>([]);
  loading = signal(true);
  msg = signal('');

  // Formulaire film
  title = '';
  year: number | null = null;
  genres = '';
  actors = '';
  director = '';
  posterUrl = '';
  overview = '';

  get me(): string | undefined {
    return this.fb.auth.currentUser?.uid;
  }

  async ionViewWillEnter() {
    await this.loadUsers();
  }

  private async loadUsers() {
    this.loading.set(true);
    try {
      this.users.set(await this.admin.all());
    } catch (e) {
      console.error('Utilisateurs :', e);
      this.msg.set('Impossible de charger les utilisateurs.');
    } finally {
      this.loading.set(false);
    }
  }

  async toggle(u: AppUser) {
    if (u.uid === this.me) return; // l'admin ne peut pas se désactiver
    const next = !u.active;
    this.users.update((l) => l.map((x) => (x.uid === u.uid ? { ...x, active: next } : x)));
    try {
      await this.admin.setActive(u.uid, next);
    } catch (e) {
      console.error('Activation :', e);
      this.users.update((l) => l.map((x) => (x.uid === u.uid ? { ...x, active: !next } : x)));
    }
  }

  get validFilm(): boolean {
    return !!this.title.trim() && !!this.year && !!this.genres.trim() && !!this.actors.trim();
  }

  async addFilm() {
    if (!this.validFilm) return;
    const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
    try {
      await this.movies.save({
        id: Date.now(), // identifiant unique pour un film ajouté à la main
        title: this.title.trim(),
        year: Number(this.year),
        genres: split(this.genres),
        actors: split(this.actors),
        director: this.director.trim() || undefined,
        posterUrl: this.posterUrl.trim() || undefined,
        overview: this.overview.trim() || undefined,
        source: 'admin',
      });
      this.msg.set(`Film « ${this.title.trim()} » ajouté.`);
      this.title = this.genres = this.actors = this.director = this.posterUrl = this.overview = '';
      this.year = null;
    } catch (e) {
      console.error('Ajout film :', e);
      this.msg.set("Échec de l'ajout du film.");
    }
  }

  back() {
    this.router.navigateByUrl('/tabs/tab3');
  }
}