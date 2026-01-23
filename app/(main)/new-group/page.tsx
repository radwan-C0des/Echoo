'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    TextField,
    List,
    ListItemButton,
    Avatar,
    InputAdornment,
    IconButton,
    Button,
    Chip,
    CircularProgress,
    Stepper,
    Step,
    StepLabel,
} from '@mui/material';
import { Search, ArrowBack, Close, CloudUpload, Group } from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';

export default function NewGroupPage() {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);

    const [step, setStep] = useState(0);
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [groupName, setGroupName] = useState('');
    const [groupIcon, setGroupIcon] = useState<File | null>(null);
    const [groupIconPreview, setGroupIconPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();

            if (profile) setCurrentUser(profile);

            const { data: allUsers } = await supabase
                .from('users')
                .select('*')
                .neq('id', user.id)
                .order('full_name');

            if (allUsers) {
                setUsers(allUsers);
                setFilteredUsers(allUsers);
            }

            setLoading(false);
        };

        fetchUsers();
    }, [supabase]);

    useEffect(() => {
        if (!searchQuery) {
            setFilteredUsers(users);
            return;
        }

        const query = searchQuery.toLowerCase();
        setFilteredUsers(
            users.filter((u) => u.full_name.toLowerCase().includes(query))
        );
    }, [searchQuery, users]);

    const toggleUserSelection = (user: User) => {
        if (selectedUsers.some((u) => u.id === user.id)) {
            setSelectedUsers(selectedUsers.filter((u) => u.id !== user.id));
        } else {
            setSelectedUsers([...selectedUsers, user]);
        }
    };

    const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert('Image must be less than 2MB');
                return;
            }
            setGroupIcon(file);
            setGroupIconPreview(URL.createObjectURL(file));
        }
    };

    const handleCreateGroup = async () => {
        if (!currentUser || selectedUsers.length === 0 || !groupName.trim()) return;
        setCreating(true);

        try {
            let groupIconUrl: string | null = null;

            // Upload group icon if provided
            if (groupIcon) {
                const fileExt = groupIcon.name.split('.').pop();
                const fileName = `${Date.now()}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from('group-icons')
                    .upload(fileName, groupIcon);

                if (!uploadError) {
                    const { data: urlData } = supabase.storage
                        .from('group-icons')
                        .getPublicUrl(fileName);
                    groupIconUrl = urlData.publicUrl;
                }
            }

            // Create group chat
            const { data: newChat, error: chatError } = await supabase
                .from('chats')
                .insert({
                    is_group: true,
                    group_name: groupName.trim(),
                    group_icon_url: groupIconUrl,
                    created_by: currentUser.id,
                })
                .select()
                .single();

            if (chatError) throw chatError;

            // Add participants (including current user as admin)
            const participants = [
                { chat_id: newChat.id, user_id: currentUser.id, is_admin: true },
                ...selectedUsers.map((u) => ({
                    chat_id: newChat.id,
                    user_id: u.id,
                    is_admin: false,
                })),
            ];

            await supabase.from('chat_participants').insert(participants);

            // Add system message
            await supabase.from('messages').insert({
                chat_id: newChat.id,
                sender_id: currentUser.id,
                content_text: `${currentUser.full_name} created this group`,
                message_type: 'system',
            });

            router.push(`/chats/${newChat.id}`);
        } catch (error) {
            console.error('Error creating group:', error);
            setCreating(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{ p: 2, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <IconButton onClick={() => step === 0 ? router.back() : setStep(0)}>
                        <ArrowBack />
                    </IconButton>
                    <Typography variant="h6" fontWeight={500}>
                        {step === 0 ? 'Add Participants' : 'New Group'}
                    </Typography>
                </Box>

                <Stepper activeStep={step} alternativeLabel sx={{ mb: 2 }}>
                    <Step><StepLabel>Select Members</StepLabel></Step>
                    <Step><StepLabel>Group Info</StepLabel></Step>
                </Stepper>
            </Box>

            {step === 0 ? (
                <>
                    {/* Search */}
                    <Box sx={{ p: 2 }}>
                        <TextField
                            fullWidth
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            size="small"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>

                    {/* Selected Users */}
                    {selectedUsers.length > 0 && (
                        <Box sx={{ px: 2, pb: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {selectedUsers.map((user) => (
                                <Chip
                                    key={user.id}
                                    avatar={<Avatar src={user.profile_picture_url || undefined}>{user.full_name.charAt(0)}</Avatar>}
                                    label={user.full_name}
                                    onDelete={() => toggleUserSelection(user)}
                                />
                            ))}
                        </Box>
                    )}

                    {/* User List */}
                    <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                        <List sx={{ p: 0 }}>
                            {filteredUsers.map((user) => {
                                const isSelected = selectedUsers.some((u) => u.id === user.id);
                                return (
                                    <ListItemButton
                                        key={user.id}
                                        onClick={() => toggleUserSelection(user)}
                                        selected={isSelected}
                                        sx={{ py: 1.5, gap: 2 }}
                                    >
                                        <Avatar src={user.profile_picture_url || undefined} sx={{ width: 50, height: 50 }}>
                                            {user.full_name.charAt(0)}
                                        </Avatar>
                                        <Box sx={{ flexGrow: 1 }}>
                                            <Typography variant="subtitle1" fontWeight={500}>
                                                {user.full_name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {user.about_text || 'Hey there!'}
                                            </Typography>
                                        </Box>
                                    </ListItemButton>
                                );
                            })}
                        </List>
                    </Box>

                    {/* Next Button */}
                    <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={selectedUsers.length === 0}
                            onClick={() => setStep(1)}
                        >
                            Next ({selectedUsers.length} selected)
                        </Button>
                    </Box>
                </>
            ) : (
                <>
                    {/* Group Info Form */}
                    <Box sx={{ p: 3, textAlign: 'center' }}>
                        {/* Group Icon */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                            <Box sx={{ position: 'relative' }}>
                                <Avatar
                                    src={groupIconPreview || undefined}
                                    sx={{ width: 100, height: 100, bgcolor: 'grey.300' }}
                                >
                                    <Group sx={{ fontSize: 48 }} />
                                </Avatar>
                                <IconButton
                                    component="label"
                                    sx={{
                                        position: 'absolute',
                                        bottom: 0,
                                        right: 0,
                                        bgcolor: 'primary.main',
                                        color: 'white',
                                        '&:hover': { bgcolor: 'primary.dark' },
                                        width: 32,
                                        height: 32,
                                    }}
                                >
                                    <CloudUpload sx={{ fontSize: 18 }} />
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/*"
                                        onChange={handleIconChange}
                                    />
                                </IconButton>
                            </Box>
                        </Box>

                        {/* Group Name */}
                        <TextField
                            fullWidth
                            label="Group Name"
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            placeholder="Enter group name"
                            sx={{ mb: 3 }}
                        />

                        {/* Participants Preview */}
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textAlign: 'left' }}>
                            {selectedUsers.length} participants
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {selectedUsers.map((user) => (
                                <Chip
                                    key={user.id}
                                    avatar={<Avatar src={user.profile_picture_url || undefined}>{user.full_name.charAt(0)}</Avatar>}
                                    label={user.full_name}
                                    size="small"
                                />
                            ))}
                        </Box>
                    </Box>

                    {/* Create Button */}
                    <Box sx={{ mt: 'auto', p: 2, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={!groupName.trim() || creating}
                            onClick={handleCreateGroup}
                        >
                            {creating ? 'Creating...' : 'Create Group'}
                        </Button>
                    </Box>
                </>
            )}
        </Box>
    );
}
