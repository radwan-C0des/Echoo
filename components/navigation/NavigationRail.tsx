'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Box, IconButton, Avatar, Badge, Tooltip } from '@mui/material';
import Logo from '@/components/ui/Logo';
import {
    Chat,
    AutoStories,
    Settings,
    AdminPanelSettings,
    Logout,
    DarkMode,
    LightMode,
} from '@mui/icons-material';
import { useThemeMode } from '@/theme/ThemeRegistry';
import type { User } from '@/types/database';
import { useLayoutContext } from '@/context/LayoutContext';

interface NavigationRailProps {
    user: User | null;
    onLogout: () => void;
}

export default function NavigationRail({ user, onLogout }: NavigationRailProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { actualMode, setMode } = useThemeMode();
    const { setSidebarOpen } = useLayoutContext();
    const isDark = actualMode === 'dark';

    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    const colors = {
        sidebarBg: isDark ? '#111b21' : '#ffffff',
        border: isDark ? '#2a3942' : '#e9edef',
        textSecondary: isDark ? '#8696a0' : '#667781',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
    };

    // Icon button style with animation
    const iconBtnStyle = {
        width: 44, height: 44, borderRadius: '50%',
        transition: 'all 0.2s ease',
        '&:hover': { transform: 'scale(1.1)', bgcolor: colors.hover },
    };

    return (
        <Box sx={{
            width: 72,
            bgcolor: colors.sidebarBg,
            borderRight: `1px solid ${colors.border}`,
            display: { xs: 'none', md: 'flex' }, // Hidden on mobile, flex on desktop
            flexDirection: 'column',
            alignItems: 'center',
            py: 2,
            gap: 1,
            zIndex: 1200,
            height: '100vh',
            flexShrink: 0
        }}>
            {/* Logo */}
            <Box sx={{ mb: 2 }}>
                <Logo size={44} color="white" sx={{ bgcolor: '#00A884', borderRadius: 2, p: 0.5, boxShadow: '0 4px 12px rgba(0,168,132,0.3)' }} />
            </Box>

            {/* User Avatar - Click to open Profile */}
            <Tooltip title="Profile" placement="right">
                <IconButton onClick={() => router.push('/profile')} sx={{ ...iconBtnStyle, p: 0.5 }}>
                    <Badge overlap="circular" anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} variant="dot" sx={{ '& .MuiBadge-badge': { bgcolor: '#22c55e', border: '2px solid', borderColor: colors.sidebarBg } }}>
                        <Avatar src={user?.profile_picture_url || undefined} sx={{ width: 40, height: 40, bgcolor: '#00A884' }}>
                            {user?.full_name?.charAt(0)}
                        </Avatar>
                    </Badge>
                </IconButton>
            </Tooltip>

            <Box sx={{ flexGrow: 1 }} />

            {/* Navigation Icons */}
            <Tooltip title="Chats" placement="right">
                <IconButton
                    onClick={() => {
                        setSidebarOpen(true);
                        router.push('/chats');
                    }}
                    sx={{ ...iconBtnStyle, bgcolor: pathname === '/chats' ? '#00A884' : 'transparent', color: pathname === '/chats' ? 'white' : colors.textSecondary, '&:hover': { bgcolor: pathname === '/chats' ? '#00A884' : colors.hover } }}
                >
                    <Chat />
                </IconButton>
            </Tooltip>

            <Tooltip title="Stories" placement="right">
                <IconButton onClick={() => router.push('/stories')} sx={{ ...iconBtnStyle, bgcolor: pathname === '/stories' ? '#00A884' : 'transparent', color: pathname === '/stories' ? 'white' : colors.textSecondary }}>
                    <AutoStories />
                </IconButton>
            </Tooltip>

            {user?.is_admin && (
                <Tooltip title="Admin" placement="right">
                    <IconButton onClick={() => router.push('/admin')} sx={{ ...iconBtnStyle, bgcolor: pathname?.startsWith('/admin') ? '#00A884' : 'transparent', color: pathname?.startsWith('/admin') ? 'white' : colors.textSecondary }}>
                        <AdminPanelSettings />
                    </IconButton>
                </Tooltip>
            )}

            <Box sx={{ flexGrow: 1 }} />

            {/* Bottom Icons */}
            <Tooltip title="Settings" placement="right">
                <IconButton onClick={() => router.push('/settings')} sx={{ ...iconBtnStyle, color: colors.textSecondary }}>
                    <Settings />
                </IconButton>
            </Tooltip>

            <Tooltip title={isDark ? 'Light Mode' : 'Dark Mode'} placement="right">
                <IconButton onClick={toggleTheme} sx={{ ...iconBtnStyle, color: colors.textSecondary }}>
                    {isDark ? <LightMode /> : <DarkMode />}
                </IconButton>
            </Tooltip>

            <Tooltip title="Logout" placement="right">
                <IconButton onClick={onLogout} sx={{ ...iconBtnStyle, color: '#ef4444', '&:hover': { bgcolor: 'rgba(239,68,68,0.1)' } }}>
                    <Logout />
                </IconButton>
            </Tooltip>
        </Box>
    );
}
