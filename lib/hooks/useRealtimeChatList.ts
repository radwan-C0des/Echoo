import { useEffect, useRef } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';

interface UseRealtimeChatListProps {
    supabase: SupabaseClient;
    currentUserId?: string;
    onChatUpdate: () => void;
}

export function useRealtimeChatList({
    supabase,
    currentUserId,
    onChatUpdate
}: UseRealtimeChatListProps) {
    const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

    useEffect(() => {
        if (!currentUserId) return;

        const channel = supabase.channel('chats-list', {
            config: {
                broadcast: { self: false },
                presence: { key: currentUserId }
            }
        });

        channelRef.current = channel;

        // Listen for new messages to update chat list
        channel.on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages'
            },
            () => {
                onChatUpdate();
            }
        );

        // Listen for message updates
        channel.on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'messages'
            },
            () => {
                onChatUpdate();
            }
        );

        // Listen for chat participant changes
        channel.on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'chat_participants'
            },
            () => {
                onChatUpdate();
            }
        );

        // Subscribe
        channel.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
                console.log('✓ Real-time subscribed to chat list');
            }
        });

        return () => {
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
                console.log('✗ Real-time unsubscribed from chat list');
            }
        };
    }, [supabase, currentUserId, onChatUpdate]);
}
