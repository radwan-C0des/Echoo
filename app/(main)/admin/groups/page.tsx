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
import { Delete, Visibility, Group } from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useThemeMode } from '@/theme/ThemeRegistry';

interface GroupChat {
    id: string;
    group_name: string;
    group_icon_url: string | null;
    created_at: string;
    participants: { count: number }[];
}

export default function AdminGroupsPage() {
    const supabase = createClient();
    const router = useRouter();
    const { actualMode } = useThemeMode();
    const isDark = actualMode === 'dark';

    const [groups, setGroups] = useState<GroupChat[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchGroups = async () => {
        setLoading(true);
        // Fetch groups and count participants
        // Note: Supabase doesn't support deep count directly in one select easily without rpc strings or exact syntax, 
        // using simple join approach or fetching active groups.
        const { data, error } = await supabase
            .from('chats')
            .select(`
                id,
                group_name,
                group_icon_url,
                created_at,
                participants:chat_participants(count)
            `)
            .eq('is_group', true)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching groups:', error);
        } else {
            setGroups((data as any) || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    const handleDeleteGroup = async (groupId: string) => {
        if (!confirm('Are you sure you want to delete this group? All messages will be lost.')) return;

        const { error } = await supabase.from('chats').delete().eq('id', groupId);
        if (error) {
            alert('Failed to delete group');
            console.error(error);
        } else {
            setGroups((prev) => prev.filter((g) => g.id !== groupId));
        }
    };

    return (
        <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h4" fontWeight={700} sx={{ color: isDark ? 'white' : 'text.primary' }}>
                    Active Groups
                </Typography>
                <Chip label={`${groups.length} Groups`} color="primary" />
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
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Group</TableCell>
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Members</TableCell>
                                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Created At</TableCell>
                                <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 600 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {groups.map((group) => (
                                <TableRow key={group.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar src={group.group_icon_url || undefined} sx={{ bgcolor: 'secondary.main' }}>
                                                <Group />
                                            </Avatar>
                                            <Typography fontWeight={500} sx={{ color: isDark ? 'white' : 'text.primary' }}>
                                                {group.group_name || 'Unnamed Group'}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={group.participants[0]?.count || 0}
                                            size="small"
                                            sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'action.hover' }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ color: 'text.secondary' }}>
                                        {new Date(group.created_at).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Delete Group">
                                            <IconButton onClick={() => handleDeleteGroup(group.id)} color="error">
                                                <Delete />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {groups.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" sx={{ py: 8, color: 'text.secondary' }}>
                                        No active groups found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
