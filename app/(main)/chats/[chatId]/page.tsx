'use client';

import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Box,
    Typography,
    Avatar,
    IconButton,
    Menu,
    MenuItem,
    ListItemIcon,
    Divider,
    CircularProgress,
    TextField,
    InputAdornment,
    Tooltip,
    Button,
} from '@mui/material';
import {
    ArrowBack,
    MoreVert,
    Search,
    PersonOutline,
    VolumeOff,
    Delete,
    Block,
    Group,
    Send,
    AttachFile,
    Chat,
    Close,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import MessageBubble from '@/components/chat/MessageBubble';
import MessageInput from '@/components/chat/MessageInput';
import type { User, Chat as ChatType, MessageWithSender, ChatParticipant } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
} from '@mui/material';

export default function ChatPage() {
    const router = useRouter();
    const params = useParams();
    const chatId = params.chatId as string;
    const supabase = useMemo(() => createClient(), []);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { actualMode, setMode } = useThemeMode();

    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [chat, setChat] = useState<ChatType | null>(null);
    const [participants, setParticipants] = useState<(ChatParticipant & { user: User })[]>([]);
    const [messages, setMessages] = useState<MessageWithSender[]>([]);
    const [loading, setLoading] = useState(true);
    const [typingUsers, setTypingUsers] = useState<string[]>([]);
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [confirmAction, setConfirmAction] = useState<{ type: 'block' | 'delete' | 'clear' | 'mute'; open: boolean }>({ type: 'delete', open: false });
    const [replyingTo, setReplyingTo] = useState<MessageWithSender | null>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const currentUserRef = useRef<User | null>(null);

    useEffect(() => {
        currentUserRef.current = currentUser;
    }, [currentUser]);

    const isDark = actualMode === 'dark';
    const colors = {
        bg: isDark ? '#0d1418' : '#f5f5f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        sidebarBg: isDark ? '#111b21' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        inputBg: isDark ? '#2a3942' : '#f0f2f5',
        border: isDark ? '#2a3942' : '#e9edef',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
        messageBg: isDark ? '#1a2330' : '#ffffff',
    };

    const iconBtnStyle = { width: 44, height: 44, borderRadius: '50%', transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.1)', bgcolor: colors.hover } };

    const otherParticipant = participants.find((p) => p.user_id !== currentUser?.id);
    const otherUser = otherParticipant?.user;
    const displayName = chat?.is_group ? chat.group_name : otherUser?.full_name || 'Chat';
    const avatarUrl = chat?.is_group ? chat.group_icon_url : otherUser?.profile_picture_url;
    const statusText = chat?.is_group ? `${participants.length} participants` : otherUser?.is_online ? 'Online' : '';

    const markMessagesAsRead = useCallback(async (msgs: MessageWithSender[], userId: string) => {
        const unreadMsgs = msgs.filter(m => m.sender_id !== userId && !m.status?.some(s => s.user_id === userId && s.is_read));
        if (unreadMsgs.length > 0) {
            const { error } = await supabase.from('message_status').upsert(
                unreadMsgs.map(m => ({
                    message_id: m.id,
                    user_id: userId,
                    is_read: true,
                    read_at: new Date().toISOString()
                })),
                { onConflict: 'message_id,user_id' }
            );
            if (error) console.error('Error marking as read:', error);
        }
    }, [supabase]);

    const fetchChatData = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push('/signin');
            return;
        }
        const { data: userProfile } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (userProfile) setCurrentUser(userProfile);
        const { data: chatData } = await supabase.from('chats').select('*').eq('id', chatId).single();
        if (chatData) setChat(chatData);
        const { data: participantsData } = await supabase.from('chat_participants').select('*, user:users(*)').eq('chat_id', chatId);
        if (participantsData) setParticipants(participantsData);

        const { data: messagesData, error: mError } = await supabase
            .from('messages')
            .select('*, sender:users(*), status:message_status(*), reply_to:messages(*)')
            .eq('chat_id', chatId)
            .order('created_at', { ascending: true });

        if (mError) console.error('Error fetching messages:', mError);
        if (messagesData) {
            // Filter out messages deleted for the current user
            const visibleMessages = messagesData.filter(m => !m.deleted_for?.includes(user.id));
            setMessages(visibleMessages);
            markMessagesAsRead(visibleMessages, user.id);
        }
        await supabase.from('chat_participants').update({ last_read_at: new Date().toISOString() }).eq('chat_id', chatId).eq('user_id', user.id);
        setLoading(false);
    }, [chatId, supabase, markMessagesAsRead, router]);

    useEffect(() => {
        fetchChatData();
    }, [fetchChatData]);

    useEffect(() => {
        console.log('Initializing real-time subscription for chat:', chatId);

        const channel = supabase.channel(`chat-${chatId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'messages'
            }, async (payload) => {
                const newMsg = (payload.new as any);
                if (newMsg && newMsg.chat_id !== chatId) return; // Filter in JS instead of Postgres

                console.log('Real-time message match in this chat:', payload.eventType, newMsg?.id);

                if (payload.eventType === 'INSERT') {
                    // Try to fetch full message details
                    try {
                        const { data: newMessage, error } = await supabase
                            .from('messages')
                            .select('*, sender:users(*), status:message_status(*), reply_to:messages(*)')
                            .eq('id', (payload.new as any).id)
                            .single();

                        if (newMessage && !error) {
                            const currentUserId = currentUserRef.current?.id;
                            if (!newMessage.deleted_for?.includes(currentUserId || '')) {
                                setMessages((prev) => {
                                    if (prev.some(m => m.id === newMessage.id)) return prev;
                                    return [...prev, newMessage];
                                });
                                if (currentUserId) markMessagesAsRead([newMessage], currentUserId);
                            }
                        } else {
                            // Fallback: If fetch fails, at least show the basic data from payload
                            setMessages((prev) => {
                                if (prev.some(m => m.id === payload.new.id)) return prev;
                                return [...prev, payload.new as MessageWithSender];
                            });
                        }
                    } catch (e) {
                        console.error('Error fetching message details:', e);
                    }
                } else if (payload.eventType === 'UPDATE') {
                    const updatedMsg = payload.new as any;
                    const currentUserId = currentUserRef.current?.id;
                    if (updatedMsg.deleted_for?.includes(currentUserId || '')) {
                        setMessages((prev) => prev.filter(m => m.id !== updatedMsg.id));
                    } else {
                        setMessages((prev) => prev.map(m => m.id === updatedMsg.id ? { ...m, ...updatedMsg } : m));
                    }
                } else if (payload.eventType === 'DELETE') {
                    setMessages((prev) => prev.filter(m => m.id !== payload.old.id));
                }
            })
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'message_status',
            }, (payload) => {
                const status = payload.new as { message_id: string };
                setMessages((prev) => prev.map(m => {
                    if (m.id === status.message_id) {
                        const existingStatus = m.status || [];
                        const updatedStatus = payload.eventType === 'INSERT' || payload.eventType === 'UPDATE'
                            ? [...existingStatus.filter(s => s.user_id !== (payload.new as any).user_id), payload.new as any]
                            : existingStatus.filter(s => s.id !== payload.old.id);
                        return { ...m, status: updatedStatus };
                    }
                    return m;
                }));
            })
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'typing_indicators'
            }, (payload) => {
                const indicator = payload.new as { user_id: string; chat_id: string; is_typing: boolean };
                if (indicator.chat_id !== chatId) return; // Filter in JS

                if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
                    if (indicator.user_id !== currentUserRef.current?.id) {
                        if (indicator.is_typing) {
                            setTypingUsers((prev) => [...new Set([...prev, indicator.user_id])]);
                        } else {
                            setTypingUsers((prev) => prev.filter((id) => id !== indicator.user_id));
                        }
                    }
                }
            })
            .subscribe((status, err) => {
                if (status === 'SUBSCRIBED') {
                    console.log('Successfully subscribed to real-time chat updates');
                } else if (status === 'CHANNEL_ERROR') {
                    console.error('Real-time subscription error:', err);
                } else {
                    console.log('Real-time subscription status:', status);
                }
            });

        return () => {
            console.log('Cleaning up real-time subscription for chat:', chatId);
            supabase.removeChannel(channel);
        };
    }, [chatId, supabase, markMessagesAsRead]);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const lastTypingTimeRef = useRef<number>(0);

    const handleSendMessage = async (text: string, file?: File) => {
        if ((!text.trim() && !file) || !currentUser) return;

        let fileUrl = null;
        let messageType = 'text';
        let fileName = null;
        let fileSize = null;

        if (file) {
            fileName = file.name;
            fileSize = file.size;

            // Determine type
            if (file.type.startsWith('image/')) messageType = 'image';
            else if (file.type.startsWith('video/')) messageType = 'video';
            else messageType = 'file';

            // Upload
            const fileExt = file.name.split('.').pop();
            const uniqueName = `${currentUser.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

            try {
                const { error: uploadError } = await supabase.storage.from('chat-media').upload(uniqueName, file);
                if (uploadError) throw uploadError;

                const { data } = supabase.storage.from('chat-media').getPublicUrl(uniqueName);
                fileUrl = data.publicUrl;
            } catch (err) {
                console.error("Upload failed", err);
                alert("Failed to upload file");
                return;
            }
        }

        const { data: msgData, error } = await supabase.from('messages').insert({
            chat_id: chatId,
            sender_id: currentUser.id,
            content_text: text.trim() || null,
            message_type: messageType,
            file_url: fileUrl,
            file_name: fileName,
            file_size: fileSize,
            reply_to_message_id: replyingTo?.id || null
        }).select('*, sender:users(*), status:message_status(*), reply_to:messages(*)').single();

        if (error) {
            console.error('Error sending message:', error);
        } else {
            if (msgData) {
                setMessages(prev => [...prev.filter(m => m.id !== msgData.id), msgData]);
            }
            handleTyping(false);
            lastTypingTimeRef.current = 0;
            setReplyingTo(null);
        }
    };

    const handleDeleteMessage = async (messageId: string, forEveryone: boolean) => {
        if (!currentUser) return;
        if (forEveryone) {
            await supabase.from('messages').update({ is_deleted: true }).eq('id', messageId);
        } else {
            const msg = messages.find(m => m.id === messageId);
            const deletedFor = [...new Set([...(msg?.deleted_for || []), currentUser.id])];
            await supabase.from('messages').update({ deleted_for: deletedFor }).eq('id', messageId);
            setMessages(prev => prev.filter(m => m.id !== messageId));
        }
    };

    const handleTyping = async (isTyping: boolean) => {
        if (!currentUser) return;
        const now = Date.now();
        if (isTyping && now - lastTypingTimeRef.current < 2000) return;
        if (isTyping) lastTypingTimeRef.current = now;
        else lastTypingTimeRef.current = 0;
        const { error } = await supabase.from('typing_indicators').upsert({
            chat_id: chatId,
            user_id: currentUser.id,
            is_typing: isTyping,
            updated_at: new Date().toISOString()
        }, { onConflict: 'chat_id,user_id' });
        if (error && error.code !== '409') console.error('Typing indicator error:', error);
    };

    const handleMute = async () => {
        if (!currentUser) return;
        const currentParticipant = participants.find(p => p.user_id === currentUser.id);
        const { error } = await supabase
            .from('chat_participants')
            .update({ is_muted: !currentParticipant?.is_muted })
            .eq('chat_id', chatId)
            .eq('user_id', currentUser.id);

        if (!error) {
            setParticipants(prev => prev.map(p => p.user_id === currentUser.id ? { ...p, is_muted: !p.is_muted } : p));
        }
        setMenuAnchor(null);
    };

    const handleBlock = async () => {
        if (!currentUser || !otherUser) return;
        const { error } = await supabase.from('blocked_users').insert({
            blocker_id: currentUser.id,
            blocked_id: otherUser.id
        });
        if (!error) {
            alert(`${otherUser.full_name} has been blocked`);
        }
        setConfirmAction({ ...confirmAction, open: false });
        setMenuAnchor(null);
    };

    const handleDeleteChat = async () => {
        if (!currentUser) return;
        try {
            const { error } = await supabase
                .from('chat_participants')
                .delete()
                .eq('chat_id', chatId)
                .eq('user_id', currentUser.id);

            if (error) throw error;
            router.replace('/chats');
        } catch (err: any) {
            console.error('Error deleting chat:', err);
            alert('Failed to delete chat: ' + (err.message || 'Unknown error'));
        } finally {
            setConfirmAction({ ...confirmAction, open: false });
            setMenuAnchor(null);
        }
    };

    const handleClearChat = async () => {
        if (!currentUser || messages.length === 0) {
            setConfirmAction({ ...confirmAction, open: false });
            setMenuAnchor(null);
            return;
        }

        const messagesToClear = [...messages];
        // Optimistically clear the UI
        setMessages([]);

        try {
            // Since we can't easily do bulk array updates with Supabase RPC or raw SQL here,
            // we update messages that are currently visible to the user.
            const promises = messagesToClear.map(msg => {
                const deletedFor = [...new Set([...(msg.deleted_for || []), currentUser.id])];
                return supabase.from('messages').update({ deleted_for: deletedFor }).eq('id', msg.id);
            });

            await Promise.all(promises);
        } catch (err: any) {
            console.error('Error clearing chat:', err);
            // Revert on error if needed, but usually better to just log
            alert('Failed to clear chat completely. Some messages may reappear.');
            fetchChatData();
        } finally {
            setConfirmAction({ ...confirmAction, open: false });
            setMenuAnchor(null);
        }
    };

    const handleLogout = async () => { await supabase.from('users').update({ is_online: false }).eq('id', currentUser?.id); await supabase.auth.signOut(); router.push('/signin'); };
    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    const typingNames = typingUsers.map((id) => participants.find((p) => p.user_id === id)?.user?.full_name).filter(Boolean).join(', ');

    if (loading) return <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: colors.bg }}><CircularProgress sx={{ color: '#00A884' }} /></Box>;

    return (
        <Box sx={{ height: '100vh', display: 'flex', bgcolor: colors.bg }}>
            {/* CHAT AREA */}
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 1.5, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                    <IconButton onClick={() => router.push('/chats')} sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.text }}><ArrowBack /></IconButton>

                    {!isSearching ? (
                        <>
                            <Avatar src={avatarUrl || undefined} sx={{ width: 44, height: 44, cursor: 'pointer', bgcolor: '#00A884' }} onClick={() => router.push(chat?.is_group ? `/chats/${chatId}/info` : `/profile/${otherUser?.id}`)}>
                                {chat?.is_group ? <Group /> : (displayName || 'U').charAt(0)}
                            </Avatar>
                            <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>{displayName}</Typography>
                                <Typography variant="caption" sx={{ color: otherUser?.is_online ? '#22c55e' : colors.textSecondary }}>{statusText}</Typography>
                            </Box>
                            <IconButton onClick={() => setIsSearching(true)} sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.textSecondary }}><Search /></IconButton>
                        </>
                    ) : (
                        <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TextField
                                fullWidth
                                autoFocus
                                size="small"
                                placeholder="Search messages..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                sx={{ '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, borderRadius: 2 } }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search sx={{ color: colors.textSecondary }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => { setIsSearching(false); setSearchQuery(''); }}><Close sx={{ fontSize: 20 }} /></IconButton>
                                        </InputAdornment>
                                    )
                                }}
                            />
                        </Box>
                    )}

                    <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.textSecondary }}><MoreVert /></IconButton>
                    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                        <MenuItem onClick={() => { setMenuAnchor(null); router.push(chat?.is_group ? `/chats/${chatId}/info` : `/profile/${otherUser?.id}`); }}><ListItemIcon><PersonOutline /></ListItemIcon>View Profile</MenuItem>
                        <MenuItem onClick={handleMute}><ListItemIcon><VolumeOff /></ListItemIcon>{participants.find(p => p.user_id === currentUser?.id)?.is_muted ? 'Unmute' : 'Mute'}</MenuItem>
                        <Divider />
                        <MenuItem onClick={() => setConfirmAction({ type: 'clear', open: true })}><ListItemIcon><Delete /></ListItemIcon>Clear Chat</MenuItem>
                        <MenuItem onClick={() => setConfirmAction({ type: 'delete', open: true })} sx={{ color: 'error.main' }}><ListItemIcon><Delete color="error" /></ListItemIcon>Delete Chat</MenuItem>
                        {!chat?.is_group && <MenuItem onClick={() => setConfirmAction({ type: 'block', open: true })} sx={{ color: 'error.main' }}><ListItemIcon><Block color="error" /></ListItemIcon>Block</MenuItem>}
                    </Menu>
                </Box>

                {/* Messages */}
                <Box sx={{ flexGrow: 1, overflow: 'auto', px: 3, py: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {messages
                        .filter(msg => {
                            const isSearchMatch = !searchQuery || (msg.content_text && msg.content_text.toLowerCase().includes(searchQuery.toLowerCase()));
                            const isNotDeletedForMe = !msg.deleted_for?.includes(currentUser?.id || '');
                            return isSearchMatch && isNotDeletedForMe;
                        })
                        .map((msg, index, filteredArr) => {
                            const showDate = index === 0 || new Date(msg.created_at).toDateString() !== new Date(filteredArr[index - 1].created_at).toDateString();
                            return (
                                <Box key={msg.id}>
                                    {showDate && (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                                            <Typography variant="caption" sx={{ bgcolor: colors.cardBg, px: 3, py: 0.75, borderRadius: 3, color: colors.textSecondary, boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.08)' }}>
                                                {new Date(msg.created_at).toDateString() === new Date().toDateString() ? 'TODAY' : new Date(msg.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()}
                                            </Typography>
                                        </Box>
                                    )}
                                    <MessageBubble
                                        message={msg}
                                        isOwn={msg.sender_id === currentUser?.id}
                                        showSenderName={chat?.is_group && msg.sender_id !== currentUser?.id}
                                        searchQuery={searchQuery}
                                        onReply={setReplyingTo}
                                        onDelete={handleDeleteMessage}
                                    />
                                </Box>
                            );
                        })}
                    <div ref={messagesEndRef} />
                </Box>

                {/* Typing Indicator */}
                {typingNames && <Box sx={{ px: 3, py: 0.5 }}><Typography variant="caption" sx={{ color: '#00A884', fontStyle: 'italic' }}>{typingNames} is typing...</Typography></Box>}

                {/* Input */}
                <MessageInput
                    onSend={handleSendMessage}
                    onTyping={handleTyping}
                    replyingTo={replyingTo}
                    onCancelReply={() => setReplyingTo(null)}
                />
            </Box>

            {/* Confirmation Dialog */}
            <Dialog open={confirmAction.open} onClose={() => setConfirmAction({ ...confirmAction, open: false })}>
                <DialogTitle sx={{ fontWeight: 600 }}>
                    {confirmAction.type === 'delete' ? 'Delete Chat?' : confirmAction.type === 'block' ? 'Block User?' : 'Clear Chat?'}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {confirmAction.type === 'delete'
                            ? 'Are you sure you want to delete this chat? This action cannot be undone.'
                            : confirmAction.type === 'block'
                                ? `Are you sure you want to block ${otherUser?.full_name}? you won't be able to send or receive messages from them.`
                                : 'Are you sure you want to clear all messages in this chat?'}
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setConfirmAction({ ...confirmAction, open: false })} sx={{ color: colors.textSecondary }}>Cancel</Button>
                    <Button
                        onClick={confirmAction.type === 'delete' ? handleDeleteChat : confirmAction.type === 'block' ? handleBlock : handleClearChat}
                        color="error"
                        variant="contained"
                        sx={{ borderRadius: 2 }}
                    >
                        {confirmAction.type === 'delete' ? 'Delete' : confirmAction.type === 'block' ? 'Block' : 'Clear'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
