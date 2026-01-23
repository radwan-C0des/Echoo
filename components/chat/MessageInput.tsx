'use client';

import { useState, useRef, useCallback } from 'react';
import {
    Box,
    TextField,
    IconButton,
    InputAdornment,
    Typography,
} from '@mui/material';
import {
    Send,
    AttachFile,
    EmojiEmotions,
    Close,
    InsertPhoto,
} from '@mui/icons-material';
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import { useThemeMode } from '@/theme/ThemeRegistry';
import type { MessageWithSender } from '@/types/database';
import { Popover } from '@mui/material';

interface MessageInputProps {
    onSend: (text: string, file?: File) => void;
    onTyping: (isTyping: boolean) => void;
    replyingTo?: MessageWithSender | null;
    onCancelReply?: () => void;
}

export default function MessageInput({ onSend, onTyping, replyingTo, onCancelReply }: MessageInputProps) {
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const [message, setMessage] = useState('');
    const [attachment, setAttachment] = useState<File | null>(null);
    const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
    const [emojiAnchor, setEmojiAnchor] = useState<HTMLElement | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Close picker when clicking outside
    // (Simplified for now, can add click-outside hook if needed or use Popover)

    const handleTyping = useCallback(() => {
        onTyping(true);

        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Set timeout to stop typing indicator
        typingTimeoutRef.current = setTimeout(() => {
            onTyping(false);
        }, 2000);
    }, [onTyping]);

    const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMessage(e.target.value);
        handleTyping();
    };

    const onEmojiClick = (emojiData: EmojiClickData) => {
        setMessage((prev) => prev + emojiData.emoji);
        handleTyping();
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) { // 50MB limit for chat
                alert('File size must be less than 50MB');
                return;
            }
            setAttachment(file);
            if (file.type.startsWith('image/')) {
                setAttachmentPreview(URL.createObjectURL(file));
            } else if (file.type.startsWith('video/')) {
                // Generate a thumbnail or just show specific icon? 
                // For now, no preview URL for video, just icon
                setAttachmentPreview(null);
            }
        }
    };

    const removeAttachment = () => {
        setAttachment(null);
        setAttachmentPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSend = () => {
        if (!message.trim() && !attachment) return;

        onSend(message.trim(), attachment || undefined);
        setMessage('');
        removeAttachment();
        setEmojiAnchor(null);
        onTyping(false);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        } else if (e.key === 'Escape' && replyingTo) {
            onCancelReply?.();
        }
    };

    return (
        <Box sx={{ bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', position: 'relative' }}>
            <Popover
                open={Boolean(emojiAnchor)}
                anchorEl={emojiAnchor}
                onClose={() => setEmojiAnchor(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <EmojiPicker
                    theme={isDark ? Theme.DARK : Theme.LIGHT}
                    onEmojiClick={onEmojiClick}
                    width={320}
                    height={400}
                />
            </Popover>

            {/* Reply Preview */}
            {replyingTo && (
                <Box
                    sx={{
                        p: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        bgcolor: 'action.hover',
                        borderLeft: '4px solid',
                        borderColor: 'primary.main',
                        m: 1,
                        borderRadius: 1,
                    }}
                >
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="caption" fontWeight={600} color="primary" sx={{ display: 'block' }}>
                            Replying to {replyingTo.sender?.full_name || 'User'}
                        </Typography>
                        <Typography variant="body2" noWrap sx={{ color: 'text.secondary', fontSize: 13 }}>
                            {replyingTo.content_text || (replyingTo.message_type === 'image' ? '📷 Photo' : '📎 File')}
                        </Typography>
                    </Box>
                    <IconButton size="small" onClick={onCancelReply}>
                        <Close fontSize="small" />
                    </IconButton>
                </Box>
            )}

            {/* Attachment Preview (remains similar) */}
            {attachment && (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        p: 1,
                        borderBottom: 1,
                        borderColor: 'divider',
                    }}
                >
                    {attachmentPreview ? (
                        <Box
                            component="img"
                            src={attachmentPreview}
                            alt="Preview"
                            sx={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 1 }}
                        />
                    ) : (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                bgcolor: 'action.hover',
                                px: 2,
                                py: 1,
                                borderRadius: 1,
                            }}
                        >
                            <AttachFile sx={{ fontSize: 20 }} />
                            <span>{attachment.name}</span>
                        </Box>
                    )}
                    <IconButton size="small" onClick={removeAttachment}>
                        <Close />
                    </IconButton>
                </Box>
            )}

            {/* Input Area */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1 }}>
                {/* Emoji Button */}
                <IconButton
                    color={Boolean(emojiAnchor) ? "primary" : "default"}
                    onClick={(e) => setEmojiAnchor(e.currentTarget)}
                >
                    <EmojiEmotions />
                </IconButton>

                {/* Attach File */}
                <IconButton color="default" onClick={() => fileInputRef.current?.click()}>
                    <AttachFile />
                </IconButton>
                <input
                    ref={fileInputRef}
                    type="file"
                    hidden
                    accept="image/*,video/*,application/pdf,.doc,.docx"
                    onChange={handleFileSelect}
                />

                {/* Text Input */}
                <TextField
                    fullWidth
                    placeholder="Type a message"
                    value={message}
                    onChange={handleMessageChange}
                    onKeyDown={handleKeyDown}
                    multiline
                    maxRows={4}
                    size="small"
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            borderRadius: 3,
                            bgcolor: 'background.default',
                        },
                    }}
                />

                {/* Send Button */}
                <IconButton
                    color="primary"
                    onClick={handleSend}
                    disabled={!message.trim() && !attachment}
                    sx={{
                        bgcolor: 'primary.main',
                        color: 'white',
                        '&:hover': { bgcolor: 'primary.dark' },
                        '&.Mui-disabled': { bgcolor: 'action.disabledBackground' },
                    }}
                >
                    <Send />
                </IconButton>
            </Box>
        </Box>
    );
}
