import { Injectable, inject, signal } from '@angular/core';
import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private fb = inject(FirebaseService);

  /** IDs des films favoris de l'utilisateur connecté. */
  ids = signal<number[]>([]);

  private uid(): string | undefined {
    return this.fb.auth.currentUser?.uid;
  }

  /** Charge les favoris depuis Firestore (à appeler à chaque affichage). */
  async load(): Promise<void> {
    await this.fb.auth.authStateReady();
    const uid = this.uid();
    if (!uid) {
      this.ids.set([]);
      return;
    }
    const snap = await getDoc(doc(this.fb.db, 'users', uid));
    this.ids.set((snap.data()?.['favorites'] as number[] | undefined) ?? []);
  }

  isFavorite(id: number): boolean {
    return this.ids().includes(id);
  }

  /** Ajoute ou retire un film, avec mise à jour immédiate de l'écran. */
  async toggle(id: number): Promise<void> {
    const uid = this.uid();
    if (!uid) return;
    const was = this.isFavorite(id);
    const before = this.ids();
    this.ids.set(was ? before.filter((x) => x !== id) : [...before, id]);
    try {
      await updateDoc(doc(this.fb.db, 'users', uid), {
        favorites: was ? arrayRemove(id) : arrayUnion(id),
      });
    } catch (e) {
      console.error('Favoris :', e);
      this.ids.set(before); // annulation si l'écriture échoue
    }
  }
}