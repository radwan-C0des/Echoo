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

export default function PrivacyPage() {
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

    // Mock state (would connect to DB user settings in real app)
    const [lastSeen, setLastSeen] = useState(true);
    const [readReceipts, setReadReceipts] = useState(true);
    const [profilePhoto, setProfilePhoto] = useState(true);

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: colors.bg }}>
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                <IconButton onClick={() => router.back()} sx={{ color: colors.text }}><ArrowBack /></IconButton>
                <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>Privacy</Typography>
            </Box>

            <Box sx={{ p: 3, maxWidth: 600, mx: 'auto', width: '100%' }}>
                <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, overflow: 'hidden' }}>
                    <List>
                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Last Seen</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Allow others to see when you were last active</Typography>}
                            />
                            <Switch checked={lastSeen} onChange={(e) => setLastSeen(e.target.checked)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                        </ListItem>
                        <Divider variant="inset" component="li" sx={{ borderColor: colors.border }} />

                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Read Receipts</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>If turned off, you won't send or receive Read receipts</Typography>}
                            />
                            <Switch checked={readReceipts} onChange={(e) => setReadReceipts(e.target.checked)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                        </ListItem>
                        <Divider variant="inset" component="li" sx={{ borderColor: colors.border }} />

                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Profile Photo</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Visible to everyone</Typography>}
                            />
                            <Switch checked={profilePhoto} onChange={(e) => setProfilePhoto(e.target.checked)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#00A884' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#00A884' } }} />
                        </ListItem>
                    </List>
                </Box>
            </Box>
        </Box>
    );
}
