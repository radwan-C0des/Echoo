'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Switch,
    Divider,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function NotificationsPage() {
    const router = useRouter();
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#2a3942' : '#e9edef',
    };

    const [messageTones, setMessageTones] = useState(true);
    const [groupTones, setGroupTones] = useState(true);
    const [desktopAlerts, setDesktopAlerts] = useState(true);

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: colors.bg }}>
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                <IconButton onClick={() => router.back()} sx={{ color: colors.text }}><ArrowBack /></IconButton>
                <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>Notifications</Typography>
            </Box>

            <Box sx={{ p: 3, maxWidth: 600, mx: 'auto', width: '100%' }}>
                <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, overflow: 'hidden' }}>
                    <List>
                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Message Tones</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Play sounds for incoming messages</Typography>}
                            />
                            <Switch checked={messageTones} onChange={(e) => setMessageTones(e.target.checked)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                        </ListItem>
                        <Divider variant="inset" component="li" sx={{ borderColor: colors.border }} />

                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Group Notifications</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Play sounds for group messages</Typography>}
                            />
                            <Switch checked={groupTones} onChange={(e) => setGroupTones(e.target.checked)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                        </ListItem>
                        <Divider variant="inset" component="li" sx={{ borderColor: colors.border }} />

                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Desktop Alerts</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Show system notifications</Typography>}
                            />
                            <Switch checked={desktopAlerts} onChange={(e) => setDesktopAlerts(e.target.checked)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                        </ListItem>
                    </List>
                </Box>
            </Box>
        </Box>
    );
}
