'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Box,
    Typography,
    TextField,
    Button,
    Alert,
    IconButton,
    InputAdornment,
} from '@mui/material';
import {
    Email,
    Chat,
    ArrowForward,
    DarkMode,
    LightMode,
    ArrowBack,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useThemeMode } from '@/theme/ThemeRegistry';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const supabase = createClient();
    const { actualMode, setMode } = useThemeMode();

    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const isDark = actualMode === 'dark';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!email.trim()) { setError('Email is required'); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Invalid email format'); return; }

        setLoading(true);

        try {
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
            });

            if (resetError) throw resetError;
            setSuccess(true);
        } catch (err) {
            console.error('Reset password error:', err);
            setError(err instanceof Error ? err.message : 'Failed to send reset email');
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
        inputBg: isDark ? '#2a3942' : '#ffffff',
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

            {/* Form Container */}
            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    sx={{
                        width: 380,
                        bgcolor: colors.cardBg,
                        borderRadius: 2,
                        border: `2px solid #00A884`,
                        p: 2.5,
                        mx: 2,
                    }}
                >
                    {/* Icon */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                        <Box sx={{ width: 40, height: 40, bgcolor: isDark ? 'rgba(0,168,132,0.2)' : '#e8f5f2', borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Chat sx={{ fontSize: 20, color: '#00A884' }} />
                        </Box>
                    </Box>

                    <Typography variant="subtitle1" fontWeight={600} textAlign="center" sx={{ color: colors.text }}>
                        Forgot Password
                    </Typography>
                    <Typography variant="caption" textAlign="center" display="block" sx={{ mb: 2, color: colors.textSecondary }}>
                        Enter your email to receive a reset link
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ mb: 1.5, py: 0, '& .MuiAlert-message': { py: 0.5 } }} onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}

                    {success ? (
                        <Box sx={{ textAlign: 'center' }}>
                            <Alert severity="success" sx={{ mb: 2 }}>
                                Password reset email sent! Check your inbox.
                            </Alert>
                            <Button
                                variant="outlined"
                                startIcon={<ArrowBack />}
                                onClick={() => router.push('/signin')}
                                sx={{ textTransform: 'none', color: '#00A884', borderColor: '#00A884' }}
                            >
                                Back to Sign In
                            </Button>
                        </Box>
                    ) : (
                        <>
                            {/* Email */}
                            <TextField
                                fullWidth
                                placeholder="Email Address"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                size="small"
                                sx={{
                                    mb: 1.5,
                                    '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg },
                                    '& .MuiInputBase-input': { color: colors.text, py: 1 },
                                    '& .MuiInputBase-input::placeholder': { color: colors.textSecondary },
                                }}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><Email sx={{ color: colors.textSecondary, fontSize: 18 }} /></InputAdornment>,
                                }}
                            />

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                disabled={loading}
                                endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
                                sx={{
                                    py: 1,
                                    borderRadius: 1.5,
                                    textTransform: 'none',
                                    fontSize: 14,
                                    fontWeight: 500,
                                    bgcolor: '#00A884',
                                    '&:hover': { bgcolor: '#008f6f' },
                                }}
                            >
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </Button>

                            {/* Back Link */}
                            <Typography variant="body2" textAlign="center" sx={{ mt: 1.5, color: colors.textSecondary, fontSize: 13 }}>
                                Remember your password?{' '}
                                <Link href="/signin" style={{ color: '#00A884', fontWeight: 600, textDecoration: 'none' }}>
                                    Sign In
                                </Link>
                            </Typography>
                        </>
                    )}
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
