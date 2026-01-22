import React, { useState, useCallback } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Slider,
    Box,
    Typography,
    IconButton,
} from '@mui/material';
import { Close, ZoomOut, ZoomIn, Check } from '@mui/icons-material';

interface ImageCropperProps {
    open: boolean;
    imageSrc: string;
    onClose: () => void;
    onCropComplete: (croppedArea: Area, croppedAreaPixels: Area) => void;
    onSave: () => void;
}

export default function ImageCropper({
    open,
    imageSrc,
    onClose,
    onCropComplete,
    onSave,
}: ImageCropperProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);

    const onCropChange = (crop: { x: number; y: number }) => {
        setCrop(crop);
    };

    const onZoomChange = (zoom: number) => {
        setZoom(zoom);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    bgcolor: '#1a2330', // Using dark mode card bg for contrast (adjust if needed)
                    color: '#e9edef'
                }
            }}
        >
            <DialogTitle component="div" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
                <Typography variant="h6" fontWeight={600}>Adjust Profile Picture</Typography>
                <IconButton onClick={onClose} sx={{ color: '#8696a0' }}>
                    <Close />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 0, height: 400, position: 'relative', bgcolor: '#000' }}>
                <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    cropShape="round"
                    showGrid={false}
                    onCropChange={onCropChange}
                    onCropComplete={onCropComplete}
                    onZoomChange={onZoomChange}
                />
            </DialogContent>

            <DialogContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <ZoomOut sx={{ color: '#8696a0' }} />
                    <Slider
                        value={zoom}
                        min={1}
                        max={3}
                        step={0.1}
                        onChange={(e, zoom) => onZoomChange(zoom as number)}
                        sx={{
                            color: '#00A884',
                            '& .MuiSlider-thumb': {
                                width: 20,
                                height: 20,
                                '&:hover, &.Mui-focusVisible': {
                                    boxShadow: '0 0 0 8px rgba(0, 168, 132, 0.16)',
                                },
                            },
                        }}
                    />
                    <ZoomIn sx={{ color: '#8696a0' }} />
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, borderTop: '1px solid #2a3942' }}>
                <Button
                    onClick={onClose}
                    sx={{ color: '#ef4444', textTransform: 'none', borderRadius: 2 }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={onSave}
                    variant="contained"
                    startIcon={<Check />}
                    sx={{
                        bgcolor: '#00A884',
                        textTransform: 'none',
                        borderRadius: 2,
                        '&:hover': { bgcolor: '#008f6f' }
                    }}
                >
                    Save Photo
                </Button>
            </DialogActions>
        </Dialog>
    );
}
