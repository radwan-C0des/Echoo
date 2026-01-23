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
    const callbackRef = useRef(onChatUpdate);

    // Update callback ref
    useEffect(() => {
        callbackRef.current = onChatUpdate;
    }, [onChatUpdate]);

    useEffect(() => {
        if (!currentUserId) {
            console.warn('useRealtimeChatList: currentUserId is missing');
            return;
        }

        console.log('Setting up real-time for chat list');

        const channel = supabase.channel('chats-list');
        channelRef.current = channel;

        // Listen for new messages
        channel.on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages'
            },
            () => {
                console.log('New message detected, updating chat list');
                callbackRef.current();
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
                console.log('Message updated, updating chat list');
                callbackRef.current();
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
                console.log('Chat participants changed, updating chat list');
                callbackRef.current();
            }
        );

        // Subscribe
        channel.subscribe((status) => {
            console.log('Chat list channel status:', status);
            if (status === 'SUBSCRIBED') {
                console.log('✓ Real-time subscribed to chat list');
            } else if (status === 'CHANNEL_ERROR') {
                console.error('✗ Real-time channel error for chat list');
            }
        });

        // Cleanup
        return () => {
            console.log('Cleaning up real-time for chat list');
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
            }
        };
    }, [supabase, currentUserId]);
}
