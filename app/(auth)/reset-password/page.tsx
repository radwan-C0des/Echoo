'use client';

import { useState, useEffect } from 'react';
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
    Lock,
    ArrowForward,
    DarkMode,
    LightMode,
    CheckCircle,
    Visibility,
    VisibilityOff,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useThemeMode } from '@/theme/ThemeRegistry';
import Logo from '@/components/ui/Logo';

export default function ResetPasswordPage() {
    const router = useRouter();
    const supabase = createClient();
    const { actualMode, setMode } = useThemeMode();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const isDark = actualMode === 'dark';

    useEffect(() => {
        // Check if we have a session (recovery link should have established one)
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                // If no session, they might have accessed this page directly without a link
                // For now we allow it, but in a real app we might redirect
            }
        };
        checkSession();
    }, [supabase.auth]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                password: password
            });

            if (updateError) throw updateError;
            setSuccess(true);
            setTimeout(() => {
                router.push('/signin');
            }, 3000);
        } catch (err) {
            console.error('Update password error:', err);
            setError(err instanceof Error ? err.message : 'Failed to update password');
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
        inputBg: isDark ? '#2a3942' : '#f5f5f5',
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

            {/* Form Container */}
            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
                <Box
                    component="form"
                    onSubmit={handleSubmit}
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
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <Box sx={{ width: 44, height: 44, bgcolor: isDark ? 'rgba(0,168,132,0.15)' : '#e8f5f2', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Logo size={24} color="#00A884" />
                        </Box>
                    </Box>

                    <Typography variant="h6" fontWeight={600} textAlign="center" sx={{ color: colors.text }}>
                        Reset Password
                    </Typography>
                    <Typography variant="body2" textAlign="center" sx={{ mb: 2.5, color: colors.textSecondary }}>
                        Enter your new password below
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2, py: 0.5 }} onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}

                    {success ? (
                        <Box sx={{ textAlign: 'center' }}>
                            <Alert severity="success" sx={{ mb: 2 }}>
                                Password updated successfully! Redirecting to sign in...
                            </Alert>
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={() => router.push('/signin')}
                                sx={{ py: 1.25, borderRadius: 2, textTransform: 'none', fontSize: 15, fontWeight: 600, bgcolor: '#00A884' }}
                            >
                                Go to Sign In
                            </Button>
                        </Box>
                    ) : (
                        <>
                            <TextField
                                fullWidth
                                placeholder="New Password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                size="small"
                                sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.border } }, '& .MuiInputBase-input': { color: colors.text } }}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><Lock sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment>,
                                    endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">{showPassword ? <VisibilityOff sx={{ fontSize: 18, color: colors.textSecondary }} /> : <Visibility sx={{ fontSize: 18, color: colors.textSecondary }} />}</IconButton></InputAdornment>,
                                }}
                            />

                            <TextField
                                fullWidth
                                placeholder="Confirm Password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                size="small"
                                sx={{ mb: 2, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.border } }, '& .MuiInputBase-input': { color: colors.text } }}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><CheckCircle sx={{ color: confirmPassword && password === confirmPassword ? '#00A884' : colors.textSecondary, fontSize: 20 }} /></InputAdornment>,
                                    endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" size="small">{showConfirmPassword ? <VisibilityOff sx={{ fontSize: 18, color: colors.textSecondary }} /> : <Visibility sx={{ fontSize: 18, color: colors.textSecondary }} />}</IconButton></InputAdornment>,
                                }}
                            />

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                disabled={loading}
                                endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
                                sx={{ py: 1.25, borderRadius: 2, textTransform: 'none', fontSize: 15, fontWeight: 600, bgcolor: '#00A884', boxShadow: '0 4px 12px rgba(0,168,132,0.3)', '&:hover': { bgcolor: '#008f6f', boxShadow: '0 6px 16px rgba(0,168,132,0.4)' } }}
                            >
                                {loading ? 'Updating...' : 'Reset Password'}
                            </Button>

                            <Typography variant="body2" textAlign="center" sx={{ mt: 2, color: colors.textSecondary }}>
                                Back to{' '}
                                <Link href="/signin" style={{ color: '#00A884', fontWeight: 600, textDecoration: 'none' }}>
                                    Sign In
                                </Link>
                            </Typography>
                        </>
                    )}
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
