import { useEffect, useRef } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import type { MessageWithSender } from '@/types/database';

interface UseRealtimeMessagesProps {
    chatId: string;
    supabase: SupabaseClient;
    onNewMessage: (message: MessageWithSender) => void;
    onMessageUpdate: (message: MessageWithSender) => void;
    onMessageDelete: (messageId: string) => void;
    onStatusUpdate: (messageId: string, newStatus: Record<string, unknown>) => void;
    currentUserId?: string;
}

export function useRealtimeMessages({
    chatId,
    supabase,
    onNewMessage,
    onMessageUpdate,
    onMessageDelete,
    onStatusUpdate,
    currentUserId
}: UseRealtimeMessagesProps) {
    const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

    useEffect(() => {
        if (!chatId) return;

        // Create a unique channel for this chat
        const channel = supabase.channel(`chat:${chatId}`, {
            config: {
                broadcast: { self: true },
                presence: { key: currentUserId || '' }
            }
        });

        channelRef.current = channel;

        // Listen for message inserts (new messages)
        channel.on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `chat_id=eq.${chatId}`
            },
            async (payload) => {
                try {
                    // Fetch the full message with all relations
                    const { data: newMessage, error } = await supabase
                        .from('messages')
                        .select('*, sender:users(*), status:message_status(*), reply_to:messages(*)')
                        .eq('id', (payload.new as Record<string, unknown>).id)
                        .single();

                    if (newMessage && !error) {
                        onNewMessage(newMessage as MessageWithSender);
                    }
                } catch (e) {
                    console.error('Error fetching new message details:', e);
                }
            }
        );

        // Listen for message updates (edits, deletes for specific users)
        channel.on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'messages',
                filter: `chat_id=eq.${chatId}`
            },
            async (payload) => {
                try {
                    const { data: updatedMessage, error } = await supabase
                        .from('messages')
                        .select('*, sender:users(*), status:message_status(*), reply_to:messages(*)')
                        .eq('id', (payload.new as Record<string, unknown>).id)
                        .single();

                    if (updatedMessage && !error) {
                        onMessageUpdate(updatedMessage as MessageWithSender);
                    }
                } catch (e) {
                    console.error('Error fetching updated message details:', e);
                }
            }
        );

        // Listen for message status changes (read/delivered)
        channel.on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'message_status'
            },
            (payload) => {
                const messageId = (payload.new as Record<string, unknown>)?.message_id || (payload.old as Record<string, unknown>)?.message_id;
                if (messageId) {
                    onStatusUpdate(messageId as string, payload.new as Record<string, unknown>);
                }
            }
        );

        // Subscribe to channel
        channel.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
                console.log(`✓ Real-time subscribed to chat ${chatId}`);
            } else if (status === 'CHANNEL_ERROR') {
                console.error('Real-time channel error:', status);
            }
        });

        // Cleanup
        return () => {
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
                console.log(`✗ Real-time unsubscribed from chat ${chatId}`);
            }
        };
    }, [chatId, supabase, onNewMessage, onMessageUpdate, onMessageDelete, onStatusUpdate, currentUserId]);
}
