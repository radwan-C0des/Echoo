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
import {
    Chat,
    MarkEmailRead,
    Refresh,
    DarkMode,
    LightMode,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useThemeMode } from '@/theme/ThemeRegistry';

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
        bg: isDark ? '#0a1014' : '#f0f2f5',
        cardBg: isDark ? '#1a2027' : '#ffffff',
        headerBg: isDark ? '#1a2027' : '#ffffff',
        text: isDark ? '#ffffff' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#2a3942' : '#e0e0e0',
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: colors.bg, display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{ px: 3, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: colors.headerBg, borderBottom: `1px solid ${colors.border}` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 28, height: 28, bgcolor: '#00A884', borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Chat sx={{ color: 'white', fontSize: 16 }} />
                    </Box>
                    <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>Echoo</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="body2" sx={{ color: colors.textSecondary }}>English (US)</Typography>
                    <IconButton onClick={toggleTheme} size="small" sx={{ color: colors.text }}>
                        {isDark ? <LightMode /> : <DarkMode />}
                    </IconButton>
                </Box>
            </Box>

            {/* Content */}
            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
                <Box
                    sx={{
                        width: 380,
                        bgcolor: colors.cardBg,
                        borderRadius: 2,
                        border: `2px solid #00A884`,
                        p: 3,
                        mx: 2,
                        textAlign: 'center',
                    }}
                >
                    {/* Icon */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                        <Box sx={{ width: 64, height: 64, bgcolor: isDark ? 'rgba(0,168,132,0.2)' : '#e8f5f2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MarkEmailRead sx={{ fontSize: 32, color: '#00A884' }} />
                        </Box>
                    </Box>

                    <Typography variant="h6" fontWeight={600} sx={{ color: colors.text, mb: 1 }}>
                        Verify Your Email
                    </Typography>
                    <Typography variant="body2" sx={{ color: colors.textSecondary, mb: 3 }}>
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
                        variant="outlined"
                        onClick={handleResendEmail}
                        disabled={loading || resent}
                        startIcon={loading ? <CircularProgress size={16} /> : <Refresh />}
                        sx={{
                            py: 1,
                            borderRadius: 1.5,
                            textTransform: 'none',
                            fontSize: 14,
                            color: '#00A884',
                            borderColor: '#00A884',
                            '&:hover': { borderColor: '#008f6f', bgcolor: 'rgba(0,168,132,0.05)' },
                        }}
                    >
                        {loading ? 'Sending...' : resent ? 'Email Sent!' : 'Resend Verification Email'}
                    </Button>

                    <Typography variant="caption" display="block" sx={{ mt: 2, color: colors.textSecondary }}>
                        Waiting for verification... <CircularProgress size={12} sx={{ ml: 1 }} />
                    </Typography>
                </Box>
            </Box>

            {/* Footer Links */}
            <Box sx={{ py: 1.5, display: 'flex', justifyContent: 'center', gap: 2, bgcolor: colors.headerBg, borderTop: `1px solid ${colors.border}` }}>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Privacy Policy</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>•</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Terms of Service</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>•</Typography>
                <Typography variant="caption" sx={{ color: colors.textSecondary }}>Help Center</Typography>
            </Box>
        </Box>
    );
}
