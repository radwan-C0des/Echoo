'use client';

import { Box, Typography, Avatar, Menu, MenuItem, ListItemIcon, Divider } from '@mui/material';
import { DoneAll, Done, Reply, ContentCopy, Delete } from '@mui/icons-material';
import { format } from 'date-fns';
import { useState } from 'react';
import type { MessageWithSender } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';

interface MessageBubbleProps {
    message: MessageWithSender;
    isOwn: boolean;
    showSenderName?: boolean;
    searchQuery?: string;
    onReply?: (message: MessageWithSender) => void;
    onDelete?: (messageId: string, forEveryone: boolean) => void;
}

export default function MessageBubble({
    message,
    isOwn,
    showSenderName,
    searchQuery,
    onReply,
    onDelete
}: MessageBubbleProps) {
    const { actualMode } = useThemeMode();
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const isDark = actualMode === 'dark';

    const getStatusIcon = () => {
        if (!isOwn) return null;
        const status = message.status || [];
        const readByOthers = status.some(s => s.user_id !== message.sender_id && s.is_read);
        if (readByOthers) return <DoneAll sx={{ fontSize: 14, color: '#53bdeb' }} />;
        const deliveredToOthers = status.some(s => s.user_id !== message.sender_id && s.is_delivered);
        if (deliveredToOthers) return <DoneAll sx={{ fontSize: 14, color: '#999' }} />;
        return <Done sx={{ fontSize: 14, color: '#999' }} />;
    };

    const handleContextMenu = (event: React.MouseEvent<HTMLElement>) => {
        event.preventDefault();
        setMenuAnchor(event.currentTarget);
    };

    const handleCopy = () => {
        if (message.content_text) {
            navigator.clipboard.writeText(message.content_text);
        }
        setMenuAnchor(null);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isOwn ? 'flex-end' : 'flex-start',
                mb: 0.5,
            }}
        >
            {/* Sender name for group */}
            {showSenderName && message.sender && (
                <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600, mb: 0.5, px: 1 }}>
                    {message.sender.full_name}
                </Typography>
            )}

            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, maxWidth: { xs: '90%', sm: '80%', md: '70%' } }}>
                {/* Avatar for received messages */}
                {!isOwn && (
                    <Avatar
                        src={message.sender?.profile_picture_url || undefined}
                        sx={{ width: 32, height: 32, mb: 0.5 }}
                    >
                        {message.sender?.full_name?.charAt(0)}
                    </Avatar>
                )}

                <Box
                    sx={{
                        bgcolor: isOwn ? 'primary.main' : (isDark ? '#2a3942' : 'white'),
                        color: isOwn ? 'white' : (isDark ? '#e9edef' : 'text.primary'),
                        borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        px: 2,
                        py: 1,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                        position: 'relative',
                        cursor: 'pointer',
                    }}
                    onContextMenu={handleContextMenu}
                >
                    {/* Reply UI */}
                    {message.reply_to && message.reply_to.id && (
                        <Box
                            sx={{
                                mb: 1,
                                p: 1,
                                bgcolor: isOwn ? 'rgba(0,0,0,0.1)' : (isDark ? 'rgba(255,255,255,0.05)' : '#f0f2f5'),
                                borderLeft: '4px solid',
                                borderColor: isOwn ? 'white' : 'primary.main',
                                borderRadius: '4px 8px 8px 4px',
                                opacity: 0.9,
                            }}
                        >
                            <Typography variant="caption" fontWeight={600} sx={{ display: 'block', color: isOwn ? 'white' : 'primary.main' }}>
                                {message.reply_to.sender_id === message.sender_id ? 'You' : 'Others'}
                            </Typography>
                            <Typography variant="caption" noWrap sx={{ display: 'block', color: 'inherit', opacity: 0.8 }}>
                                {message.reply_to.content_text || (message.reply_to.message_type === 'image' ? '📷 Photo' : '📎 File')}
                            </Typography>
                        </Box>
                    )}

                    {/* Image */}
                    {message.message_type === 'image' && message.file_url && (
                        <Box
                            component="img"
                            src={message.file_url}
                            alt="Image"
                            sx={{ maxWidth: '100%', maxHeight: 250, borderRadius: 1, mb: message.content_text ? 1 : 0 }}
                        />
                    )}

                    {/* File */}
                    {message.message_type === 'file' && message.file_url && (
                        <Box
                            component="a"
                            href={message.file_url}
                            target="_blank"
                            sx={{
                                display: 'block',
                                p: 1,
                                bgcolor: isOwn ? 'rgba(255,255,255,0.1)' : '#f5f5f5',
                                borderRadius: 1,
                                textDecoration: 'none',
                                color: 'inherit',
                                mb: message.content_text ? 1 : 0,
                            }}
                        >
                            📎 {message.file_name || 'File'}
                        </Box>
                    )}

                    {/* Text */}
                    {message.content_text && (
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                            {message.is_deleted ? (
                                <em style={{ opacity: 0.6 }}>Message deleted</em>
                            ) : searchQuery && message.content_text.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                                // Highlight matches
                                message.content_text.split(new RegExp(`(${searchQuery})`, 'gi')).map((part, i) =>
                                    part.toLowerCase() === searchQuery.toLowerCase() ? (
                                        <Box key={i} component="span" sx={{ bgcolor: 'rgba(255, 255, 0, 0.4)', color: 'black', fontWeight: 600 }}>
                                            {part}
                                        </Box>
                                    ) : (
                                        part
                                    )
                                )
                            ) : (
                                message.content_text
                            )}
                        </Typography>
                    )}

                    {/* Timestamp & Status */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: 0.5,
                            mt: 0.5,
                        }}
                    >
                        <Typography
                            variant="caption"
                            sx={{ fontSize: 10, color: isOwn ? 'rgba(255,255,255,0.7)' : 'text.secondary' }}
                        >
                            {format(new Date(message.created_at), 'h:mm a')}
                        </Typography>
                        {getStatusIcon()}
                    </Box>
                </Box>

                {/* Avatar for sent messages */}
                {isOwn && (
                    <Avatar
                        src={message.sender?.profile_picture_url || undefined}
                        sx={{ width: 32, height: 32, mb: 0.5 }}
                    >
                        {message.sender?.full_name?.charAt(0)}
                    </Avatar>
                )}
            </Box>

            {/* Context Menu */}
            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: isOwn ? 'right' : 'left' }}
            >
                {!message.is_deleted && (
                    <MenuItem onClick={() => { onReply?.(message); setMenuAnchor(null); }}>
                        <ListItemIcon><Reply fontSize="small" /></ListItemIcon>
                        Reply
                    </MenuItem>
                )}
                {message.content_text && !message.is_deleted && (
                    <MenuItem onClick={handleCopy}>
                        <ListItemIcon><ContentCopy fontSize="small" /></ListItemIcon>
                        Copy
                    </MenuItem>
                )}
                <Divider />
                <MenuItem onClick={() => { onDelete?.(message.id, false); setMenuAnchor(null); }}>
                    <ListItemIcon><Delete fontSize="small" /></ListItemIcon>
                    Delete for Me
                </MenuItem>
                {isOwn && !message.is_deleted && (
                    <MenuItem onClick={() => { onDelete?.(message.id, true); setMenuAnchor(null); }} sx={{ color: 'error.main' }}>
                        <ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon>
                        Delete for Everyone
                    </MenuItem>
                )}
            </Menu>
        </Box>
    );
}
