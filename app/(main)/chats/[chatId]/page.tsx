'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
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
    EmojiEmotions,
    Chat,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import MessageBubble from '@/components/chat/MessageBubble';
import MessageInput from '@/components/chat/MessageInput';
import type { User, Chat as ChatType, MessageWithSender, ChatParticipant } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function ChatPage() {
    const router = useRouter();
    const params = useParams();
    const chatId = params.chatId as string;
    const supabase = createClient();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { actualMode, setMode } = useThemeMode();

    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [chat, setChat] = useState<ChatType | null>(null);
    const [participants, setParticipants] = useState<(ChatParticipant & { user: User })[]>([]);
    const [messages, setMessages] = useState<MessageWithSender[]>([]);
    const [loading, setLoading] = useState(true);
    const [typingUsers, setTypingUsers] = useState<string[]>([]);
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

    const fetchChatData = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: userProfile } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (userProfile) setCurrentUser(userProfile);
        const { data: chatData } = await supabase.from('chats').select('*').eq('id', chatId).single();
        if (chatData) setChat(chatData);
        const { data: participantsData } = await supabase.from('chat_participants').select('*, user:users(*)').eq('chat_id', chatId);
        if (participantsData) setParticipants(participantsData);
        const { data: messagesData, error: mError } = await supabase.from('messages').select('*, sender:users(*)').eq('chat_id', chatId).order('created_at', { ascending: true });
        if (mError) console.error('Error fetching messages:', mError);
        if (messagesData) setMessages(messagesData);
        await supabase.from('chat_participants').update({ last_read_at: new Date().toISOString() }).eq('chat_id', chatId).eq('user_id', user.id);
        setLoading(false);
    }, [chatId, supabase]);

    useEffect(() => {
        fetchChatData();

        // Subscribe to new messages
        const channel = supabase.channel(`chat-${chatId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `chat_id=eq.${chatId}`
            }, async (payload) => {
                // Fetch the sender info for the new message to display properly
                const { data: newMessage, error } = await supabase
                    .from('messages')
                    .select('*, sender:users(*)')
                    .eq('id', payload.new.id)
                    .single();

                if (newMessage && !error) {
                    setMessages((prev) => {
                        // Avoid duplicates if the local insert already added it
                        if (prev.some(m => m.id === newMessage.id)) return prev;
                        return [...prev, newMessage];
                    });
                }
            })
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'typing_indicators',
                filter: `chat_id=eq.${chatId}`
            }, (payload) => {
                if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
                    const indicator = payload.new as { user_id: string; is_typing: boolean };
                    if (indicator.user_id !== currentUser?.id) {
                        if (indicator.is_typing) {
                            setTypingUsers((prev) => [...new Set([...prev, indicator.user_id])]);
                        } else {
                            setTypingUsers((prev) => prev.filter((id) => id !== indicator.user_id));
                        }
                    }
                }
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    console.log('Successfully subscribed to real-time chat updates');
                }
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [chatId, currentUser?.id, fetchChatData, supabase]);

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

        const { error } = await supabase.from('messages').insert({
            chat_id: chatId,
            sender_id: currentUser.id,
            content_text: text.trim() || null,
            message_type: messageType,
            file_url: fileUrl,
            file_name: fileName,
            file_size: fileSize
        });

        if (error) {
            console.error('Error sending message:', {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint
            });
        } else {
            handleTyping(false);
            lastTypingTimeRef.current = 0; // Reset throttle
        }
    };

    const handleTyping = async (isTyping: boolean) => {
        if (!currentUser) return;

        // Throttling: prevent spamming the server
        const now = Date.now();
        if (isTyping && now - lastTypingTimeRef.current < 2000) return; // Wait 2s between updates

        if (isTyping) lastTypingTimeRef.current = now;
        else lastTypingTimeRef.current = 0;

        // Use 'ignore' option effectively by catching the specific error
        const { error } = await supabase.from('typing_indicators').upsert({
            chat_id: chatId,
            user_id: currentUser.id,
            is_typing: isTyping,
            updated_at: new Date().toISOString()
        }, { onConflict: 'chat_id,user_id' });

        // Benign error suppression: 409 means "simultaneous update", which is fine for typing status
        if (error && error.code !== '409') {
            console.error('Typing indicator error:', error);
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
                    <Avatar src={avatarUrl || undefined} sx={{ width: 44, height: 44, cursor: 'pointer', bgcolor: '#00A884' }} onClick={() => router.push(chat?.is_group ? `/chats/${chatId}/info` : `/profile/${otherUser?.id}`)}>
                        {chat?.is_group ? <Group /> : (displayName || 'U').charAt(0)}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>{displayName}</Typography>
                        <Typography variant="caption" sx={{ color: otherUser?.is_online ? '#22c55e' : colors.textSecondary }}>{statusText}</Typography>
                    </Box>
                    <IconButton sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.textSecondary }}><Search /></IconButton>
                    <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.textSecondary }}><MoreVert /></IconButton>
                    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                        <MenuItem onClick={() => { setMenuAnchor(null); router.push(`/profile/${otherUser?.id}`); }}><ListItemIcon><PersonOutline /></ListItemIcon>View Profile</MenuItem>
                        <MenuItem><ListItemIcon><VolumeOff /></ListItemIcon>Mute</MenuItem>
                        <Divider />
                        <MenuItem sx={{ color: 'error.main' }}><ListItemIcon><Delete color="error" /></ListItemIcon>Delete Chat</MenuItem>
                        {!chat?.is_group && <MenuItem sx={{ color: 'error.main' }}><ListItemIcon><Block color="error" /></ListItemIcon>Block</MenuItem>}
                    </Menu>
                </Box>

                {/* Messages */}
                <Box sx={{ flexGrow: 1, overflow: 'auto', px: 3, py: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {messages.map((msg, index) => {
                        const showDate = index === 0 || new Date(msg.created_at).toDateString() !== new Date(messages[index - 1].created_at).toDateString();
                        return (
                            <Box key={msg.id}>
                                {showDate && (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                                        <Typography variant="caption" sx={{ bgcolor: colors.cardBg, px: 3, py: 0.75, borderRadius: 3, color: colors.textSecondary, boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.08)' }}>
                                            {new Date(msg.created_at).toDateString() === new Date().toDateString() ? 'TODAY' : new Date(msg.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()}
                                        </Typography>
                                    </Box>
                                )}
                                <MessageBubble message={msg} isOwn={msg.sender_id === currentUser?.id} showSenderName={chat?.is_group && msg.sender_id !== currentUser?.id} />
                            </Box>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </Box>

                {/* Typing Indicator */}
                {typingNames && <Box sx={{ px: 3, py: 0.5 }}><Typography variant="caption" sx={{ color: '#00A884', fontStyle: 'italic' }}>{typingNames} is typing...</Typography></Box>}

                {/* Input */}
                <MessageInput onSend={handleSendMessage} onTyping={handleTyping} />
            </Box>
        </Box>
    );
}
