import { Component, inject, OnInit } from '@angular/core';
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
export class Tab3Page implements OnInit {
  private auth = inject(AuthService);
  private firebase = inject(FirebaseService);
  private router = inject(Router);

  user: AppUser | null = null;
  loading = true;
  loggingOut = false;

  get initials(): string {
    if (!this.user) return '';
    const p = this.user.prenom ? this.user.prenom.trim()[0] : '';
    const n = this.user.nom ? this.user.nom.trim()[0] : '';
    return (p + n).toUpperCase() || 'U';
  }

  async ngOnInit() {
    this.loading = true;
    try {
      await this.firebase.auth.authStateReady();
      const uid = this.firebase.auth.currentUser?.uid;
      if (!uid) return;
      const snap = await getDoc(doc(this.firebase.db, 'users', uid));
      if (snap.exists()) {
        this.user = snap.data() as AppUser;
      }
    } finally {
      this.loading = false;
    }
  }

  async logout() {
    this.loggingOut = true;
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/login');
    } finally {
      this.loggingOut = false;
    }
  }
}
