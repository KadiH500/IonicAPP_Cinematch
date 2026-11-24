import { Injectable, inject } from '@angular/core';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { AppUser } from '../models/user.model';

export interface RegisterData {
    nom: string;
    prenom: string;
    age: number;
    email: string;
    password: string;
    photo?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private firebase = inject(FirebaseService);

    async register(data: RegisterData): Promise<AppUser> {
        const cred = await createUserWithEmailAndPassword(
            this.firebase.auth,
            data.email,
            data.password
        );
        const profile: AppUser = {
            uid: cred.user.uid,
            nom: data.nom,
            prenom: data.prenom,
            age: data.age,
            email: data.email,
            photo: data.photo ?? '',
            role: 'user',
            active: true,
            favorites: [],
        };
        await setDoc(doc(this.firebase.db, 'users', profile.uid), profile);
        return profile;
    }

    async login(email: string, password: string): Promise<AppUser> {
        const cred = await signInWithEmailAndPassword(this.firebase.auth, email, password);
        const snap = await getDoc(doc(this.firebase.db, 'users', cred.user.uid));
        if (!snap.exists()) {
            await signOut(this.firebase.auth);
            throw new Error('Profil introuvable');
        }
        const profile = snap.data() as AppUser;
        if (!profile.active) {
            await signOut(this.firebase.auth);
            throw new Error('Compte désactivé');
        }
        return profile;
    }

    logout(): Promise<void> {
        return signOut(this.firebase.auth);
    }

    onAuthChange(callback: (user: User | null) => void) {
        return onAuthStateChanged(this.firebase.auth, callback);
    }
}