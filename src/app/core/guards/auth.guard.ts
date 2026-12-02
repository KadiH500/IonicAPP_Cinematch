import { inject } from '@angular/core';
import { Router } from '@angular/router';
import type { CanActivateFn } from '@angular/router';
import { doc, getDoc } from 'firebase/firestore';
import { FirebaseService } from '../services/firebase.service';

/** Réserve une route aux utilisateurs connectés. */
export const authGuard: CanActivateFn = async () => {
  const fb = inject(FirebaseService);
  const router = inject(Router);
  await fb.auth.authStateReady();
  return fb.auth.currentUser ? true : router.createUrlTree(['/login']);
};

/** Évite d'afficher login/inscription à quelqu'un déjà connecté. */
export const guestGuard: CanActivateFn = async () => {
  const fb = inject(FirebaseService);
  const router = inject(Router);
  await fb.auth.authStateReady();
  return fb.auth.currentUser ? router.createUrlTree(['/tabs/tab1']) : true;
};

/** Réserve une route aux administrateurs. */
export const adminGuard: CanActivateFn = async () => {
  const fb = inject(FirebaseService);
  const router = inject(Router);
  await fb.auth.authStateReady();
  const uid = fb.auth.currentUser?.uid;
  if (!uid) return router.createUrlTree(['/login']);
  const snap = await getDoc(doc(fb.db, 'users', uid));
  return snap.data()?.['role'] === 'admin' ? true : router.createUrlTree(['/tabs/tab1']);
};