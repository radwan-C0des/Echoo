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
    FormControl,
    Select,
    MenuItem,
    Avatar,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Person,
    Email,
    Lock,
    CheckCircle,
    Wc,
    CalendarMonth,
    Edit,
    Chat,
    ArrowForward,
    DarkMode,
    LightMode,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { createClient } from '@/lib/supabase/client';
import { subYears, isAfter } from 'date-fns';
import { useThemeMode } from '@/theme/ThemeRegistry';
import Logo from '@/components/ui/Logo';

type Gender = 'Male' | 'Female' | 'Other' | 'Prefer not to say';

export default function SignUpPage() {
    const router = useRouter();
    const supabase = createClient();
    const { setMode, actualMode } = useThemeMode();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        gender: '' as Gender | '',
        dateOfBirth: null as Date | null,
    });

    const [profilePicture, setProfilePicture] = useState<File | null>(null);
    const [profilePreview, setProfilePreview] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isDark = actualMode === 'dark';

    const getPasswordStrength = (password: string): { score: number; label: string; color: string } => {
        let score = 0;
        if (password.length >= 8) score += 25;
        if (password.match(/[a-z]/)) score += 25;
        if (password.match(/[A-Z]/)) score += 25;
        if (password.match(/[0-9]/) || password.match(/[^a-zA-Z0-9]/)) score += 25;

        if (score <= 25) return { score, label: 'WEAK', color: '#f44336' };
        if (score <= 50) return { score, label: 'MEDIUM', color: '#ff9800' };
        if (score <= 75) return { score, label: 'GOOD', color: '#2196f3' };
        return { score, label: 'STRONG', color: '#4caf50' };
    };

    const passwordStrength = getPasswordStrength(formData.password);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('Profile picture must be less than 5MB');
                return;
            }
            setProfilePicture(file);
            setProfilePreview(URL.createObjectURL(file));
        }
    };

    const validateForm = (): string | null => {
        if (!formData.fullName.trim()) return 'Full name is required';
        if (!formData.email.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return 'Invalid email format';
        if (formData.password.length < 8) return 'Password must be at least 8 characters';
        if (formData.password !== formData.confirmPassword) return 'Passwords do not match';
        if (!formData.gender) return 'Please select your gender';
        if (!formData.dateOfBirth) return 'Date of birth is required';

        const minAge = subYears(new Date(), 13);
        if (isAfter(formData.dateOfBirth, minAge)) {
            return 'You must be at least 13 years old';
        }

        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {
            // Include all metadata in the signUp call so the trigger can pick it up
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        full_name: formData.fullName,
                        gender: formData.gender,
                        date_of_birth: formData.dateOfBirth?.toISOString().split('T')[0],
                    },
                    emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/verified`,
                },
            });

            if (authError) throw authError;
            if (!authData.user) throw new Error('Failed to create account');

            // Handle profile picture update if one was selected
            // We do this after auth because we need the user ID for the file path
            if (profilePicture) {
                const fileExt = profilePicture.name.split('.').pop();
                const fileName = `${authData.user.id}/${Date.now()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage.from('profile-pictures').upload(fileName, profilePicture);

                if (!uploadError) {
                    const { data: urlData } = supabase.storage.from('profile-pictures').getPublicUrl(fileName);
                    const profilePictureUrl = urlData.publicUrl;

                    // Update the public.users record with the profile picture URL
                    // This might still fail if RLS is strict, but the main profile is already created by trigger
                    await supabase
                        .from('users')
                        .update({ profile_picture_url: profilePictureUrl })
                        .eq('id', authData.user.id);
                }
            }

            router.push('/verify-email');
        } catch (err) {
            console.error('Signup error:', err);
            setError(err instanceof Error ? err.message : 'An error occurred during signup');
        } finally {
            setLoading(false);
        }
    };

    const getInitials = () => {
        const names = formData.fullName.trim().split(' ');
        if (names.length >= 2) return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
        return formData.fullName.slice(0, 2).toUpperCase() || 'JD';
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
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ minHeight: '100dvh', bgcolor: colors.bg, display: 'flex', flexDirection: 'column' }}>
                {/* Floating Navbar */}
                <Box sx={{ p: 2 }}>
                    <Box
                        sx={{
                            px: 3,
                            py: 1.5,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            bgcolor: colors.navBg,
                            borderRadius: 2,
                            boxShadow: isDark
                                ? '0 4px 20px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3)'
                                : '0 4px 20px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.06)',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                boxShadow: isDark
                                    ? '0 6px 24px rgba(0,0,0,0.5), 0 4px 12px rgba(0,0,0,0.4)'
                                    : '0 6px 24px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.08)',
                                transform: 'translateY(-1px)',
                            },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Logo size={28} color="white" sx={{ bgcolor: '#00A884', borderRadius: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>Echoo</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="body2" sx={{ color: colors.textSecondary }}>English (US)</Typography>
                            <IconButton
                                onClick={toggleTheme}
                                size="small"
                                sx={{
                                    color: colors.text,
                                    bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                                    '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' },
                                }}
                            >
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
                            boxShadow: isDark
                                ? '0 8px 32px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)'
                                : '0 8px 32px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)',
                        }}
                    >
                        {/* Icon */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                            <Box sx={{ width: 44, height: 44, bgcolor: isDark ? 'rgba(0,168,132,0.15)' : '#e8f5f2', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Logo size={24} color="#00A884" />
                            </Box>
                        </Box>

                        <Typography variant="h6" fontWeight={600} textAlign="center" sx={{ color: colors.text }}>
                            Create Account
                        </Typography>
                        <Typography variant="body2" textAlign="center" sx={{ mb: 2, color: colors.textSecondary }}>
                            Join millions of users worldwide
                        </Typography>

                        {error && <Alert severity="error" sx={{ mb: 2, py: 0.5 }} onClose={() => setError(null)}>{error}</Alert>}

                        {/* Profile Picture */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                            <Box sx={{ position: 'relative' }}>
                                <Avatar src={profilePreview || undefined} sx={{ width: 60, height: 60, bgcolor: colors.inputBg, color: colors.textSecondary, fontSize: 20, border: `2px dashed ${colors.inputBorder}` }}>
                                    {getInitials()}
                                </Avatar>
                                <IconButton component="label" size="small" sx={{ position: 'absolute', bottom: -4, right: -4, bgcolor: '#00A884', color: 'white', width: 24, height: 24, '&:hover': { bgcolor: '#008f6f' } }}>
                                    <Edit sx={{ fontSize: 14 }} />
                                    <input type="file" hidden accept="image/*" onChange={handleProfilePictureChange} />
                                </IconButton>
                            </Box>
                        </Box>

                        {/* Form Fields */}
                        <TextField fullWidth placeholder="Full Name" name="fullName" value={formData.fullName} onChange={handleInputChange} size="small"
                            sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment> }}
                        />

                        <TextField fullWidth placeholder="Email Address" name="email" type="email" value={formData.email} onChange={handleInputChange} size="small"
                            sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment> }}
                        />

                        <TextField fullWidth placeholder="Password" name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleInputChange} size="small"
                            sx={{ mb: 0.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><Lock sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment>,
                                endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">{showPassword ? <VisibilityOff sx={{ fontSize: 18, color: colors.textSecondary }} /> : <Visibility sx={{ fontSize: 18, color: colors.textSecondary }} />}</IconButton></InputAdornment>,
                            }}
                        />

                        {formData.password && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                <Typography variant="caption" sx={{ color: colors.textSecondary, fontSize: 10 }}>SECURITY STRENGTH</Typography>
                                <Box sx={{ flexGrow: 1, height: 4, bgcolor: colors.inputBg, borderRadius: 2, overflow: 'hidden' }}>
                                    <Box sx={{ width: `${passwordStrength.score}%`, height: '100%', bgcolor: passwordStrength.color, transition: 'all 0.3s' }} />
                                </Box>
                                <Typography variant="caption" sx={{ color: passwordStrength.color, fontWeight: 600, fontSize: 10 }}>{passwordStrength.label}</Typography>
                            </Box>
                        )}

                        <TextField fullWidth placeholder="Confirm Password" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} value={formData.confirmPassword} onChange={handleInputChange} size="small"
                            sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } }}
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><CheckCircle sx={{ color: formData.confirmPassword && formData.password === formData.confirmPassword ? '#4caf50' : colors.textSecondary, fontSize: 20 }} /></InputAdornment>,
                                endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" size="small">{showConfirmPassword ? <VisibilityOff sx={{ fontSize: 18, color: colors.textSecondary }} /> : <Visibility sx={{ fontSize: 18, color: colors.textSecondary }} />}</IconButton></InputAdornment>,
                            }}
                        />

                        <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
                            <FormControl fullWidth size="small">
                                <Select displayEmpty value={formData.gender} onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as Gender }))}
                                    startAdornment={<Wc sx={{ mr: 1, color: colors.textSecondary, fontSize: 20 }} />}
                                    sx={{ bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder }, '& .MuiSelect-select': { color: formData.gender ? colors.text : colors.textSecondary } }}
                                >
                                    <MenuItem value="" disabled>Gender</MenuItem>
                                    <MenuItem value="Male">Male</MenuItem>
                                    <MenuItem value="Female">Female</MenuItem>
                                    <MenuItem value="Other">Other</MenuItem>
                                    <MenuItem value="Prefer not to say">Prefer not to say</MenuItem>
                                </Select>
                            </FormControl>

                            <DatePicker value={formData.dateOfBirth} onChange={(date) => setFormData(prev => ({ ...prev, dateOfBirth: date }))} maxDate={subYears(new Date(), 13)}
                                slotProps={{
                                    textField: {
                                        fullWidth: true, size: 'small', placeholder: 'MM/DD/YY',
                                        sx: { '& .MuiOutlinedInput-root': { bgcolor: colors.inputBg, '& fieldset': { borderColor: colors.inputBorder } }, '& .MuiInputBase-input': { color: colors.text }, '& .MuiInputBase-input::placeholder': { color: colors.textSecondary, opacity: 1 } },
                                        InputProps: { startAdornment: <InputAdornment position="start"><CalendarMonth sx={{ color: colors.textSecondary, fontSize: 20 }} /></InputAdornment> },
                                    }
                                }}
                            />
                        </Box>

                        <Button type="submit" fullWidth variant="contained" disabled={loading} endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
                            sx={{ py: 1.25, borderRadius: 2, textTransform: 'none', fontSize: 15, fontWeight: 600, bgcolor: '#00A884', boxShadow: '0 4px 12px rgba(0,168,132,0.3)', '&:hover': { bgcolor: '#008f6f', boxShadow: '0 6px 16px rgba(0,168,132,0.4)' } }}
                        >
                            {loading ? 'Creating Account...' : 'Sign Up'}
                        </Button>

                        <Typography variant="body2" textAlign="center" sx={{ mt: 2, color: colors.textSecondary }}>
                            Already have an account?{' '}
                            <Link href="/signin" style={{ color: '#00A884', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
                        </Typography>
                    </Box>
                </Box>

                {/* Footer */}
                <Box sx={{ py: 2, display: 'flex', justifyContent: 'center', gap: 2 }}>
                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>Privacy Policy</Typography>
                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>•</Typography>
                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>Terms of Service</Typography>
                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>•</Typography>
                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>Help Center</Typography>
                </Box>
            </Box>
        </LocalizationProvider>
    );
}
