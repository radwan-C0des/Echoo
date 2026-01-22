'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Avatar,
    IconButton,
    Chip,
    Menu,
    MenuItem,
    InputAdornment,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TablePagination,
} from '@mui/material';
import {
    ArrowBack,
    Search,
    MoreVert,
    Block,
    Delete,
    AdminPanelSettings,
    CheckCircle,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';
import { format } from 'date-fns';

export default function AdminUsersPage() {
    const router = useRouter();
    const supabase = createClient();

    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [menuAnchor, setMenuAnchor] = useState<{ el: HTMLElement; user: User } | null>(null);
    const [deleteDialog, setDeleteDialog] = useState<User | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        const fetchUsers = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/signin');
                return;
            }

            // Check admin
            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();

            if (!profile?.is_admin) {
                router.push('/chats');
                return;
            }

            setCurrentUser(profile);

            // Fetch all users
            const { data: allUsers } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false });

            if (allUsers) {
                setUsers(allUsers);
                setFilteredUsers(allUsers);
            }

            setLoading(false);
        };

        fetchUsers();
    }, [router, supabase]);

    useEffect(() => {
        if (!searchQuery) {
            setFilteredUsers(users);
            return;
        }

        const query = searchQuery.toLowerCase();
        setFilteredUsers(
            users.filter(
                (u) =>
                    u.full_name.toLowerCase().includes(query) ||
                    u.email.toLowerCase().includes(query)
            )
        );
        setPage(0);
    }, [searchQuery, users]);

    const handleBlockUser = async (user: User) => {
        await supabase
            .from('users')
            .update({ is_blocked: !user.is_blocked })
            .eq('id', user.id);

        setUsers((prev) =>
            prev.map((u) =>
                u.id === user.id ? { ...u, is_blocked: !u.is_blocked } : u
            )
        );
        setMenuAnchor(null);
    };

    const handleToggleAdmin = async (user: User) => {
        await supabase
            .from('users')
            .update({ is_admin: !user.is_admin })
            .eq('id', user.id);

        setUsers((prev) =>
            prev.map((u) =>
                u.id === user.id ? { ...u, is_admin: !u.is_admin } : u
            )
        );
        setMenuAnchor(null);
    };

    const handleDeleteUser = async () => {
        if (!deleteDialog) return;

        // Delete from auth (this will cascade to public.users via trigger)
        await supabase.auth.admin.deleteUser(deleteDialog.id);

        setUsers((prev) => prev.filter((u) => u.id !== deleteDialog.id));
        setDeleteDialog(null);
        setMenuAnchor(null);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <CircularProgress />
            </Box>
        );
    }

    const paginatedUsers = filteredUsers.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box
                sx={{
                    p: 2,
                    bgcolor: 'background.paper',
                    borderBottom: 1,
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                }}
            >
                <IconButton onClick={() => router.push('/admin')}>
                    <ArrowBack />
                </IconButton>
                <Typography variant="h6" fontWeight={500}>
                    User Management
                </Typography>
            </Box>

            {/* Search */}
            <Box sx={{ p: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Search users by name or email..."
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

            {/* Table */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', px: 2 }}>
                <TableContainer component={Paper}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell>User</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell>Gender</TableCell>
                                <TableCell>Joined</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedUsers.map((user) => (
                                <TableRow key={user.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Avatar src={user.profile_picture_url || undefined} sx={{ width: 36, height: 36 }}>
                                                {user.full_name.charAt(0)}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {user.full_name}
                                                </Typography>
                                                {user.is_admin && (
                                                    <Chip label="Admin" size="small" color="primary" sx={{ height: 20, fontSize: 10 }} />
                                                )}
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{user.gender || '-'}</TableCell>
                                    <TableCell>{format(new Date(user.created_at), 'MMM d, yyyy')}</TableCell>
                                    <TableCell>
                                        {user.is_blocked ? (
                                            <Chip label="Blocked" size="small" color="error" />
                                        ) : user.is_online ? (
                                            <Chip label="Online" size="small" color="success" />
                                        ) : (
                                            <Chip label="Offline" size="small" variant="outlined" />
                                        )}
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton
                                            onClick={(e) => setMenuAnchor({ el: e.currentTarget, user })}
                                            disabled={user.id === currentUser?.id}
                                        >
                                            <MoreVert />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            {/* Pagination */}
            <TablePagination
                component="div"
                count={filteredUsers.length}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                }}
            />

            {/* Actions Menu */}
            <Menu
                anchorEl={menuAnchor?.el}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
            >
                <MenuItem onClick={() => menuAnchor && handleBlockUser(menuAnchor.user)}>
                    <Block sx={{ mr: 1 }} />
                    {menuAnchor?.user.is_blocked ? 'Unblock' : 'Block'}
                </MenuItem>
                <MenuItem onClick={() => menuAnchor && handleToggleAdmin(menuAnchor.user)}>
                    <AdminPanelSettings sx={{ mr: 1 }} />
                    {menuAnchor?.user.is_admin ? 'Remove Admin' : 'Make Admin'}
                </MenuItem>
                <MenuItem onClick={() => setDeleteDialog(menuAnchor?.user || null)} sx={{ color: 'error.main' }}>
                    <Delete sx={{ mr: 1 }} />
                    Delete User
                </MenuItem>
            </Menu>

            {/* Delete Confirmation */}
            <Dialog open={Boolean(deleteDialog)} onClose={() => setDeleteDialog(null)}>
                <DialogTitle>Delete User</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete <strong>{deleteDialog?.full_name}</strong>? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
                    <Button onClick={handleDeleteUser} color="error" variant="contained">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
