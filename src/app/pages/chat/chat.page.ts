import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent, IonFooter } from '@ionic/angular';
import { doc, getDoc } from 'firebase/firestore';

import { ChatService } from '../../core/services/chat.service';
import { FirebaseService } from '../../core/services/firebase.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { MovieService } from '../../core/services/movie.service';
import { TmdbService } from '../../core/services/tmdb.service';
import { NotificationService } from '../../core/services/notification.service';
import type { AppUser } from '../../core/models/user.model';
import type { ChatMessage } from '../../core/models/chat.model';
import type { Movie } from '../../core/models/movie.model';

@Component({
    selector: 'app-chat',
    templateUrl: './chat.page.html',
    styleUrls: ['./chat.page.scss'],
    imports: [IonContent, IonFooter, RouterLink],
})
export class ChatPage {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private chat = inject(ChatService);
    private fb = inject(FirebaseService);
    private favs = inject(FavoriteService);
    private movies = inject(MovieService);
    private tmdb = inject(TmdbService);
    private notif = inject(NotificationService);
    private content = viewChild(IonContent);

    uid = '';
    me = '';
    other = signal<AppUser | null>(null);
    messages = signal<ChatMessage[]>([]);
    text = signal('');
    sending = signal(false);

    // Sélecteur de film
    picker = signal(false);
    pickQuery = signal('');
    pickList = signal<Movie[]>([]);
    private favMovies: Movie[] = [];
    private timer: ReturnType<typeof setTimeout> | undefined;
    private unsub?: () => void;

    canSend = computed(() => this.text().trim().length > 0 && !this.sending());

    async ionViewWillEnter() {
        await this.fb.auth.authStateReady();
        this.me = this.chat.me;
        this.uid = this.route.snapshot.paramMap.get('uid') ?? '';
        this.notif.activeChat = this.uid;
        this.notif.markSeen(this.uid);

        try {
            const snap = await getDoc(doc(this.fb.db, 'users', this.uid));
            this.other.set(snap.exists() ? (snap.data() as AppUser) : null);
        } catch (e) {
            console.error('Profil :', e);
        }

        this.unsub?.();
        this.unsub = this.chat.watchMessages(this.uid, (m) => {
            this.messages.set(m);
            this.notif.markSeen(this.uid);
            setTimeout(() => this.content()?.scrollToBottom(200), 60);
        });
    }

    ionViewWillLeave() {
        this.unsub?.();
        this.unsub = undefined;
        this.notif.activeChat = null;
    }

    onType(e: Event) {
        this.text.set((e.target as HTMLInputElement).value);
    }

    async send() {
        if (!this.canSend()) return;
        const t = this.text();
        this.text.set('');
        this.sending.set(true);
        try {
            await this.chat.send(this.uid, t);
        } catch (e) {
            console.error('Envoi :', e);
            this.text.set(t);
        } finally {
            this.sending.set(false);
        }
    }

    // ─── Envoi d'un film ───
    async openPicker() {
        this.picker.set(true);
        this.pickQuery.set('');
        await this.favs.load().catch(() => undefined);
        this.favMovies = await this.movies.byIds(this.favs.ids());
        this.pickList.set(this.favMovies);
    }

    closePicker() {
        this.picker.set(false);
    }

    onPickInput(e: Event) {
        const v = (e.target as HTMLInputElement).value;
        this.pickQuery.set(v);
        clearTimeout(this.timer);
        if (v.trim().length < 2) {
            this.pickList.set(this.favMovies);
            return;
        }
        this.timer = setTimeout(async () => {
            try {
                this.pickList.set(await this.tmdb.search(v.trim()));
            } catch {
                this.pickList.set([]);
            }
        }, 400);
    }

    async shareMovie(m: Movie) {
        this.picker.set(false);
        try {
            await this.chat.send(this.uid, '', {
                id: m.id,
                title: m.title,
                year: m.year,
                posterUrl: m.posterUrl,
            });
        } catch (e) {
            console.error('Envoi film :', e);
        }
    }

    back() {
        this.router.navigateByUrl('/tabs/messages');
    }
}