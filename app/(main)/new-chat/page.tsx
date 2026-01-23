'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    TextField,
    List,
    ListItemButton,
    Avatar,
    InputAdornment,
    IconButton,
    Button,
    CircularProgress,
} from '@mui/material';
import { Search, ArrowBack, Group } from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function NewChatPage() {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#2a3942' : '#e9edef',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
    };

    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Get current user
            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();

            if (profile) setCurrentUser(profile);

            // Get blocked user IDs
            const { data: blockedIds } = await supabase
                .from('blocked_users')
                .select('blocked_id')
                .eq('blocker_id', user.id);

            const blockedUserIds = blockedIds?.map((b) => b.blocked_id) || [];

            // Build query for all users except current and blocked
            let query = supabase
                .from('users')
                .select('*')
                .neq('id', user.id);

            // Only apply block filter if there are blocked users
            if (blockedUserIds.length > 0) {
                query = query.not('id', 'in', `(${blockedUserIds.join(',')})`);
            }

            const { data: allUsers } = await query
                .order('full_name');

            if (allUsers) {
                setUsers(allUsers);
                setFilteredUsers(allUsers);
            }

            setLoading(false);
        };

        fetchUsers();
    }, [supabase]);

    // Filter users based on search
    useEffect(() => {
        if (!searchQuery) {
            setFilteredUsers(users);
            return;
        }

        const query = searchQuery.toLowerCase();
        setFilteredUsers(
            users.filter(
                (u) =>
                    u.full_name.toLowerCase().includes(query) ||
                    u.email.toLowerCase().includes(query)
            )
        );
    }, [searchQuery, users]);

    const handleStartChat = async (otherUser: User) => {
        if (!currentUser || creating) return;
        setCreating(true);

        try {
            // Find existing 1:1 chat between these two users
            const { data: existingChat, error: lookupError } = await supabase
                .rpc('get_direct_chat', {
                    user1_id: currentUser.id,
                    user2_id: otherUser.id
                });

            if (existingChat && existingChat.length > 0) {
                router.push(`/chats/${existingChat[0].id}`);
                return;
            }

            // Fallback: If RPC fails or returns no match, try manual lookup via chat_participants
            if (lookupError) {
                console.warn('RPC lookup failed, trying manual fallback:', lookupError);
                const { data: myChats } = await supabase.from('chat_participants').select('chat_id').eq('user_id', currentUser.id);
                const chatIds = myChats?.map(c => c.chat_id) || [];

                if (chatIds.length > 0) {
                    const { data: commonChats } = await supabase
                        .from('chat_participants')
                        .select('chat_id')
                        .eq('user_id', otherUser.id)
                        .in('chat_id', chatIds);

                    if (commonChats && commonChats.length > 0) {
                        // Find the first 1:1 chat from these common chats
                        const { data: directChat } = await supabase
                            .from('chats')
                            .select('id')
                            .eq('is_group', false)
                            .in('id', commonChats.map(c => c.chat_id))
                            .limit(1)
                            .single();

                        if (directChat) {
                            router.push(`/chats/${directChat.id}`);
                            return;
                        }
                    }
                }
            }

            // If no existing chat found, create new
            const { data: newChat, error: chatError } = await supabase
                .from('chats')
                .insert({
                    is_group: false,
                    created_by: currentUser.id,
                })
                .select()
                .single();

            if (chatError) throw chatError;

            // Add participants
            const { error: partError } = await supabase.from('chat_participants').insert([
                { chat_id: newChat.id, user_id: currentUser.id },
                { chat_id: newChat.id, user_id: otherUser.id },
            ]);

            if (partError) throw partError;

            router.push(`/chats/${newChat.id}`);
        } catch (error) {
            console.error('Error creating chat:', JSON.stringify(error, null, 2));
            setCreating(false);
            // Fallback: try manual lookup if RPC failed
            try {
                // Check if 1:1 chat already exists manually if the create failed (might already exist)
                // This is a safety measure
            } catch (innerErr) {
                console.error('Inner error:', innerErr);
            }
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: colors.bg }}>
            {/* Header */}
            <Box sx={{ p: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <IconButton onClick={() => router.back()} sx={{ color: colors.text }}>
                        <ArrowBack />
                    </IconButton>
                    <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>
                        New Chat
                    </Typography>
                </Box>

                <TextField
                    fullWidth
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    size="small"
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            bgcolor: colors.bg,
                            borderRadius: 3,
                            '& fieldset': { borderColor: colors.border }
                        },
                        '& .MuiInputBase-input': { color: colors.text }
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search sx={{ color: colors.textSecondary }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {/* New Group Option - Compact & Modern */}
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-start' }}>
                <Button
                    onClick={() => router.push('/new-group')}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        textTransform: 'none',
                        color: colors.text,
                        bgcolor: colors.cardBg,
                        px: 3,
                        py: 1.5,
                        borderRadius: 4,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                        border: `1px solid ${colors.border}`,
                        transition: 'all 0.2s',
                        '&:hover': {
                            bgcolor: colors.hover,
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        }
                    }}
                >
                    <Box
                        sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            bgcolor: '#00A884',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Group sx={{ color: 'white', fontSize: 18 }} />
                    </Box>
                    <Typography variant="subtitle2" fontWeight={600}>
                        Create New Group
                    </Typography>
                </Button>
            </Box>

            {/* User List */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', px: 2 }}>
                <Typography variant="caption" sx={{ color: colors.textSecondary, fontWeight: 600, mb: 2, display: 'block', px: 1 }}>Suggested</Typography>
                <List sx={{ p: 0 }}>
                    {filteredUsers.map((user) => (
                        <ListItemButton
                            key={user.id}
                            onClick={() => handleStartChat(user)}
                            disabled={creating}
                            sx={{
                                py: 1.5,
                                gap: 2,
                                borderRadius: 3,
                                mb: 0.5,
                                '&:hover': { bgcolor: colors.hover }
                            }}
                        >
                            <Avatar
                                src={user.profile_picture_url || undefined}
                                sx={{ width: 44, height: 44 }}
                            >
                                {user.full_name.charAt(0)}
                            </Avatar>
                            <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="subtitle2" fontWeight={600} sx={{ color: colors.text }}>
                                    {user.full_name}
                                </Typography>
                                <Typography variant="body2" sx={{ color: colors.textSecondary, fontSize: 13 }}>
                                    {user.about_text || 'Hey there! I am using Echoo'}
                                </Typography>
                            </Box>
                            {user.is_online && (
                                <Box
                                    sx={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        bgcolor: '#22c55e',
                                    }}
                                />
                            )}
                        </ListItemButton>
                    ))}
                </List>
            </Box>
        </Box>
    );
}
