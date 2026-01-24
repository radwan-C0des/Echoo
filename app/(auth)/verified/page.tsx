'use client';

import { Box, Typography, Button, Paper } from '@mui/material';
import { CheckCircle, Login, DarkMode, LightMode } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import { useThemeMode } from '@/theme/ThemeRegistry';
import { IconButton } from '@mui/material';

export default function VerifiedPage() {
    const router = useRouter();
    const { actualMode, setMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        navBg: isDark ? '#1a2330' : '#ffffff',
    };

    return (
        <Box sx={{ minHeight: '100dvh', bgcolor: colors.bg, display: 'flex', flexDirection: 'column' }}>
            {/* Floating Navbar */}
            <Box sx={{ p: 2 }}>
                <Box
                    sx={{
                        px: 3, py: 1.5,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        bgcolor: colors.navBg, borderRadius: 2,
                        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.06)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Logo size={28} color="white" sx={{ bgcolor: '#00A884', borderRadius: 1 }} />
                        <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>Echoo</Typography>
                    </Box>
                    <IconButton onClick={toggleTheme} size="small" sx={{ color: colors.text }}>
                        {isDark ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
                    </IconButton>
                </Box>
            </Box>

            {/* Content */}
            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                <Paper
                    elevation={0}
                    sx={{
                        width: '100%',
                        maxWidth: 400,
                        p: 4,
                        mx: 2,
                        borderRadius: 3,
                        bgcolor: colors.cardBg,
                        textAlign: 'center',
                        boxShadow: isDark
                            ? '0 8px 32px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.4)'
                            : '0 8px 32px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)',
                    }}
                >
                    <Box sx={{ mb: 3 }}>
                        <CheckCircle sx={{ fontSize: 64, color: '#00A884' }} />
                    </Box>

                    <Typography variant="h5" fontWeight={600} sx={{ color: colors.text, mb: 1 }}>
                        Account Verified!
                    </Typography>

                    <Typography variant="body1" sx={{ color: colors.textSecondary, mb: 4 }}>
                        Your email has been successfully confirmed. You can now log in to your account with your email and password.
                    </Typography>

                    <Button
                        fullWidth
                        variant="contained"
                        startIcon={<Login />}
                        onClick={() => router.push('/signin')}
                        sx={{
                            py: 1.25,
                            borderRadius: 2,
                            textTransform: 'none',
                            fontSize: 16,
                            fontWeight: 600,
                            bgcolor: '#00A884',
                            boxShadow: '0 4px 12px rgba(0,168,132,0.3)',
                            '&:hover': { bgcolor: '#008f6f', boxShadow: '0 6px 16px rgba(0,168,132,0.4)' },
                        }}
                    >
                        Go to Sign In
                    </Button>

                    <Box sx={{ mt: 3 }}>
                        <Link href="/signin" style={{ color: '#00A884', textDecoration: 'none', fontSize: 14 }}>
                            Sign in now
                        </Link>
                    </Box>
                </Paper>
            </Box>

            {/* Footer */}
            <Box sx={{ py: 3, textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>
                    © 2026 Echoo Chat. All rights reserved.
                </Typography>
            </Box>
        </Box>
    );
}
