'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    Button,
    Alert,
    IconButton,
    CircularProgress,
} from '@mui/material';
import { Chat, MarkEmailRead, Refresh, DarkMode, LightMode } from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useThemeMode } from '@/theme/ThemeRegistry';
import Logo from '@/components/ui/Logo';

export default function VerifyEmailPage() {
    const router = useRouter();
    const supabase = createClient();
    const { actualMode, setMode } = useThemeMode();

    const [loading, setLoading] = useState(false);
    const [resent, setResent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isDark = actualMode === 'dark';

    useEffect(() => {
        const checkVerification = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user?.email_confirmed_at) {
                router.push('/chats');
            }
        };

        checkVerification();
        const interval = setInterval(checkVerification, 5000);
        return () => clearInterval(interval);
    }, [router, supabase.auth]);

    const handleResendEmail = async () => {
        setLoading(true);
        setError(null);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user?.email) throw new Error('No email found');

            const { error: resendError } = await supabase.auth.resend({
                type: 'signup',
                email: user.email,
            });

            if (resendError) throw resendError;
            setResent(true);
            setTimeout(() => setResent(false), 5000);
        } catch (err) {
            console.error('Resend error:', err);
            setError(err instanceof Error ? err.message : 'Failed to resend email');
        } finally {
            setLoading(false);
        }
    };

    const toggleTheme = () => {
        setMode(actualMode === 'dark' ? 'light' : 'dark');
    };

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        headerBg: isDark ? '#1a2330' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#3b4a54' : '#e0e0e0',
    };

    return (
        <Box sx={{ minHeight: '100dvh', bgcolor: colors.bg, display: 'flex', flexDirection: 'column' }}>
            {/* Floating Navbar */}
            <Box sx={{ p: 2 }}>
                <Box
                    sx={{
                        px: 3, py: 1.5,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        bgcolor: colors.headerBg, borderRadius: 2,
                        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.06)',
                        transition: 'all 0.3s ease',
                        '&:hover': { boxShadow: isDark ? '0 6px 24px rgba(0,0,0,0.5)' : '0 6px 24px rgba(0,0,0,0.12)', transform: 'translateY(-1px)' },
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Logo size={28} color="white" sx={{ bgcolor: '#00A884', borderRadius: 1 }} />
                        <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>Echoo</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="body2" sx={{ color: colors.textSecondary }}>English (US)</Typography>
                        <IconButton onClick={toggleTheme} size="small" sx={{ color: colors.text, bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' } }}>
                            {isDark ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
                        </IconButton>
                    </Box>
                </Box>
            </Box>

            {/* Content */}
            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
                <Box
                    sx={{
                        width: 380,
                        bgcolor: colors.cardBg,
                        borderRadius: 3,
                        p: 3,
                        mx: 2,
                        boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)' : '0 8px 32px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)',
                    }}
                >
                    {/* Icon */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                        <Box sx={{ width: 64, height: 64, bgcolor: isDark ? 'rgba(0,168,132,0.2)' : '#e8f5f2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MarkEmailRead sx={{ fontSize: 32, color: '#00A884' }} />
                        </Box>
                    </Box>

                    <Typography variant="h6" fontWeight={600} textAlign="center" sx={{ color: colors.text, mb: 1 }}>
                        Verify Your Email
                    </Typography>
                    <Typography variant="body2" textAlign="center" sx={{ color: colors.textSecondary, mb: 3 }}>
                        We've sent a verification link to your email address. Please check your inbox and click the link to verify.
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}

                    {resent && (
                        <Alert severity="success" sx={{ mb: 2 }}>
                            Verification email resent!
                        </Alert>
                    )}

                    <Button
                        fullWidth
                        variant="contained"
                        onClick={handleResendEmail}
                        disabled={loading || resent}
                        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <Refresh />}
                        sx={{
                            py: 1.25,
                            borderRadius: 2,
                            textTransform: 'none',
                            fontSize: 15,
                            fontWeight: 600,
                            bgcolor: '#00A884',
                            boxShadow: '0 4px 12px rgba(0,168,132,0.3)',
                            '&:hover': { bgcolor: '#008f6f', boxShadow: '0 6px 16px rgba(0,168,132,0.4)' },
                            '&.Mui-disabled': { bgcolor: isDark ? 'rgba(0,168,132,0.3)' : 'rgba(0,168,132,0.1)' }
                        }}
                    >
                        {loading ? 'Sending...' : resent ? 'Email Sent!' : 'Resend Verification Email'}
                    </Button>

                    <Box sx={{ textAlign: 'center', mt: 2 }}>
                        <Typography variant="caption" sx={{ color: colors.textSecondary, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            Waiting for verification... <CircularProgress size={12} color="inherit" />
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Footer Links */}
            <Box sx={{ py: 2, display: 'flex', justifyContent: 'center', gap: 2 }}>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Privacy Policy</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>•</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Terms of Service</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>•</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Help Center</Typography>
            </Box>
        </Box>
    );
}
