'use client';

import { List } from '@mui/material';
import ChatItem from './ChatItem';
import type { ChatWithParticipants } from '@/types/database';

interface ChatListProps {
    chats: ChatWithParticipants[];
    currentUserId: string;
    onChatClick: (chatId: string) => void;
}

export default function ChatList({ chats, currentUserId, onChatClick }: ChatListProps) {
    return (
        <List sx={{ p: 0 }}>
            {chats.map((chat) => (
                <ChatItem
                    key={chat.id}
                    chat={chat}
                    currentUserId={currentUserId}
                    onClick={() => onChatClick(chat.id)}
                />
            ))}
        </List>
    );
}
