import { Injectable, inject, signal } from '@angular/core';
import { doc, getDoc } from 'firebase/firestore';
import { ChatService } from './chat.service';
import { FirebaseService } from './firebase.service';

export interface Banner {
    uid: string;
    name: string;
    text: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
    private chat = inject(ChatService);
    private fb = inject(FirebaseService);

    banner = signal<Banner | null>(null);
    unreadCount = signal(0);
    activeChat: string | null = null;

    private unsub?: () => void;
    private known = new Map<string, number>();
    private first = true;
    private timer?: ReturnType<typeof setTimeout>;

    async start() {
        if (this.unsub) return;
        await this.fb.auth.authStateReady();
        const me = this.chat.me;
        if (!me) return;

        this.first = true;
        this.known.clear();
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().catch(() => undefined);
        }

        this.unsub = this.chat.watchConversations((list) => {
            let unread = 0;
            for (const c of list) {
                const other = c.participants.find((p) => p !== me) ?? '';
                const fromOther = c.lastFrom !== me;

                if (fromOther && other === this.activeChat) this.write(c.id, c.lastAt);

                if (fromOther && c.lastAt > this.read(c.id) && other !== this.activeChat) unread++;

                const prev = this.known.get(c.id) ?? 0;
                if (!this.first && fromOther && c.lastAt > prev && other !== this.activeChat) {
                    this.notify(other, c.lastText);
                }
                this.known.set(c.id, c.lastAt);
            }
            this.first = false;
            this.unreadCount.set(unread);
        });
    }

    stop() {
        this.unsub?.();
        this.unsub = undefined;
        this.known.clear();
        this.unreadCount.set(0);
        this.banner.set(null);
    }

    /** Marque la conversation avec cet utilisateur comme lue. */
    markSeen(otherUid: string) {
        this.write(this.chat.convId(this.chat.me, otherUid), Date.now());
        this.unreadCount.update((n) => Math.max(0, n - 1));
    }

    closeBanner() {
        clearTimeout(this.timer);
        this.banner.set(null);
    }

    private key(cid: string) {
        return `seen_${this.chat.me}_${cid}`;
    }
    private read(cid: string): number {
        try {
            return Number(localStorage.getItem(this.key(cid))) || 0;
        } catch {
            return 0;
        }
    }
    private write(cid: string, t: number) {
        try {
            localStorage.setItem(this.key(cid), String(t));
        } catch {
            /* ignore */
        }
    }

    private async notify(uid: string, text: string) {
        let name = 'Nouveau message';
        try {
            const snap = await getDoc(doc(this.fb.db, 'users', uid));
            const u = snap.data();
            if (u) name = `${u['prenom']} ${u['nom']}`;
        } catch {
            /* nom par défaut */
        }

        this.banner.set({ uid, name, text });
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.banner.set(null), 6000);

        if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
            new Notification(name, { body: text });
        }
    }
}