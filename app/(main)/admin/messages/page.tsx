'use client';

import { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Avatar,
    IconButton,
    Chip,
    CircularProgress,
    Tooltip,
} from '@mui/material';
import { Delete, Chat as ChatIcon, Image as ImageIcon, AttachFile } from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useThemeMode } from '@/theme/ThemeRegistry';

interface MessageLog {
    id: string;
    content_text: string | null;
    message_type: 'text' | 'image' | 'video' | 'file';
    created_at: string;
    sender: {
        full_name: string;
        email: string;
        profile_picture_url: string | null;
    } | null;
    chat: {
        is_group: boolean;
        group_name: string | null;
    } | null;
}

export default function AdminMessagesPage() {
    const supabase = createClient();
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const [messages, setMessages] = useState<MessageLog[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchMessages = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('messages')
            .select(`
                id,
                content_text,
                message_type,
                created_at,
                sender:users(full_name, email, profile_picture_url),
                chat:chats(is_group, group_name)
            `)
            .order('created_at', { ascending: false })
            .limit(50); // Fetch last 50 messages

        if (error) {
            console.error('Error fetching messages:', error);
        } else {
            setMessages((data as any) || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const handleDeleteMessage = async (messageId: string) => {
        if (!confirm('Permanently delete this message?')) return;

        const { error } = await supabase.from('messages').delete().eq('id', messageId);
        if (error) {
            alert('Failed to delete message');
        } else {
            setMessages((prev) => prev.filter((m) => m.id !== messageId));
        }
    };

    return (
        <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h4" fontWeight={700} sx={{ color: isDark ? 'white' : 'text.primary' }}>
                    Recent Messages
                </Typography>
                <Chip label="Live Monitor (Last 50)" color="info" variant="outlined" />
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <TableContainer component={Paper} elevation={0} sx={{ bgcolor: isDark ? '#1a2330' : 'white', borderRadius: 2, border: 1, borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'divider' }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Sender</TableCell>
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Context</TableCell>
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, width: '40%' }}>Preview</TableCell>
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Time</TableCell>
                                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 600 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {messages.map((msg) => (
                                <TableRow key={msg.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                            <Avatar src={msg.sender?.profile_picture_url || undefined} sx={{ width: 32, height: 32, fontSize: 14 }}>
                                                {msg.sender?.full_name?.charAt(0) || '?'}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" fontWeight={500} sx={{ color: isDark ? 'white' : 'text.primary' }}>
                                                    {msg.sender?.full_name || 'Unknown'}
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                    {msg.sender?.email}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            icon={<ChatIcon sx={{ fontSize: 14 }} />}
                                            label={msg.chat?.is_group ? (msg.chat.group_name || 'Group') : 'Direct Chat'}
                                            size="small"
                                            variant="outlined"
                                            sx={{ borderRadius: 1 }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: isDark ? 'gray' : 'text.secondary' }}>
                                            {msg.message_type === 'image' && <ImageIcon fontSize="small" color="primary" />}
                                            {msg.message_type === 'file' && <AttachFile fontSize="small" />}
                                            <Typography variant="body2" sx={{ color: isDark ? 'white' : 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 300 }}>
                                                {msg.content_text || `[${msg.message_type}]`}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Delete Message">
                                            <IconButton onClick={() => handleDeleteMessage(msg.id)} sx={{ color: 'error.main' }} size="small">
                                                <Delete fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
