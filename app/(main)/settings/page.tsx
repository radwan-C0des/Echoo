'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    Avatar,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Switch,
    Divider,
    Tooltip,
    CircularProgress,
} from '@mui/material';
import {
    ArrowBack,
    Person,
    Lock,
    Notifications,
    DataUsage,
    Help,
    Chat,
    AutoStories,
    Settings,
    DarkMode,
    LightMode,
    Logout,
    ChevronRight,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function SettingsPage() {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);
    const { actualMode, setMode } = useThemeMode();

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const isDark = actualMode === 'dark';
    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        sidebarBg: isDark ? '#111b21' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#2a3942' : '#e9edef',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
    };

    const iconBtnStyle = {
        width: 44, height: 44, borderRadius: '50%',
        transition: 'all 0.2s ease',
        '&:hover': { transform: 'scale(1.1)', bgcolor: colors.hover },
    };

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (!authUser) { router.push('/signin'); return; }
            const { data: profile } = await supabase.from('users').select('*').eq('id', authUser.id).single();
            if (profile) setUser(profile);
            setLoading(false);
        };
        fetchUser();
    }, [router, supabase]);

    const handleLogout = async () => {
        await supabase.from('users').update({ is_online: false }).eq('id', user?.id);
        await supabase.auth.signOut();
        router.push('/signin');
    };

    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    if (loading) {
        return <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: colors.bg }}><CircularProgress sx={{ color: '#00A884' }} /></Box>;
    }

    return (
        <Box sx={{ height: '100dvh', display: 'flex', bgcolor: colors.bg }}>
            {/* MAIN CONTENT */}
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                    <IconButton onClick={() => router.back()} sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.text }}><ArrowBack /></IconButton>
                    <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>Settings</Typography>
                </Box>

                <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
                    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
                        {/* Profile Card */}
                        <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, p: 2, mb: 3, boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)', cursor: 'pointer', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-2px)' } }} onClick={() => router.push('/profile')}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar src={user?.profile_picture_url || undefined} sx={{ width: 64, height: 64, bgcolor: '#00A884' }}>{user?.full_name?.charAt(0)}</Avatar>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>{user?.full_name}</Typography>
                                    <Typography variant="body2" sx={{ color: colors.textSecondary }}>{user?.about_text || 'Hey there! I am using Echoo'}</Typography>
                                </Box>
                                <ChevronRight sx={{ color: colors.textSecondary }} />
                            </Box>
                        </Box>

                        {/* Theme Toggle */}
                        <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, p: 2, mb: 3, boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {isDark ? <DarkMode sx={{ color: '#00A884' }} /> : <LightMode sx={{ color: '#00A884' }} />}
                                    </Box>
                                    <Box>
                                        <Typography variant="body1" fontWeight={500} sx={{ color: colors.text }}>Dark Mode</Typography>
                                        <Typography variant="caption" sx={{ color: colors.textSecondary }}>Switch between light and dark themes</Typography>
                                    </Box>
                                </Box>
                                <Switch checked={isDark} onChange={toggleTheme} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                            </Box>
                        </Box>

                        {/* Settings List */}
                        <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, overflow: 'hidden', boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)' }}>
                            <List disablePadding>
                                {/* Profile */}
                                <ListItemButton onClick={() => router.push('/profile')} sx={{ py: 1.5, transition: 'all 0.2s', '&:hover': { bgcolor: colors.hover } }}>
                                    <ListItemIcon>
                                        <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Person sx={{ color: '#00A884' }} />
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Profile</Typography>} secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>View and edit your profile</Typography>} />
                                    <ChevronRight sx={{ color: colors.textSecondary }} />
                                </ListItemButton>
                                <Divider sx={{ ml: 9, borderColor: colors.border }} />

                                {/* Privacy */}
                                <ListItemButton onClick={() => router.push('/settings/privacy')} sx={{ py: 1.5, transition: 'all 0.2s', '&:hover': { bgcolor: colors.hover } }}>
                                    <ListItemIcon>
                                        <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Lock sx={{ color: '#00A884' }} />
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Privacy</Typography>} secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Last seen, profile photo, about</Typography>} />
                                    <ChevronRight sx={{ color: colors.textSecondary }} />
                                </ListItemButton>
                                <Divider sx={{ ml: 9, borderColor: colors.border }} />

                                {/* Notifications */}
                                <ListItemButton onClick={() => router.push('/settings/notifications')} sx={{ py: 1.5, transition: 'all 0.2s', '&:hover': { bgcolor: colors.hover } }}>
                                    <ListItemIcon>
                                        <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Notifications sx={{ color: '#00A884' }} />
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Notifications</Typography>} secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Message, group & call tones</Typography>} />
                                    <ChevronRight sx={{ color: colors.textSecondary }} />
                                </ListItemButton>
                                <Divider sx={{ ml: 9, borderColor: colors.border }} />

                                {/* Storage */}
                                <ListItemButton onClick={() => router.push('/settings/storage')} sx={{ py: 1.5, transition: 'all 0.2s', '&:hover': { bgcolor: colors.hover } }}>
                                    <ListItemIcon>
                                        <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <DataUsage sx={{ color: '#00A884' }} />
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Storage and Data</Typography>} secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Network usage, auto-download</Typography>} />
                                    <ChevronRight sx={{ color: colors.textSecondary }} />
                                </ListItemButton>
                                <Divider sx={{ ml: 9, borderColor: colors.border }} />

                                {/* Help */}
                                <ListItemButton onClick={() => router.push('/settings/help')} sx={{ py: 1.5, transition: 'all 0.2s', '&:hover': { bgcolor: colors.hover } }}>
                                    <ListItemIcon>
                                        <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Help sx={{ color: '#00A884' }} />
                                        </Box>
                                    </ListItemIcon>
                                    <ListItemText primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Help</Typography>} secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>FAQ, contact us, privacy policy</Typography>} />
                                    <ChevronRight sx={{ color: colors.textSecondary }} />
                                </ListItemButton>
                            </List>
                        </Box>

                        {/* Logout Button */}
                        <Box sx={{ mt: 3, bgcolor: colors.cardBg, borderRadius: 3, overflow: 'hidden', boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)' }}>
                            <ListItemButton onClick={handleLogout} sx={{ py: 1.5, transition: 'all 0.2s', '&:hover': { bgcolor: 'rgba(239,68,68,0.1)' } }}>
                                <ListItemIcon>
                                    <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Logout sx={{ color: '#ef4444' }} />
                                    </Box>
                                </ListItemIcon>
                                <ListItemText primary={<Typography fontWeight={500} sx={{ color: '#ef4444' }}>Log Out</Typography>} />
                            </ListItemButton>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
