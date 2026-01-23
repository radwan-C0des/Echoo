'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
    Box,
    Typography,
    TextField,
    IconButton,
    Tabs,
    Tab,
    InputAdornment,
    Tooltip,
    Button,
} from '@mui/material';
import {
    Search,
    Add,
    MenuOpen,
    Chat,
    Lock,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import ChatList from '@/components/chat/ChatList';
import type { ChatWithParticipants, User } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';
import Logo from '@/components/ui/Logo';
import { useLayoutContext } from '@/context/LayoutContext';

export default function ChatsPage() {
    const router = useRouter();
    const pathname = usePathname();
    const supabase = useMemo(() => createClient(), []);
    const { actualMode, setMode } = useThemeMode();

    const [chats, setChats] = useState<ChatWithParticipants[]>([]);
    const [filteredChats, setFilteredChats] = useState<ChatWithParticipants[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [tabValue, setTabValue] = useState(0);

    const { isSidebarOpen, setSidebarOpen: setIsSidebarOpen } = useLayoutContext();

    const isDark = actualMode === 'dark';

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        sidebarBg: isDark ? '#111b21' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        inputBg: isDark ? '#2a3942' : '#f0f2f5',
        border: isDark ? '#2a3942' : '#e9edef',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
    };

    const fetchChats = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push('/signin');
            return;
        }

        const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (profile) setCurrentUser(profile);

        const { data: participations } = await supabase
            .from('chat_participants')
            .select(`chat_id, is_archived, is_pinned, is_muted, last_read_at, chats (id, is_group, group_name, group_icon_url, created_at, updated_at)`)
            .eq('user_id', user.id);

        if (!participations) { setLoading(false); return; }

        const chatPromises = participations.map(async (p) => {
            const chat = p.chats as unknown as ChatWithParticipants;
            if (!chat) return null;

            const { data: participants } = await supabase.from('chat_participants').select(`*, user:users (*)`).eq('chat_id', chat.id);
            const { data: lastMessage } = await supabase.from('messages').select('*').eq('chat_id', chat.id).order('created_at', { ascending: false }).limit(1).single();
            const { count: unreadCount } = await supabase.from('messages').select('*', { count: 'exact', head: true }).eq('chat_id', chat.id).neq('sender_id', user.id).gt('created_at', p.last_read_at || '1970-01-01');

            return { ...chat, participants: participants || [], last_message: lastMessage || undefined, unread_count: unreadCount || 0, is_archived: p.is_archived, is_pinned: p.is_pinned, is_muted: p.is_muted } as ChatWithParticipants & { is_archived: boolean; is_pinned: boolean };
        });

        const resolvedChats = (await Promise.all(chatPromises)).filter(Boolean) as (ChatWithParticipants & { is_archived: boolean; is_pinned: boolean })[];
        resolvedChats.sort((a, b) => { if (a.is_pinned && !b.is_pinned) return -1; if (!a.is_pinned && b.is_pinned) return 1; return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(); });

        setChats(resolvedChats);
        setFilteredChats(resolvedChats);
        setLoading(false);
    }, [supabase]);

    useEffect(() => {
        fetchChats();

        console.log('Initializing chat list real-time sync...');
        const channel = supabase.channel('chats-list-sync')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
                console.log('Message change detected in list:', payload.eventType);
                fetchChats();
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'chats' }, () => {
                fetchChats();
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_participants' }, () => {
                fetchChats();
            })
            .subscribe((status) => {
                console.log('Chat list sync status:', status);
            });

        return () => {
            console.log('Cleaning up chat list sync');
            supabase.removeChannel(channel);
        };
    }, [fetchChats, supabase]);

    useEffect(() => {
        let filtered = [...chats];
        if (tabValue === 1) filtered = filtered.filter((c) => c.is_group);
        else if (tabValue === 2) filtered = filtered.filter((c) => (c as ChatWithParticipants & { is_archived: boolean }).is_archived);
        else filtered = filtered.filter((c) => !(c as ChatWithParticipants & { is_archived: boolean }).is_archived);
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((chat) => {
                if (chat.is_group && chat.group_name) return chat.group_name.toLowerCase().includes(query);
                const otherParticipant = chat.participants.find((p) => p.user_id !== currentUser?.id);
                return otherParticipant?.user?.full_name?.toLowerCase().includes(query);
            });
        }
        setFilteredChats(filtered);
    }, [chats, searchQuery, tabValue, currentUser]);

    const handleLogout = async () => {
        await supabase.from('users').update({ is_online: false }).eq('id', currentUser?.id);
        await supabase.auth.signOut();
        router.push('/signin');
    };

    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    // Icon button style with animation
    const iconBtnStyle = {
        width: 44, height: 44, borderRadius: '50%',
        transition: 'all 0.2s ease',
        '&:hover': { transform: 'scale(1.1)', bgcolor: colors.hover },
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', bgcolor: colors.bg }}>
            {/* CHAT LIST PANEL */}
            <Box sx={{
                width: { xs: '100%', md: isSidebarOpen ? 340 : 0 },
                opacity: { xs: 1, md: isSidebarOpen ? 1 : 0 },
                bgcolor: colors.cardBg,
                borderRight: { xs: 'none', md: isSidebarOpen ? `1px solid ${colors.border}` : 'none' },
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.3s ease-in-out, opacity 0.3s ease-in-out',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                maxWidth: { xs: '100%', md: 340 } // Ensure max width on desktop
            }}>
                {/* Header */}
                <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1, minWidth: { xs: '100%', md: 340 } }}>
                    <Box sx={{ display: { xs: 'block', md: 'none' }, mr: 1 }}>
                        <Logo size={32} color="white" sx={{ bgcolor: '#00A884', borderRadius: 1, p: 0.5 }} />
                    </Box>
                    <Typography variant="h6" fontWeight={600} sx={{ color: colors.text, flexGrow: 1 }}>Chats</Typography>
                    <Tooltip title="New Chat">
                        <IconButton onClick={() => router.push('/new-chat')} sx={{ ...iconBtnStyle, width: 36, height: 36, bgcolor: '#00A884', color: 'white', '&:hover': { bgcolor: '#008f6f', transform: 'scale(1.1)' } }}>
                            <Add />
                        </IconButton>
                    </Tooltip>
                    <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                        <Tooltip title="Collapse sidebar">
                            <IconButton onClick={() => setIsSidebarOpen(false)} sx={{ ...iconBtnStyle, width: 36, height: 36, color: colors.textSecondary }}>
                                <MenuOpen />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>

                {/* Search */}
                <Box sx={{ px: 2, pb: 1.5 }}>
                    <TextField fullWidth placeholder="Search or start a new chat" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} size="small"
                        sx={{ '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, borderRadius: 3, '& fieldset': { border: 'none' } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: colors.textSecondary }} /></InputAdornment> }}
                    />
                </Box>

                {/* Tabs */}
                <Box sx={{ px: 2 }}>
                    <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)}
                        sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0.5, px: 2, fontSize: 13, fontWeight: 500, textTransform: 'none', borderRadius: 2, color: colors.textSecondary, transition: 'all 0.2s', '&.Mui-selected': { color: 'white', bgcolor: '#00A884' }, '&:hover': { bgcolor: colors.hover } }, '& .MuiTabs-indicator': { display: 'none' } }}
                    >
                        <Tab label="All Chats" />
                        <Tab label="Groups" />
                        <Tab label="Archived" />
                    </Tabs>
                </Box>

                {/* Chat List */}
                <Box sx={{ flexGrow: 1, overflow: 'auto', mt: 1, pb: { xs: 8, md: 0 } }}> {/* Add padding bottom for mobile nav */}
                    {filteredChats.length > 0 ? (
                        <ChatList chats={filteredChats} currentUserId={currentUser?.id || ''} onChatClick={(chatId) => router.push(`/chats/${chatId}`)} />
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50%', color: colors.textSecondary }}>
                            <Chat sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
                            <Typography variant="body2">No chats yet</Typography>
                        </Box>
                    )}
                </Box>
            </Box>

            {/* RIGHT PANEL - Welcome Screen */}
            <Box sx={{
                flexGrow: 1,
                display: { xs: 'none', md: 'flex' }, // Hide on mobile
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: colors.bg,
                p: 4
            }}>
                <Box sx={{ width: 100, height: 100, borderRadius: '50%', bgcolor: isDark ? 'rgba(0,168,132,0.15)' : '#e8f5f2', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3, boxShadow: '0 8px 32px rgba(0,168,132,0.15)' }}>
                    <Chat sx={{ fontSize: 48, color: '#00A884' }} />
                </Box>
                <Typography variant="h4" fontWeight={500} sx={{ mb: 2, color: colors.text }}>Select a chat to start messaging</Typography>
                <Typography variant="body1" textAlign="center" sx={{ maxWidth: 400, mb: 4, color: colors.textSecondary }}>
                    Connect with your team, share files, and collaborate in real-time. Your messages are end-to-end encrypted.
                </Typography>
                <Button
                    onClick={() => router.push('/new-chat')}
                    startIcon={<Add />}
                    sx={{
                        bgcolor: '#00A884',
                        color: 'white',
                        px: 4,
                        py: 1.5,
                        borderRadius: 3,
                        textTransform: 'none',
                        fontWeight: 600,
                        boxShadow: '0 4px 16px rgba(0,168,132,0.3)',
                        transition: 'all 0.2s',
                        '&:hover': {
                            bgcolor: '#008f6f',
                            transform: 'scale(1.05)',
                            boxShadow: '0 6px 20px rgba(0,168,132,0.4)'
                        }
                    }}
                >
                    Start New Conversation
                </Button>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 3, color: colors.textSecondary }}>
                    <Lock sx={{ fontSize: 16 }} />
                    <Typography variant="caption">END-TO-END ENCRYPTED</Typography>
                </Box>
            </Box>
        </Box>
    );
}
