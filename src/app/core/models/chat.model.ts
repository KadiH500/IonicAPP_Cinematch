export interface SharedMovie {
    id: number;
    title: string;
    year: number;
    posterUrl?: string;
}

export interface ChatMessage {
    id: string;
    from: string;
    text: string;
    movie?: SharedMovie;
    createdAt: number;
}

export interface Conversation {
    id: string;
    participants: string[];
    lastText: string;
    lastFrom: string;
    lastAt: number;
}