'use client';

import {
    ListItemButton,
    Avatar,
    Box,
    Typography,
    Badge,
} from '@mui/material';
import { Group, DoneAll } from '@mui/icons-material';
import { format, isToday, isYesterday, isThisWeek } from 'date-fns';
import type { ChatWithParticipants } from '@/types/database';
import { useThemeMode } from '@/theme/ThemeRegistry';

interface ChatItemProps {
    chat: ChatWithParticipants;
    currentUserId: string;
    onClick: () => void;
}

export default function ChatItem({ chat, currentUserId, onClick }: ChatItemProps) {
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const colors = {
        hover: isDark ? 'rgba(0, 168, 132, 0.12)' : 'rgba(0, 168, 132, 0.06)',
        avatarBg: isDark ? '#2a3942' : '#f0f2f5',
        badgeBorder: isDark ? '#111b21' : '#ffffff',
        textPrimary: isDark ? '#f1f1f1' : '#111b21',
        textSecondary: isDark ? '#aebac1' : '#667781',
    };

    const otherParticipant = chat.participants.find((p) => p.user_id !== currentUserId);
    const otherUser = otherParticipant?.user;

    const displayName = chat.is_group ? chat.group_name : otherUser?.full_name || 'Unknown User';
    const avatarUrl = chat.is_group ? chat.group_icon_url : otherUser?.profile_picture_url;
    const isOnline = !chat.is_group && otherUser?.is_online;

    const lastMessagePreview = chat.last_message
        ? chat.last_message.message_type === 'image'
            ? '📷 Photo'
            : chat.last_message.message_type === 'file'
                ? '📎 File'
                : chat.last_message.content_text || ''
        : '';

    const formatTimestamp = (dateStr: string) => {
        const date = new Date(dateStr);
        if (isToday(date)) return format(date, 'h:mm a');
        if (isYesterday(date)) return 'Yesterday';
        if (isThisWeek(date)) return format(date, 'EEEE');
        return format(date, 'MMM d');
    };

    const timestamp = chat.last_message
        ? formatTimestamp(chat.last_message.created_at)
        : formatTimestamp(chat.created_at);

    const isFromMe = chat.last_message?.sender_id === currentUserId;
    const hasUnread = (chat.unread_count ?? 0) > 0;

    return (
        <ListItemButton
            onClick={onClick}
            sx={{
                py: 1.5,
                px: 2,
                gap: 1.5,
                transition: 'all 0.2s ease',
                '&:hover': {
                    bgcolor: `${colors.hover} !important`,
                },
            }}
        >
            {/* Avatar */}
            <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                variant="dot"
                invisible={!isOnline}
                sx={{
                    '& .MuiBadge-badge': {
                        bgcolor: '#22c55e',
                        boxShadow: `0 0 0 2px ${colors.badgeBorder}`,
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                    },
                }}
            >
                <Avatar
                    src={avatarUrl || undefined}
                    sx={{ width: 48, height: 48, bgcolor: colors.avatarBg, border: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}` }}
                >
                    {chat.is_group ? (
                        <Group sx={{ color: '#00A884' }} />
                    ) : (
                        <Typography sx={{ color: colors.textSecondary, fontWeight: 600 }}>
                            {displayName?.charAt(0)?.toUpperCase()}
                        </Typography>
                    )}
                </Avatar>
            </Badge>

            {/* Chat info */}
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography
                        variant="body1"
                        fontWeight={hasUnread ? 700 : 500}
                        noWrap
                        sx={{ color: colors.textPrimary }}
                    >
                        {displayName}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            color: hasUnread ? '#00A884' : colors.textSecondary,
                            fontWeight: hasUnread ? 600 : 400,
                        }}
                    >
                        {timestamp}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {isFromMe && (
                        <DoneAll sx={{ fontSize: 16, color: '#53bdeb' }} />
                    )}
                    <Typography
                        variant="body2"
                        noWrap
                        sx={{
                            color: hasUnread ? colors.textPrimary : colors.textSecondary,
                            fontWeight: hasUnread ? 500 : 400,
                            flexGrow: 1,
                            minWidth: 0,
                        }}
                    >
                        {lastMessagePreview}
                    </Typography>
                    {hasUnread && (
                        <Box
                            sx={{
                                minWidth: 20,
                                height: 20,
                                px: 0.5,
                                borderRadius: '10px',
                                bgcolor: '#00A884',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 11,
                                fontWeight: 700,
                                boxShadow: '0 2px 4px rgba(0,168,132,0.3)',
                            }}
                        >
                            {chat.unread_count}
                        </Box>
                    )}
                </Box>
            </Box>
        </ListItemButton>
    );
}
