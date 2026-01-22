'use client';

import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
} from '@mui/material';
import { ArrowBack, OpenInNew } from '@mui/icons-material';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function HelpPage() {
    const router = useRouter();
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

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: colors.bg }}>
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                <IconButton onClick={() => router.back()} sx={{ color: colors.text }}><ArrowBack /></IconButton>
                <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>Help</Typography>
            </Box>

            <Box sx={{ p: 3, maxWidth: 600, mx: 'auto', width: '100%' }}>
                <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, overflow: 'hidden' }}>
                    <List>
                        <ListItemButton sx={{ '&:hover': { bgcolor: colors.hover } }}>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Help Center</Typography>}
                            />
                            <OpenInNew sx={{ color: colors.textSecondary, fontSize: 20 }} />
                        </ListItemButton>
                        <ListItemButton sx={{ '&:hover': { bgcolor: colors.hover } }}>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Contact Us</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Questions? Need help?</Typography>}
                            />
                            <OpenInNew sx={{ color: colors.textSecondary, fontSize: 20 }} />
                        </ListItemButton>
                        <ListItemButton sx={{ '&:hover': { bgcolor: colors.hover } }}>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Terms and Privacy Policy</Typography>}
                            />
                            <OpenInNew sx={{ color: colors.textSecondary, fontSize: 20 }} />
                        </ListItemButton>
                        <ListItemButton sx={{ '&:hover': { bgcolor: colors.hover } }}>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>App Info</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Echoo v1.0.0</Typography>}
                            />
                        </ListItemButton>
                    </List>
                </Box>
            </Box>
        </Box>
    );
}
