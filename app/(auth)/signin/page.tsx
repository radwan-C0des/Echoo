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
    FormControlLabel,
    Checkbox,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Chat, ArrowForward, DarkMode, LightMode } from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useThemeMode } from '@/theme/ThemeRegistry';
import Logo from '@/components/ui/Logo';

export default function SignInPage() {
    const router = useRouter();
    const supabase = createClient();
    const { setMode, actualMode } = useThemeMode();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isDark = actualMode === 'dark';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!email.trim()) { setError('Email is required'); return; }
        if (!password) { setError('Password is required'); return; }
        setLoading(true);
        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
            if (authError) throw authError;
            if (!data.user) throw new Error('Failed to sign in');
            await supabase.from('users').update({ is_online: true, last_seen: new Date().toISOString() }).eq('id', data.user.id);
            router.push('/chats');
        } catch (err) {
            console.error('Sign in error:', err);
            setError(err instanceof Error ? err.message : 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        navBg: isDark ? '#1a2330' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        inputBg: isDark ? '#2a3942' : '#f5f5f5',
        inputBorder: isDark ? '#3b4a54' : '#e0e0e0',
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
                <Box component="form" onSubmit={handleSubmit}
                    sx={{
                        width: 380, bgcolor: colors.cardBg, borderRadius: 3, p: 3, mx: 2,
                        boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)' : '0 8px 32px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)',
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                        <Box sx={{ width: 44, height: 44, bgcolor: isDark ? 'rgba(0,168,132,0.15)' : '#e8f5f2', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Logo size={24} color="#00A884" />
                        </Box>
                    </Box>

                    <Typography variant="h6" fontWeight={600} textAlign="center" sx={{ color: colors.text }}>Welcome Back</Typography>
                    <Typography variant="body2" textAlign="center" sx={{ mb: 2.5, color: colors.textSecondary }}>Sign in to continue to Echoo</Typography>

                    {error && <Alert severity="error" sx={{ mb: 2, py: 0.5 }} onClose={() => setError(null)}>{error}</Alert>}

                    <TextField fullWidth placeholder="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} size="small"
                        sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment> }}
                    />

                    <TextField fullWidth placeholder="Password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} size="small"
                        sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><Lock sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment>,
                            endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">{showPassword ? <VisibilityOff sx={{ fontSize: 18, color: colors.textSecondary }} /> : <Visibility sx={{ fontSize: 18, color: colors.textSecondary }} />}</IconButton></InputAdornment>,
                        }}
                    />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <FormControlLabel control={<Checkbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} size="small" sx={{ color: colors.textSecondary, '&.Mui-checked': { color: '#00A884' } }} />}
                            label={<Typography variant="body2" sx={{ color: colors.textSecondary }}>Remember me</Typography>}
                        />
                        <Link href="/forgot-password" style={{ color: '#00A884', fontSize: 13, textDecoration: 'none' }}>Forgot password?</Link>
                    </Box>

                    <Button type="submit" fullWidth variant="contained" disabled={loading} endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
                        sx={{ py: 1.25, borderRadius: 2, textTransform: 'none', fontSize: 15, fontWeight: 600, bgcolor: '#00A884', boxShadow: '0 4px 12px rgba(0,168,132,0.3)', '&:hover': { bgcolor: '#008f6f', boxShadow: '0 6px 16px rgba(0,168,132,0.4)' } }}
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </Button>

                    <Typography variant="body2" textAlign="center" sx={{ mt: 2, color: colors.textSecondary }}>
                        Don't have an account?{' '}<Link href="/signup" style={{ color: '#00A884', fontWeight: 600, textDecoration: 'none' }}>Create Account</Link>
                    </Typography>
                </Box>
            </Box>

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
