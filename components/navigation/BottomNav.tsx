'use client';

import { useRouter, usePathname } from 'next/navigation';
import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { Chat, AutoStories, Settings, AdminPanelSettings } from '@mui/icons-material';
import { useThemeMode } from '@/theme/ThemeRegistry';

interface BottomNavProps {
    currentPath: string;
}

export default function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const colors = {
        bg: isDark ? '#1a2330' : '#ffffff',
        border: isDark ? '#2a3942' : '#e9edef',
        active: '#00A884',
    };

    const isChatRoom = pathname.startsWith('/chats/') && pathname !== '/chats';

    if (isChatRoom) return null;

    const getValue = () => {
        if (pathname.startsWith('/chats')) return 0;
        if (pathname.startsWith('/stories')) return 1;
        if (pathname.startsWith('/new-chat')) return 0; // Keep chat active for new chat
        if (pathname.startsWith('/settings')) return 2;
        if (pathname.startsWith('/admin')) return 3;
        return 0;
    };

    return (
        <Paper
            sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 1000,
                display: { xs: 'block', md: 'none' }, // Only show on mobile
                bgcolor: colors.bg,
                borderTop: `1px solid ${colors.border}`,
            }}
            elevation={3}
        >
            <BottomNavigation
                value={getValue()}
                showLabels
                sx={{
                    bgcolor: 'transparent',
                    height: 64,
                    '& .Mui-selected': {
                        color: colors.active,
                    },
                    '& .MuiBottomNavigationAction-root': {
                        color: isDark ? '#8696a0' : '#667781',
                        '&.Mui-selected': {
                            color: colors.active,
                        },
                    }
                }}
            >
                <BottomNavigationAction
                    label="Chats"
                    icon={<Chat />}
                    onClick={() => router.push('/chats')}
                />
                <BottomNavigationAction
                    label="Stories"
                    icon={<AutoStories />}
                    onClick={() => router.push('/stories')}
                />
                <BottomNavigationAction
                    label="Settings"
                    icon={<Settings />}
                    onClick={() => router.push('/settings')}
                />
            </BottomNavigation>
        </Paper>
    );
}
