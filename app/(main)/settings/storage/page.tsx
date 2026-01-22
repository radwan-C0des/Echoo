'use client';

import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemText,
    LinearProgress,
    Button,
} from '@mui/material';
import { ArrowBack, DeleteOutline } from '@mui/icons-material';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function StoragePage() {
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

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: colors.bg }}>
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                <IconButton onClick={() => router.back()} sx={{ color: colors.text }}><ArrowBack /></IconButton>
                <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>Storage and Data</Typography>
            </Box>

            <Box sx={{ p: 3, maxWidth: 600, mx: 'auto', width: '100%' }}>
                <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, p: 3, mb: 3 }}>
                    <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text, mb: 1 }}>Storage Usage</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" sx={{ color: colors.textSecondary }}>Used: 1.2 GB</Typography>
                        <Typography variant="body2" sx={{ color: colors.textSecondary }}>Free: 48 GB</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={15} sx={{ height: 8, borderRadius: 4, bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)', '& .MuiLinearProgress-bar': { bgcolor: '#00A884' } }} />
                </Box>

                <Box sx={{ bgcolor: colors.cardBg, borderRadius: 3, overflow: 'hidden' }}>
                    <List>
                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Manage Storage</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>Clear cache, delete old files</Typography>}
                            />
                            <Button startIcon={<DeleteOutline />} color="error" size="small">Clear Cache</Button>
                        </ListItem>
                        <ListItem>
                            <ListItemText
                                primary={<Typography fontWeight={500} sx={{ color: colors.text }}>Network Usage</Typography>}
                                secondary={<Typography variant="caption" sx={{ color: colors.textSecondary }}>6.4 GB sent • 12.8 GB received</Typography>}
                            />
                        </ListItem>
                    </List>
                </Box>
            </Box>
        </Box>
    );
}
