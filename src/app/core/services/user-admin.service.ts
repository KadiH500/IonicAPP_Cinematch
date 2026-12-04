import { Injectable, inject } from '@angular/core';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { AppUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserAdminService {
    private fb = inject(FirebaseService);

    async all(): Promise<AppUser[]> {
        const snap = await getDocs(collection(this.fb.db, 'users'));
        return snap.docs.map((d) => d.data() as AppUser);
    }

    /** Désactive ou réactive un compte (jamais de suppression). */
    async setActive(uid: string, active: boolean): Promise<void> {
        await updateDoc(doc(this.fb.db, 'users', uid), { active });
    }
}