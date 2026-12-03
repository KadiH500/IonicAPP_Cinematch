import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { doc, getDoc } from 'firebase/firestore';

import { AuthService } from '../core/services/auth.service';
import { FirebaseService } from '../core/services/firebase.service';
import { MovieService } from '../core/services/movie.service';
import { MatchingService } from '../core/services/matching.service';
import { NotificationService } from '../core/services/notification.service';
import { THRESHOLD } from '../core/matching/matching';
import type { AppUser } from '../core/models/user.model';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonContent, RouterLink],
})
export class Tab3Page {
  private auth = inject(AuthService);
  private firebase = inject(FirebaseService);
  private router = inject(Router);
  private movies = inject(MovieService);
  private matching = inject(MatchingService);
  private notif = inject(NotificationService);

  user = signal<AppUser | null>(null);
  loggingOut = signal(false);
  importing = signal(false);
  importMsg = signal('');
  matchCount = signal<number | null>(null);

  initials = computed(() => {
    const u = this.user();
    return ((u?.prenom?.[0] ?? '') + (u?.nom?.[0] ?? '')).toUpperCase();
  });

  /** Appelé à chaque affichage de l'onglet (pas seulement la première fois). */
  async ionViewWillEnter() {
    await this.load();
  }

  private async load() {
    await this.firebase.auth.authStateReady();
    const uid = this.firebase.auth.currentUser?.uid;
    if (!uid) {
      this.user.set(null);
      this.matchCount.set(null);
      return;
    }
    try {
      const snap = await getDoc(doc(this.firebase.db, 'users', uid));
      this.user.set(snap.exists() ? (snap.data() as AppUser) : null);
    } catch (e) {
      console.error('Profil :', e);
    }

    this.matching
      .compute()
      .then((list) => this.matchCount.set(list.filter((e) => e.score > THRESHOLD).length))
      .catch((e) => {
        console.error('Matchs :', e);
        this.matchCount.set(null);
      });
  }

  async importMovies() {
    this.importing.set(true);
    this.importMsg.set('Import en cours…');
    try {
      const n = await this.movies.importFromTmdb(2, (d, t) =>
        this.importMsg.set(`Import : ${d}/${t}`),
      );
      this.importMsg.set(`${n} films importés.`);
    } catch (e) {
      console.error('Import :', e);
      this.importMsg.set("Échec de l'import (voir la console).");
    } finally {
      this.importing.set(false);
    }
  }

  async logout() {
    this.loggingOut.set(true);
    try {
      this.notif.stop();
      await this.auth.logout();
      this.user.set(null);
      this.matchCount.set(null);
      await this.router.navigateByUrl('/login');
    } finally {
      this.loggingOut.set(false);
    }
  }
}