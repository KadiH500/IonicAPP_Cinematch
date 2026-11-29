import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { doc, getDoc } from 'firebase/firestore';

import { AuthService } from '../core/services/auth.service';
import { FirebaseService } from '../core/services/firebase.service';
import type { AppUser } from '../core/models/user.model';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonContent],
})
export class Tab3Page {
  private auth = inject(AuthService);
  private firebase = inject(FirebaseService);
  private router = inject(Router);

  user = signal<AppUser | null>(null);
  loggingOut = signal(false);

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
      return;
    }
    try {
      const snap = await getDoc(doc(this.firebase.db, 'users', uid));
      this.user.set(snap.exists() ? (snap.data() as AppUser) : null);
    } catch (e) {
      console.error('Profil :', e);
    }
  }

  async logout() {
    this.loggingOut.set(true);
    try {
      await this.auth.logout();
      this.user.set(null);
      await this.router.navigateByUrl('/login');
    } finally {
      this.loggingOut.set(false);
    }
  }
}