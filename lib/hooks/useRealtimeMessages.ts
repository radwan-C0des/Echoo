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
}

export function useRealtimeMessages({
    chatId,
    supabase,
    onNewMessage,
    onMessageUpdate,
    onMessageDelete,
    onStatusUpdate
}: UseRealtimeMessagesProps) {
    const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
    const callbacksRef = useRef({ onNewMessage, onMessageUpdate, onMessageDelete, onStatusUpdate });

    // Update callbacks ref when they change
    useEffect(() => {
        callbacksRef.current = { onNewMessage, onMessageUpdate, onMessageDelete, onStatusUpdate };
    }, [onNewMessage, onMessageUpdate, onMessageDelete, onStatusUpdate]);

    useEffect(() => {
        if (!chatId) {
            console.warn('useRealtimeMessages: chatId is missing');
            return;
        }

        console.log(`Setting up real-time for chat ${chatId}`);

        // Create channel for this chat
        const channel = supabase.channel(`chat:${chatId}`);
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
                console.log('INSERT event received:', payload);
                try {
                    const messageId = (payload.new as Record<string, unknown>).id;
                    const { data: newMessage, error } = await supabase
                        .from('messages')
                        .select('*, sender:users(*), status:message_status(*), reply_to:messages(*)')
                        .eq('id', messageId)
                        .single();

                    if (error) {
                        console.error('Error fetching new message:', error);
                        // Fallback: If detail fetch fails, use basic payload data
                        callbacksRef.current.onNewMessage(payload.new as MessageWithSender);
                        return;
                    }

                    if (newMessage) {
                        callbacksRef.current.onNewMessage(newMessage as MessageWithSender);
                    }
                } catch (e) {
                    console.error('Error in INSERT handler:', e);
                }
            }
        );

        // Listen for message updates
        channel.on(
            'postgres_changes',
            {
                event: 'UPDATE',
                schema: 'public',
                table: 'messages',
                filter: `chat_id=eq.${chatId}`
            },
            async (payload) => {
                console.log('UPDATE event received:', payload);
                try {
                    const messageId = (payload.new as Record<string, unknown>).id;
                    const { data: updatedMessage, error } = await supabase
                        .from('messages')
                        .select('*, sender:users(*), status:message_status(*), reply_to:messages(*)')
                        .eq('id', messageId)
                        .single();

                    if (error) {
                        console.error('Error fetching updated message:', error);
                        return;
                    }

                    if (updatedMessage) {
                        console.log('Updated message fetched:', updatedMessage);
                        callbacksRef.current.onMessageUpdate(updatedMessage as MessageWithSender);
                    }
                } catch (e) {
                    console.error('Error in UPDATE handler:', e);
                }
            }
        );

        // Listen for message status changes
        channel.on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'message_status'
            },
            (payload) => {
                console.log('message_status event received:', payload);
                const messageId = (payload.new as Record<string, unknown>)?.message_id || (payload.old as Record<string, unknown>)?.message_id;
                if (messageId && payload.new) {
                    callbacksRef.current.onStatusUpdate(messageId as string, payload.new as Record<string, unknown>);
                }
            }
        );

        // Subscribe and handle status
        channel.subscribe((status) => {
            console.log(`Channel status for chat ${chatId}:`, status);
            if (status === 'SUBSCRIBED') {
                console.log(`✓ Real-time subscribed to chat ${chatId}`);
            } else if (status === 'CHANNEL_ERROR') {
                console.error(`✗ Real-time channel error for chat ${chatId}`);
            } else if (status === 'CLOSED') {
                console.log(`Channel closed for chat ${chatId}`);
            }
        });

        // Cleanup
        return () => {
            console.log(`Cleaning up real-time for chat ${chatId}`);
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
            }
        };
    }, [chatId, supabase]);
}
