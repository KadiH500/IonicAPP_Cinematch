import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { ChatService } from '../core/services/chat.service';
import { FirebaseService } from '../core/services/firebase.service';
import { UserAdminService } from '../core/services/user-admin.service';
import type { Conversation } from '../core/models/chat.model';
import type { AppUser } from '../core/models/user.model';

interface Item {
    conv: Conversation;
    other?: AppUser;
    mine: boolean;
}

@Component({
    selector: 'app-messages',
    templateUrl: 'messages.page.html',
    styleUrls: ['messages.page.scss'],
    imports: [IonContent, RouterLink],
})
export class MessagesPage {
    private chat = inject(ChatService);
    private admin = inject(UserAdminService);
    private fb = inject(FirebaseService);

    items = signal<Item[]>([]);
    loading = signal(true);
    private unsub?: () => void;

    async ionViewWillEnter() {
        this.loading.set(true);
        await this.fb.auth.authStateReady();
        const me = this.chat.me;
        const users = new Map<string, AppUser>();
        try {
            for (const u of await this.admin.all()) users.set(u.uid, u);
        } catch (e) {
            console.error('Utilisateurs :', e);
        }
        this.unsub?.();
        this.unsub = this.chat.watchConversations((list) => {
            this.items.set(
                list.map((c) => ({
                    conv: c,
                    other: users.get(c.participants.find((p) => p !== me) ?? ''),
                    mine: c.lastFrom === me,
                })),
            );
            this.loading.set(false);
        });
    }

    ionViewWillLeave() {
        this.unsub?.();
        this.unsub = undefined;
    }
}