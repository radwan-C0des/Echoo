'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Box,
    Typography,
    Avatar,
    IconButton,
    TextField,
    Button,
    Divider,
    Tooltip,
    CircularProgress,
    Alert,
} from '@mui/material';
import {
    ArrowBack,
    Edit,
    Check,
    Close,
    Chat,
    CameraAlt,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';
import ImageCropper from '@/components/ui/ImageCropper';
import getCroppedImg from '@/lib/utils/cropImage';
import { Area } from 'react-easy-crop';

export default function ProfilePage() {
    const router = useRouter();
    const params = useParams();
    const profileId = params.id as string;
    const supabase = useMemo(() => createClient(), []);
    const { actualMode, setMode } = useThemeMode();

    const [user, setUser] = useState<User | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [formData, setFormData] = useState({ full_name: '', about_text: '' });

    // Image Cropping State
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [cropperOpen, setCropperOpen] = useState(false);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    const isDark = actualMode === 'dark';
    const isOwnProfile = profileId === 'me' || profileId === currentUser?.id;

    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        sidebarBg: isDark ? '#111b21' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#2a3942' : '#e9edef',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
    };

    const iconBtnStyle = {
        width: 44, height: 44, borderRadius: '50%',
        transition: 'all 0.2s ease',
        '&:hover': { transform: 'scale(1.1)', bgcolor: colors.hover },
    };

    const fetchUser = useCallback(async () => {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) { router.push('/signin'); return; }

        const { data: currentProfile } = await supabase.from('users').select('*').eq('id', authUser.id).single();
        if (currentProfile) setCurrentUser(currentProfile);

        const targetId = profileId === 'me' ? authUser.id : profileId;
        const { data: profile } = await supabase.from('users').select('*').eq('id', targetId).single();

        if (profile) {
            setUser(profile);
            setFormData({ full_name: profile.full_name, about_text: profile.about_text || '' });
            if (profile.profile_picture_url) {
                setPreviewUrl(profile.profile_picture_url);
            }
        }
        setLoading(false);
    }, [profileId, router, supabase]);

    useEffect(() => { fetchUser(); }, [fetchUser]);

    const handleSave = async () => {
        if (!user || !isOwnProfile) return;
        setSaving(true);
        await supabase.from('users').update({ full_name: formData.full_name, about_text: formData.about_text }).eq('id', user.id);
        setUser({ ...user, ...formData });
        setEditing(false);
        setSaving(false);
    };

    const handleMessage = () => {
        if (!user) return;
        // In a real app, you'd find or create a chat
        // For now, redirect to chats and the user can pick from the list
        router.push('/chats');
    };

    const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isOwnProfile) return;
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            if (file.size > 5 * 1024 * 1024) {
                setUploadError('File size must be less than 5MB');
                return;
            }
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setImageSrc(reader.result?.toString() || '');
                setCropperOpen(true);
                e.target.value = '';
            });
            reader.readAsDataURL(file);
        }
    };

    const handleCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const handleCropSave = async () => {
        if (!imageSrc || !croppedAreaPixels || !user || !isOwnProfile) return;

        try {
            setUploading(true);
            const croppedImageBlob = await getCroppedImg(imageSrc, croppedAreaPixels);

            if (!croppedImageBlob) {
                throw new Error('Failed to create cropped image');
            }

            const fileName = `${user.id}/${Date.now()}.jpg`;

            const { error: uploadError } = await supabase.storage
                .from('profile-pictures')
                .upload(fileName, croppedImageBlob, { upsert: true });

            if (uploadError) {
                throw uploadError;
            }

            const { data: urlData } = supabase.storage.from('profile-pictures').getPublicUrl(fileName);
            const newUrl = urlData.publicUrl;

            const { error: updateError } = await supabase
                .from('users')
                .update({ profile_picture_url: newUrl })
                .eq('id', user.id);

            if (updateError) {
                throw updateError;
            }

            setUser({ ...user, profile_picture_url: newUrl });
            setPreviewUrl(newUrl);
            setCropperOpen(false);
            setImageSrc(null);
        } catch (error: any) {
            console.error('Error uploading image:', error);
            setUploadError(error.message || 'Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: colors.bg }}><CircularProgress sx={{ color: '#00A884' }} /></Box>;
    }

    return (
        <Box sx={{ height: '100vh', display: 'flex', bgcolor: colors.bg }}>
            {/* MAIN CONTENT */}
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: colors.cardBg, borderBottom: `1px solid ${colors.border}` }}>
                    <IconButton onClick={() => router.back()} sx={{ ...iconBtnStyle, width: 40, height: 40, color: colors.text }}><ArrowBack /></IconButton>
                    <Typography variant="h6" fontWeight={600} sx={{ color: colors.text }}>Profile</Typography>
                </Box>

                {/* Profile Content */}
                <Box sx={{ flexGrow: 1, overflow: 'auto', p: 4 }}>
                    <Box sx={{ maxWidth: 500, mx: 'auto', bgcolor: colors.cardBg, borderRadius: 3, p: 4, boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(0,0,0,0.08)' }}>

                        {uploadError && (
                            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setUploadError(null)}>
                                {uploadError}
                            </Alert>
                        )}

                        {/* Avatar */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                            <Box sx={{ position: 'relative' }}>
                                <Avatar
                                    src={previewUrl || undefined}
                                    sx={{
                                        width: 120,
                                        height: 120,
                                        fontSize: 48,
                                        bgcolor: '#00A884',
                                        opacity: uploading ? 0.6 : 1,
                                        transition: 'opacity 0.2s',
                                    }}
                                >
                                    {user?.full_name?.charAt(0)}
                                </Avatar>
                                {uploading && (
                                    <CircularProgress
                                        size={40}
                                        sx={{
                                            position: 'absolute',
                                            top: '50%',
                                            left: '50%',
                                            marginTop: '-20px',
                                            marginLeft: '-20px',
                                            color: '#00A884',
                                        }}
                                    />
                                )}
                                {isOwnProfile && (
                                    <IconButton
                                        component="label"
                                        disabled={uploading}
                                        sx={{
                                            position: 'absolute',
                                            bottom: 0,
                                            right: 0,
                                            bgcolor: '#00A884',
                                            color: 'white',
                                            width: 36,
                                            height: 36,
                                            '&:hover': { bgcolor: '#008f6f' },
                                            '&.Mui-disabled': { bgcolor: '#00A884', opacity: 0.7 },
                                        }}
                                    >
                                        <CameraAlt sx={{ fontSize: 18 }} />
                                        <input type="file" hidden accept="image/*" onChange={handleImageSelect} />
                                    </IconButton>
                                )}
                            </Box>
                        </Box>

                        {/* Name */}
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="caption" sx={{ color: '#00A884', fontWeight: 600, mb: 1, display: 'block' }}>Name</Typography>
                            {editing && isOwnProfile ? (
                                <TextField fullWidth value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} size="small"
                                    sx={{ '& .MuiOutlinedInput-root': { bgcolor: colors.bg, '& fieldset': { borderColor: colors.border } }, '& .MuiInputBase-input': { color: colors.text } }}
                                />
                            ) : (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography variant="body1" sx={{ color: colors.text }}>{user?.full_name}</Typography>
                                    {isOwnProfile && (
                                        <IconButton onClick={() => setEditing(true)} sx={{ color: colors.textSecondary }}><Edit sx={{ fontSize: 20 }} /></IconButton>
                                    )}
                                </Box>
                            )}
                        </Box>

                        <Divider sx={{ my: 2, borderColor: colors.border }} />

                        {/* About */}
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="caption" sx={{ color: '#00A884', fontWeight: 600, mb: 1, display: 'block' }}>About</Typography>
                            {editing && isOwnProfile ? (
                                <TextField fullWidth value={formData.about_text} onChange={(e) => setFormData({ ...formData, about_text: e.target.value })} size="small" multiline rows={2} inputProps={{ maxLength: 139 }}
                                    sx={{ '& .MuiOutlinedInput-root': { bgcolor: colors.bg, '& fieldset': { borderColor: colors.border } }, '& .MuiInputBase-input': { color: colors.text } }}
                                />
                            ) : (
                                <Typography variant="body2" sx={{ color: colors.textSecondary }}>{user?.about_text || 'Hey there! I am using Echoo'}</Typography>
                            )}
                        </Box>

                        {editing && isOwnProfile ? (
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <Button fullWidth variant="outlined" onClick={() => { setEditing(false); setFormData({ full_name: user?.full_name || '', about_text: user?.about_text || '' }); }} startIcon={<Close />}
                                    sx={{ borderRadius: 2, textTransform: 'none', color: colors.textSecondary, borderColor: colors.border }}
                                >Cancel</Button>
                                <Button fullWidth variant="contained" onClick={handleSave} disabled={saving} startIcon={<Check />}
                                    sx={{ borderRadius: 2, textTransform: 'none', bgcolor: '#00A884', '&:hover': { bgcolor: '#008f6f' } }}
                                >{saving ? 'Saving...' : 'Save'}</Button>
                            </Box>
                        ) : !isOwnProfile && (
                            <Button fullWidth variant="contained" onClick={handleMessage} startIcon={<Chat />}
                                sx={{ borderRadius: 2, textTransform: 'none', bgcolor: '#00A884', '&:hover': { bgcolor: '#008f6f' } }}
                            >Message</Button>
                        )}

                        <Divider sx={{ my: 3, borderColor: colors.border }} />

                        {/* Details */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box>
                                <Typography variant="caption" sx={{ color: '#00A884', fontWeight: 600, mb: 0.5, display: 'block' }}>Email</Typography>
                                <Typography variant="body2" sx={{ color: colors.textSecondary }}>{user?.email}</Typography>
                            </Box>
                            {user?.gender && (
                                <Box>
                                    <Typography variant="caption" sx={{ color: '#00A884', fontWeight: 600, mb: 0.5, display: 'block' }}>Gender</Typography>
                                    <Typography variant="body2" sx={{ color: colors.textSecondary }}>{user.gender}</Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Image Cropper Modal */}
            {imageSrc && (
                <ImageCropper
                    open={cropperOpen}
                    imageSrc={imageSrc}
                    onClose={() => { setCropperOpen(false); setImageSrc(null); }}
                    onCropComplete={handleCropComplete}
                    onSave={handleCropSave}
                />
            )}
        </Box>
    );
}
