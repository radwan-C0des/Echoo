'use client';

import { useRouter } from 'next/navigation';
import {
    Box,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Avatar,
    Typography,
    Divider,
    IconButton,
} from '@mui/material';
import {
    Chat,
    AutoStories,
    Settings,
    AdminPanelSettings,
    Logout,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';

interface SidebarProps {
    user: User | null;
    currentPath: string;
}

const navItems = [
    { label: 'Chats', icon: <Chat />, path: '/chats' },
    { label: 'Stories', icon: <AutoStories />, path: '/stories' },
    { label: 'Settings', icon: <Settings />, path: '/settings' },
];

export default function Sidebar({ user, currentPath }: SidebarProps) {
    const router = useRouter();
    const supabase = createClient();

    const handleLogout = async () => {
        if (user) {
            await supabase
                .from('users')
                .update({ is_online: false, last_seen: new Date().toISOString() })
                .eq('id', user.id);
        }
        await supabase.auth.signOut();
        router.push('/signin');
    };

    const handleNavigation = (path: string) => {
        router.push(path);
    };

    return (
        <Box
            sx={{
                width: 280,
                height: '100vh',
                bgcolor: 'background.paper',
                borderRight: 1,
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {/* App Logo */}
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                    sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Chat sx={{ color: 'white' }} />
                </Box>
                <Typography variant="h6" fontWeight={600} color="text.primary">
                    Echoo
                </Typography>
            </Box>

            <Divider />

            {/* User Profile */}
            <Box
                sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                }}
                onClick={() => router.push('/profile')}
            >
                <Avatar
                    src={user?.profile_picture_url || undefined}
                    sx={{ width: 48, height: 48 }}
                >
                    {user?.full_name?.charAt(0) || 'U'}
                </Avatar>
                <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                    <Typography variant="subtitle1" fontWeight={500} noWrap>
                        {user?.full_name || 'User'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {user?.about_text || 'Hey there! I am using Echoo'}
                    </Typography>
                </Box>
            </Box>

            <Divider />

            {/* Navigation */}
            <List sx={{ flexGrow: 1, py: 1 }}>
                {navItems.map((item) => (
                    <ListItemButton
                        key={item.path}
                        selected={currentPath.startsWith(item.path)}
                        onClick={() => handleNavigation(item.path)}
                        sx={{ mx: 1, borderRadius: 1 }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                        <ListItemText primary={item.label} />
                    </ListItemButton>
                ))}

                {/* Admin link (only for admins) */}
                {user?.is_admin && (
                    <ListItemButton
                        selected={currentPath.startsWith('/admin')}
                        onClick={() => handleNavigation('/admin')}
                        sx={{ mx: 1, borderRadius: 1 }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <AdminPanelSettings />
                        </ListItemIcon>
                        <ListItemText primary="Admin" />
                    </ListItemButton>
                )}
            </List>

            <Divider />

            {/* Logout */}
            <Box sx={{ p: 2 }}>
                <ListItemButton
                    onClick={handleLogout}
                    sx={{ borderRadius: 1, color: 'error.main' }}
                >
                    <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                        <Logout />
                    </ListItemIcon>
                    <ListItemText primary="Logout" />
                </ListItemButton>
            </Box>
        </Box>
    );
}
