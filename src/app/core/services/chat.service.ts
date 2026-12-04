import { Injectable, inject } from '@angular/core';
import {
    collection, doc, onSnapshot, orderBy, query, serverTimestamp, where, writeBatch,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { ChatMessage, Conversation, SharedMovie } from '../models/chat.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
    private fb = inject(FirebaseService);

    get me(): string {
        return this.fb.auth.currentUser?.uid ?? '';
    }

    /** Identifiant stable d'une conversation entre deux utilisateurs. */
    convId(a: string, b: string): string {
        return [a, b].sort().join('_');
    }

    /** Envoie un texte et/ou un film. */
    async send(otherUid: string, text: string, movie?: SharedMovie): Promise<void> {
        const me = this.me;
        if (!me || (!text.trim() && !movie)) return;
        const cid = this.convId(me, otherUid);
        const batch = writeBatch(this.fb.db);

        batch.set(
            doc(this.fb.db, 'conversations', cid),
            {
                participants: [me, otherUid].sort(),
                lastText: movie ? `Film : ${movie.title}` : text.trim(),
                lastFrom: me,
                lastAt: serverTimestamp(),
            },
            { merge: true },
        );

        const msg: Record<string, unknown> = {
            from: me,
            text: text.trim(),
            createdAt: serverTimestamp(),
        };
        if (movie) {
            msg['movie'] = {
                id: movie.id,
                title: movie.title,
                year: movie.year,
                ...(movie.posterUrl ? { posterUrl: movie.posterUrl } : {}),
            };
        }
        batch.set(doc(collection(this.fb.db, 'conversations', cid, 'messages')), msg);
        await batch.commit();
    }

    /** Messages d'une conversation en temps réel. Retourne la fonction d'arrêt. */
    watchMessages(otherUid: string, cb: (m: ChatMessage[]) => void): () => void {
        const cid = this.convId(this.me, otherUid);
        const q = query(collection(this.fb.db, 'conversations', cid, 'messages'), orderBy('createdAt'));
        return onSnapshot(
            q,
            (snap) =>
                cb(
                    snap.docs.map((d) => {
                        const x = d.data();
                        return {
                            id: d.id,
                            from: x['from'],
                            text: x['text'] ?? '',
                            movie: x['movie'],
                            createdAt: x['createdAt']?.toMillis?.() ?? Date.now(),
                        } as ChatMessage;
                    }),
                ),
            (e) => console.error('Messages :', e),
        );
    }

    /** Conversations de l'utilisateur, la plus récente d'abord. */
    watchConversations(cb: (c: Conversation[]) => void): () => void {
        const q = query(
            collection(this.fb.db, 'conversations'),
            where('participants', 'array-contains', this.me),
        );
        return onSnapshot(
            q,
            (snap) =>
                cb(
                    snap.docs
                        .map((d) => {
                            const x = d.data();
                            return {
                                id: d.id,
                                participants: x['participants'],
                                lastText: x['lastText'] ?? '',
                                lastFrom: x['lastFrom'] ?? '',
                                lastAt: x['lastAt']?.toMillis?.() ?? Date.now(),
                            } as Conversation;
                        })
                        .sort((a, b) => b.lastAt - a.lastAt),
                ),
            (e) => console.error('Conversations :', e),
        );
    }
}