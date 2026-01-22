'use client';

import { useState, useRef, useEffect } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Button,
    TextField,
    Dialog,
    Tabs,
    Tab,
    Popover,
    Grid,
    CircularProgress,
    Tooltip,
} from '@mui/material';
import {
    Close,
    Check,
    ColorLens,
    TextFields,
    PhotoCamera,
    Videocam,
    AddPhotoAlternate,
} from '@mui/icons-material';
import Cropper, { Area } from 'react-easy-crop';
import getCroppedImg from '@/lib/utils/cropImage';
import { compressImage } from '@/lib/utils/compressMedia';

// --- CONSTANTS ---
const BACKGROUND_COLORS = [
    '#000000', '#ffffff', '#ef4444', '#f97316', '#eab308',
    '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#64748b'
];

const FONTS = [
    { name: 'Default', value: 'inherit' },
    { name: 'Serif', value: '"Playfair Display", serif' },
    { name: 'Monospace', value: '"Courier New", monospace' },
    { name: 'Cursive', value: '"Dancing Script", cursive' },
];

interface StoryEditorProps {
    open: boolean;
    onClose: () => void;
    onSave: (storyData: any) => Promise<void>;
}

export default function StoryEditor({ open, onClose, onSave }: StoryEditorProps) {
    // Mode: 0=Text, 1=Photo, 2=Video
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);

    // Text Mode State
    const [textContent, setTextContent] = useState('');
    const [bgColor, setBgColor] = useState('#000000'); // Default Black
    const [fontFamily, setFontFamily] = useState('inherit');
    const [textColor, setTextColor] = useState('#ffffff'); // Contrast text

    // Media State
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [mediaSrc, setMediaSrc] = useState<string | null>(null);
    const [caption, setCaption] = useState('');

    // Crop State
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    // Stylist Popovers
    const [anchorElColor, setAnchorElColor] = useState<HTMLButtonElement | null>(null);
    const [anchorElFont, setAnchorElFont] = useState<HTMLButtonElement | null>(null);

    // Reset when opening
    useEffect(() => {
        if (open) {
            setActiveTab(0);
            setTextContent('');
            setBgColor('#000000');
            setMediaFile(null);
            setMediaSrc(null);
        }
    }, [open]);

    // Handle Tab Change
    const handleTabChange = (_: any, newValue: number) => {
        setActiveTab(newValue);
        // Clear media when switching away to avoid state pollution, or keep it?
        // User might want to switch back. Let's keep it but handle logic on save.
    };

    // Handle File Input
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            setMediaFile(file);
            setMediaSrc(URL.createObjectURL(file));
        }
    };

    // Auto-contrast text color based on BG
    useEffect(() => {
        // Simple logic: if white BG, black text, else white text
        if (bgColor === '#ffffff') setTextColor('#000000');
        else setTextColor('#ffffff');
    }, [bgColor]);

    const handleSaveFunc = async () => {
        if (loading) return;
        setLoading(true);

        try {
            if (activeTab === 0) {
                // Text Story
                if (!textContent.trim()) return;
                await onSave({
                    mediaType: 'text',
                    text: textContent,
                    backgroundColor: bgColor,
                    fontFamily // Pass this if DB supports it, or bake into custom field
                });
            } else {
                // Media Story
                if (!mediaFile || !mediaSrc) return;

                let fileToUpload: Blob = mediaFile;

                // Compress the image if it's an image
                if (activeTab === 1) {
                    try {
                        // Compress to decent quality but small size
                        fileToUpload = await compressImage(fileToUpload, 1920, 1920, 0.7);
                    } catch (err) {
                        console.error("Compression failed, using original", err);
                    }
                }

                await onSave({
                    file: fileToUpload,
                    mediaType: activeTab === 1 ? 'image' : 'video',
                    caption
                });
            }
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    return (
        <Dialog fullScreen open={open} onClose={onClose} sx={{ '& .MuiDialog-paper': { bgcolor: '#121212' } }}>
            {/* --- TOP BAR --- */}
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 50 }}>
                {/* DONE Button (Top Left) */}
                <Button
                    onClick={handleSaveFunc}
                    disabled={loading || (activeTab === 0 && !textContent) || (activeTab !== 0 && !mediaSrc)}
                    startIcon={loading ? <CircularProgress size={20} /> : <Check />}
                    sx={{
                        bgcolor: '#00A884', color: 'white', borderRadius: 20, px: 3,
                        textTransform: 'none', fontWeight: 'bold',
                        '&:hover': { bgcolor: '#008f6f' },
                        '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.3)' }
                    }}
                >
                    Done
                </Button>

                <IconButton onClick={onClose} sx={{ color: 'white' }}><Close /></IconButton>

                {/* STYLE CONTROLS (Top Right) - Only for Text Mode */}
                {activeTab === 0 && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton onClick={(e) => setAnchorElFont(e.currentTarget)} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
                            <TextFields />
                        </IconButton>
                        <IconButton onClick={(e) => setAnchorElColor(e.currentTarget)} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
                            <ColorLens sx={{ color: bgColor }} />
                        </IconButton>
                    </Box>
                )}
            </Box>

            {/* --- MAIN CANVAS AREA --- */}
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%', pt: 8, pb: 10 }}>

                {/* TEXT CANVAS */}
                {activeTab === 0 && (
                    <Box sx={{
                        flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        bgcolor: bgColor, transition: 'background-color 0.3s'
                    }}>
                        <TextField
                            multiline
                            fullWidth
                            variant="standard"
                            placeholder="Type something..."
                            value={textContent}
                            onChange={(e) => setTextContent(e.target.value)}
                            InputProps={{ disableUnderline: true }}
                            sx={{
                                maxWidth: 600,
                                '& .MuiInputBase-input': {
                                    color: textColor,
                                    fontFamily: fontFamily,
                                    fontSize: 36,
                                    fontWeight: 'bold',
                                    textAlign: 'center',
                                    lineHeight: 1.5,
                                },
                                '& .MuiInputBase-input::placeholder': {
                                    color: textColor,
                                    opacity: 0.5
                                }
                            }}
                        />
                    </Box>
                )}

                {/* PHOTO / VIDEO CANVAS */}
                {(activeTab === 1 || activeTab === 2) && (
                    <Box sx={{ flexGrow: 1, bgcolor: '#000', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {!mediaSrc ? (
                            <Box sx={{ textAlign: 'center', color: '#8696a0' }}>
                                <input
                                    accept={activeTab === 1 ? "image/*" : "video/*"}
                                    type="file"
                                    hidden
                                    id="media-upload"
                                    onChange={handleFileSelect}
                                />
                                <label htmlFor="media-upload">
                                    <Box sx={{ p: 4, border: '2px dashed #333', borderRadius: 4, cursor: 'pointer', '&:hover': { borderColor: '#00A884' } }}>
                                        {activeTab === 1 ? <AddPhotoAlternate sx={{ fontSize: 60, mb: 2 }} /> : <Videocam sx={{ fontSize: 60, mb: 2 }} />}
                                        <Typography>Click to upload {activeTab === 1 ? 'Photo' : 'Video'}</Typography>
                                    </Box>
                                </label>
                            </Box>
                        ) : (
                            <>
                                {activeTab === 1 ? (
                                    <Box sx={{ position: 'absolute', inset: 0, bottom: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#000' }}>
                                        {/* Show full image instead of cropper */}
                                        <img
                                            src={mediaSrc}
                                            alt="Preview"
                                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                        />
                                    </Box>
                                ) : (
                                    <video src={mediaSrc} controls style={{ maxWidth: '100%', maxHeight: '80vh' }} />
                                )}
                                {/* Clear Button */}
                                <IconButton
                                    onClick={() => { setMediaSrc(null); setMediaFile(null); }}
                                    sx={{ position: 'absolute', top: 20, left: 20, bgcolor: 'rgba(0,0,0,0.5)', color: 'white' }}
                                >
                                    <Close />
                                </IconButton>
                            </>
                        )}
                    </Box>
                )}
            </Box>

            {/* --- BOTTOM NAVIGATION (Tabs) --- */}
            <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, bgcolor: '#000', borderTop: '1px solid #333' }}>
                {/* Caption Input for Media */}
                {(activeTab !== 0 && mediaSrc) && (
                    <Box sx={{ p: 2 }}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder="Add a caption..."
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            size="small"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    bgcolor: '#333', borderRadius: 4, color: 'white',
                                    '& fieldset': { border: 'none' }
                                }
                            }}
                        />
                    </Box>
                )}

                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="fullWidth"
                    textColor="inherit"
                    TabIndicatorProps={{ style: { background: '#00A884', height: 4 } }}
                    sx={{ '& .MuiTab-root': { color: '#8696a0', textTransform: 'none', fontSize: 16, '&.Mui-selected': { color: '#00A884' } } }}
                >
                    <Tab label="Text" icon={<TextFields />} style={{ flexDirection: 'row', gap: 8 }} />
                    <Tab label="Photo" icon={<PhotoCamera />} style={{ flexDirection: 'row', gap: 8 }} />
                    <Tab label="Video" icon={<Videocam />} style={{ flexDirection: 'row', gap: 8 }} />
                </Tabs>
            </Box>

            {/* --- POPOVERS --- */}
            {/* 1. Color Picker */}
            <Popover
                open={Boolean(anchorElColor)}
                anchorEl={anchorElColor}
                onClose={() => setAnchorElColor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{ sx: { p: 2, maxWidth: 320, bgcolor: '#1a1a1a' } }}
            >
                <Grid container spacing={1}>
                    {BACKGROUND_COLORS.map((c) => (
                        <Grid key={c}>
                            <Box
                                onClick={() => setBgColor(c)}
                                sx={{
                                    width: 32, height: 32, borderRadius: '50%', bgcolor: c, cursor: 'pointer',
                                    border: '2px solid', borderColor: c === bgColor ? 'white' : 'transparent',
                                    boxShadow: c === '#ffffff' ? 'inset 0 0 2px rgba(0,0,0,0.5)' : 'none'
                                }}
                            />
                        </Grid>
                    ))}
                </Grid>
            </Popover>

            {/* 2. Font Picker */}
            <Popover
                open={Boolean(anchorElFont)}
                anchorEl={anchorElFont}
                onClose={() => setAnchorElFont(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{ sx: { bgcolor: '#1a1a1a', minWidth: 200 } }}
            >
                <Box sx={{ display: 'flex', flexDirection: 'column', py: 1 }}>
                    {FONTS.map((font) => (
                        <Button
                            key={font.name}
                            onClick={() => setFontFamily(font.value)}
                            sx={{
                                color: 'white', justifyContent: 'flex-start', px: 3, py: 1.5,
                                fontFamily: font.value, textTransform: 'none', fontSize: 16,
                                bgcolor: fontFamily === font.value ? 'rgba(255,255,255,0.1)' : 'transparent'
                            }}
                        >
                            {font.name}
                        </Button>
                    ))}
                </Box>
            </Popover>
        </Dialog>
    );
}
