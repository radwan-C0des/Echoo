'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    Avatar,
    IconButton,
    CircularProgress,
    LinearProgress,
    Tooltip,
} from '@mui/material';
import {
    Close,
    ChevronLeft,
    ChevronRight,
    Add,
    Delete,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User, Story } from '@/types/database';
import { formatDistanceToNow } from 'date-fns';
import { useThemeMode } from '@/theme/ThemeRegistry';
import StoryEditor from '@/components/stories/StoryEditor';

interface StoryWithUser extends Story {
    user: User;
    views: { viewer_id: string }[];
}

export default function StoriesPage() {
    const router = useRouter();
    const supabase = createClient();
    const { actualMode, setMode } = useThemeMode();

    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [stories, setStories] = useState<StoryWithUser[]>([]);
    const [myStories, setMyStories] = useState<StoryWithUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewingStory, setViewingStory] = useState<StoryWithUser | null>(null);
    const [storyIndex, setStoryIndex] = useState(0);
    const [progress, setProgress] = useState(0);

    const isDark = actualMode === 'dark';
    const colors = {
        bg: isDark ? '#0d1418' : '#f0f2f5',
        cardBg: isDark ? '#1a2330' : '#ffffff',
        sidebarBg: isDark ? '#111b21' : '#ffffff',
        text: isDark ? '#e9edef' : '#1a1a1a',
        textSecondary: isDark ? '#8696a0' : '#667781',
        border: isDark ? '#2a3942' : '#e9edef',
        hover: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
    };

    const iconBtnStyle = { width: 44, height: 44, borderRadius: '50%', transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.1)', bgcolor: colors.hover } };

    const fetchStories = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (profile) setCurrentUser(profile);

        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { data: storiesData } = await supabase.from('stories').select('*, user:users(*), views:story_views(viewer_id)').gte('expires_at', new Date().toISOString()).gte('created_at', twentyFourHoursAgo).order('created_at', { ascending: false });

        if (storiesData) {
            const mine = storiesData.filter((s) => s.user_id === user.id);
            const others = storiesData.filter((s) => s.user_id !== user.id);
            setMyStories(mine);
            setStories(others);
        }
        setLoading(false);
    }, [supabase]);

    useEffect(() => { fetchStories(); }, [fetchStories]);

    useEffect(() => {
        if (!viewingStory) return;
        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) { nextStory(); return 0; }
                return prev + 2;
            });
        }, 100);
        return () => clearInterval(timer);
    }, [viewingStory]);

    const viewStory = async (story: StoryWithUser) => {
        setViewingStory(story);
        setProgress(0);
        if (!story.views.some((v) => v.viewer_id === currentUser?.id)) {
            await supabase.from('story_views').insert({ story_id: story.id, viewer_id: currentUser?.id });
        }
    };

    const nextStory = () => {
        const allStories = [...myStories, ...stories];
        const currentIndex = allStories.findIndex((s) => s.id === viewingStory?.id);
        if (currentIndex < allStories.length - 1) { viewStory(allStories[currentIndex + 1]); }
        else { setViewingStory(null); }
    };

    const prevStory = () => {
        const allStories = [...myStories, ...stories];
        const currentIndex = allStories.findIndex((s) => s.id === viewingStory?.id);
        if (currentIndex > 0) { viewStory(allStories[currentIndex - 1]); setProgress(0); }
    };

    // ... (Keep existing fetchStories and other logic, will update handleUpload and add new handlers)

    const [isEditorOpen, setIsEditorOpen] = useState(false);

    const handleDeleteStory = async (storyId: string) => {
        if (!confirm('Are you sure you want to delete this story?')) return;
        setLoading(true);
        try {
            const { error } = await supabase.from('stories').delete().eq('id', storyId);
            if (error) throw error;

            // Close viewer if deleting current story
            if (viewingStory?.id === storyId) setViewingStory(null);

            // Refresh list
            fetchStories();
        } catch (err) {
            console.error('Error deleting story:', err);
            alert('Failed to delete story');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveStory = async (storyData: { file?: Blob; mediaType: 'image' | 'video' | 'text'; text?: string; backgroundColor?: string; caption?: string; fontFamily?: string }) => {
        if (!currentUser) return;
        setLoading(true);

        try {
            let mediaUrl = null;

            if (storyData.mediaType !== 'text' && storyData.file) {
                // Ensure unique filename
                const fileExt = storyData.file.type.split('/')[1] || 'jpg';
                const fileName = `${currentUser.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

                const { error: uploadError } = await supabase.storage.from('story-media').upload(fileName, storyData.file);

                if (uploadError) {
                    console.error('Upload error:', uploadError);
                    alert('Failed to upload media. Please try again.');
                    setLoading(false);
                    return;
                }

                const { data } = supabase.storage.from('story-media').getPublicUrl(fileName);
                mediaUrl = data.publicUrl;
            }

            const { error: insertError } = await supabase.from('stories').insert({
                user_id: currentUser.id,
                media_url: mediaUrl,
                media_type: storyData.mediaType,
                content_text: storyData.text || null,
                background_color: storyData.backgroundColor || null,
                caption: storyData.caption || null,
                expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            });

            if (insertError) {
                console.error('Insert error:', JSON.stringify(insertError, null, 2));
                alert('Failed to post story. ' + (insertError.message || ''));
            } else {
                fetchStories();
            }
        } catch (err) {
            console.error('Unexpected error:', err);
            alert('An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    // ... (existing delete handleUpload in favor of Editor)

    const handleLogout = async () => { await supabase.from('users').update({ is_online: false }).eq('id', currentUser?.id); await supabase.auth.signOut(); router.push('/signin'); };
    // ...

    if (loading) return <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: colors.bg }}><CircularProgress sx={{ color: '#00A884' }} /></Box>;

    // Story Viewer Modal
    if (viewingStory) {
        return (
            <Box sx={{ position: 'fixed', inset: 0, bgcolor: '#000', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, p: 2, display: 'flex', alignItems: 'center', gap: 2, zIndex: 10 }}>
                    <LinearProgress variant="determinate" value={progress} sx={{ flexGrow: 1, height: 3, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.3)', '& .MuiLinearProgress-bar': { bgcolor: 'white' } }} />
                </Box>
                <Box sx={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 2, zIndex: 10 }}>
                    <Avatar src={viewingStory.user.profile_picture_url || undefined} sx={{ width: 40, height: 40 }}>{viewingStory.user.full_name.charAt(0)}</Avatar>
                    <Box>
                        <Typography variant="subtitle2" color="white">{viewingStory.user.full_name}</Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>{formatDistanceToNow(new Date(viewingStory.created_at), { addSuffix: true })}</Typography>
                    </Box>
                </Box>
                <IconButton onClick={() => setViewingStory(null)} sx={{ position: 'absolute', top: 16, right: 16, color: 'white', zIndex: 10 }}><Close /></IconButton>
                {viewingStory.user_id === currentUser?.id && (
                    <IconButton
                        onClick={() => handleDeleteStory(viewingStory.id)}
                        sx={{ position: 'absolute', top: 16, right: 64, color: '#ef4444', zIndex: 10 }}
                        title="Delete Story"
                    >
                        <Delete />
                    </IconButton>
                )}
                <IconButton onClick={prevStory} sx={{ position: 'absolute', left: 16, color: 'white' }}><ChevronLeft sx={{ fontSize: 40 }} /></IconButton>
                <IconButton onClick={nextStory} sx={{ position: 'absolute', right: 16, color: 'white' }}><ChevronRight sx={{ fontSize: 40 }} /></IconButton>

                {/* Content Renderer */}
                <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: viewingStory.background_color || '#000' }}>
                    {viewingStory.media_type === 'text' ? (
                        <Typography variant="h4" fontWeight="bold" align="center" sx={{ color: 'white', px: 4, whiteSpace: 'pre-wrap' }}>
                            {viewingStory.content_text}
                        </Typography>
                    ) : viewingStory.media_type === 'video' ? (
                        <video src={viewingStory.media_url || ''} autoPlay style={{ maxWidth: '100%', maxHeight: '100%' }} />
                    ) : (
                        <img src={viewingStory.media_url || ''} alt="Story" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                    {(viewingStory.caption && viewingStory.media_type !== 'text') && (
                        <Box sx={{ position: 'absolute', bottom: 40, left: 0, right: 0, textAlign: 'center', p: 2 }}>
                            <Typography variant="body1" sx={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{viewingStory.caption}</Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100vh', display: 'flex', bgcolor: colors.bg }}>
            {/* MAIN CONTENT */}
            <Box sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>
                <Typography variant="h5" fontWeight={600} sx={{ mb: 3, color: colors.text }}>Stories</Typography>

                {/* My Story */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" sx={{ mb: 2, color: colors.textSecondary }}>My Story</Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Box onClick={() => setIsEditorOpen(true)} sx={{ width: 100, height: 150, borderRadius: 2, bgcolor: colors.cardBg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: `2px dashed ${colors.border}`, transition: 'all 0.2s', '&:hover': { borderColor: '#00A884', transform: 'scale(1.02)' } }}>
                            <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#00A884', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}><Add sx={{ color: 'white' }} /></Box>
                            <Typography variant="caption" sx={{ color: colors.textSecondary }}>Add Story</Typography>
                        </Box>
                        {myStories.map((story) => (
                            <Box key={story.id} onClick={() => viewStory(story)} sx={{ width: 100, height: 150, borderRadius: 2, overflow: 'hidden', cursor: 'pointer', position: 'relative', transition: 'all 0.2s', '&:hover': { transform: 'scale(1.05)' }, bgcolor: story.background_color || '#000' }}>
                                {story.media_type === 'text' ? (
                                    <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 1, textAlign: 'center' }}>
                                        <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold' }}>{story.content_text}</Typography>
                                    </Box>
                                ) : (
                                    <img src={story.media_url || ''} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                )}
                                <Box sx={{ position: 'absolute', bottom: 8, left: 8, right: 8 }}>
                                    <Typography variant="caption" sx={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{story.views.length} views</Typography>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>

                {/* Recent Stories */}
                <Box>
                    <Typography variant="subtitle2" sx={{ mb: 2, color: colors.textSecondary }}>Recent Stories</Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        {stories.map((story) => (
                            <Box key={story.id} onClick={() => viewStory(story)} sx={{ width: 100, height: 150, borderRadius: 2, overflow: 'hidden', cursor: 'pointer', position: 'relative', border: '3px solid #00A884', transition: 'all 0.2s', '&:hover': { transform: 'scale(1.05)' }, bgcolor: story.background_color || '#000' }}>
                                {story.media_type === 'text' ? (
                                    <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 1, textAlign: 'center' }}>
                                        <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold' }}>{story.content_text}</Typography>
                                    </Box>
                                ) : (
                                    <img src={story.media_url || ''} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                )}
                                <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, p: 1, background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}>
                                    <Avatar src={story.user.profile_picture_url || undefined} sx={{ width: 24, height: 24, mb: 0.5 }}>{story.user.full_name.charAt(0)}</Avatar>
                                    <Typography variant="caption" sx={{ color: 'white', display: 'block' }} noWrap>{story.user.full_name}</Typography>
                                </Box>
                            </Box>
                        ))}
                        {stories.length === 0 && <Typography variant="body2" sx={{ color: colors.textSecondary }}>No stories yet</Typography>}
                    </Box>
                </Box>
            </Box>

            <StoryEditor
                open={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                onSave={handleSaveStory}
            />
        </Box>
    );
}
