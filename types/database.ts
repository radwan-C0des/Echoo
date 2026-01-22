export type UserRole = 'user' | 'admin';

export type Gender = 'Male' | 'Female' | 'Other' | 'Prefer not to say';

export type MessageType = 'text' | 'image' | 'file' | 'system';

export type MediaType = 'image' | 'video' | 'text'; // Added 'text'

export interface User {
    id: string;
    full_name: string;
    email: string;
    gender: Gender | null;
    date_of_birth: string | null;
    profile_picture_url: string | null;
    about_text: string | null;
    is_admin: boolean;
    is_blocked: boolean;
    is_online: boolean;
    last_seen: string;
    created_at: string;
    updated_at: string;
}

export interface Chat {
    id: string;
    is_group: boolean;
    group_name: string | null;
    group_icon_url: string | null;
    group_description: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface ChatParticipant {
    id: string;
    chat_id: string;
    user_id: string;
    is_admin: boolean;
    joined_at: string;
    last_read_at: string | null;
    is_muted: boolean;
    is_archived: boolean;
    is_pinned: boolean;
}

export interface Message {
    id: string;
    chat_id: string;
    sender_id: string | null;
    content_text: string | null;
    message_type: MessageType;
    file_url: string | null;
    file_name: string | null;
    file_size: number | null;
    reply_to_message_id: string | null;
    is_deleted: boolean;
    deleted_for: string[];
    created_at: string;
    updated_at: string;
}

export interface MessageStatus {
    id: string;
    message_id: string;
    user_id: string;
    is_delivered: boolean;
    is_read: boolean;
    delivered_at: string | null;
    read_at: string | null;
}

export interface Story {
    id: string;
    user_id: string;
    media_url: string | null; // Can be null for text stories
    media_type: MediaType;
    caption: string | null;
    content_text: string | null; // For text stories
    background_color: string | null; // For text stories
    created_at: string;
    expires_at: string;
}

export interface StoryView {
    id: string;
    story_id: string;
    viewer_id: string;
    viewed_at: string;
}

export interface Reaction {
    id: string;
    message_id: string;
    user_id: string;
    emoji: string;
    created_at: string;
}

export interface BlockedUser {
    id: string;
    blocker_id: string;
    blocked_id: string;
    created_at: string;
}

export interface TypingIndicator {
    id: string;
    chat_id: string;
    user_id: string;
    is_typing: boolean;
    updated_at: string;
}

// Extended types with relations
export interface ChatWithParticipants extends Chat {
    participants: (ChatParticipant & { user: User })[];
    last_message?: Message;
    unread_count?: number;
}

export interface MessageWithSender extends Message {
    sender: User | null;
    reply_to?: Message | null;
    reactions?: Reaction[];
    status?: MessageStatus[];
}

export interface StoryWithUser extends Story {
    user: User;
    views?: StoryView[];
    view_count?: number;
}
