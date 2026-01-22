'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    IconButton,
    Avatar,
    TextField,
    InputAdornment,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Button,
    Tooltip,
} from '@mui/material';
import {
    Search,
    People,
    TrendingUp,
    Chat,
    Group,
    Notifications,
    FileDownload,
    AutoStories,
    Settings,
    DarkMode,
    LightMode,
    Logout,
    AdminPanelSettings,
    Dashboard,
    Message,
} from '@mui/icons-material';
import { createClient } from '@/lib/supabase/client';
import type { User as DbUser } from '@/types/database';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useThemeMode } from '@/theme/ThemeRegistry';

interface Stats {
    totalUsers: number;
    activeUsersToday: number;
    totalMessages: number;
    totalGroups: number;
}

const mockChartData = [
    { name: 'DAY 1', value: 100 },
    { name: 'DAY 10', value: 150 },
    { name: 'DAY 20', value: 280 },
    { name: 'DAY 30', value: 350 },
];

const mockWeeklyData = [
    { day: 'MON', value: 40 },
    { day: 'TUE', value: 55 },
    { day: 'WED', value: 45 },
    { day: 'THU', value: 70 },
    { day: 'FRI', value: 50 },
    { day: 'SAT', value: 35 },
    { day: 'SUN', value: 25 },
];

export default function AdminDashboard() {
    const router = useRouter();
    const pathname = usePathname();
    const supabase = createClient();
    const { actualMode, setMode } = useThemeMode();

    const [stats, setStats] = useState<Stats | null>(null);
    const [recentUsers, setRecentUsers] = useState<DbUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<DbUser | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState<'7D' | '30D' | '1Y'>('30D');
    const [chartData, setChartData] = useState<any[]>([]);
    const [weeklyData, setWeeklyData] = useState<any[]>([]);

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

    useEffect(() => {
        const checkAdminAndFetchStats = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push('/signin'); return; }
            const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single();
            if (!profile?.is_admin) { router.push('/chats'); return; }
            setCurrentUser(profile);

            // Fetch Header stats
            const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
            const [{ count: totalUsers }, { count: activeUsersToday }, { count: totalMessages }, { count: totalGroups }, { data: recent }] = await Promise.all([
                supabase.from('users').select('*', { count: 'exact', head: true }),
                supabase.from('users').select('*', { count: 'exact', head: true }).gt('last_seen', todayStart.toISOString()),
                supabase.from('messages').select('*', { count: 'exact', head: true }),
                supabase.from('chats').select('*', { count: 'exact', head: true }).eq('is_group', true),
                supabase.from('users').select('*').order('created_at', { ascending: false }).limit(5)
            ]);

            setStats({ totalUsers: totalUsers || 0, activeUsersToday: activeUsersToday || 0, totalMessages: totalMessages || 0, totalGroups: totalGroups || 0 });
            setRecentUsers(recent || []);

            // Fetch User Growth (Dynamic Period)
            const startDate = new Date();
            if (selectedPeriod === '7D') startDate.setDate(startDate.getDate() - 7);
            else if (selectedPeriod === '30D') startDate.setDate(startDate.getDate() - 30);
            else if (selectedPeriod === '1Y') startDate.setFullYear(startDate.getFullYear() - 1);

            const { data: rawGrowth } = await supabase.from('users').select('created_at').gt('created_at', startDate.toISOString()).order('created_at');
            if (rawGrowth) {
                const counts: Record<string, number> = {};
                rawGrowth.forEach(u => {
                    const day = format(new Date(u.created_at), selectedPeriod === '1Y' ? 'MMM yyyy' : 'MMM d');
                    counts[day] = (counts[day] || 0) + 1;
                });
                setChartData(Object.entries(counts).map(([name, value]) => ({ name, value })));
            }

            // Fetch Weekly Activity (Messages per day, last 7 days)
            const sevenDaysAgo = new Date(); sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const { data: rawActivity } = await supabase.from('messages').select('created_at').gt('created_at', sevenDaysAgo.toISOString());
            if (rawActivity) {
                const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
                const activityCounts: Record<string, number> = { MON: 0, TUE: 0, WED: 0, THU: 0, FRI: 0, SAT: 0, SUN: 0 };
                rawActivity.forEach(m => {
                    const day = days[new Date(m.created_at).getDay()];
                    activityCounts[day]++;
                });
                setWeeklyData(Object.entries(activityCounts).map(([day, value]) => ({ day, value })));
            }

            setLoading(false);
        };
        checkAdminAndFetchStats();
    }, [router, supabase, selectedPeriod]);

    const handleLogout = async () => { await supabase.from('users').update({ is_online: false }).eq('id', currentUser?.id); await supabase.auth.signOut(); router.push('/signin'); };
    const toggleTheme = () => setMode(actualMode === 'dark' ? 'light' : 'dark');

    if (loading) return <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: colors.bg }}><CircularProgress sx={{ color: '#00A884' }} /></Box>;

    const statCards = [
        { label: 'Total Users', value: stats?.totalUsers?.toLocaleString(), change: '+1', icon: <People />, color: '#00A884' },
        { label: 'Active Today', value: stats?.activeUsersToday?.toLocaleString(), change: '+0', icon: <TrendingUp />, color: '#3b82f6' },
        { label: 'Total Messages', value: stats?.totalMessages && stats.totalMessages > 1000000 ? `${(stats.totalMessages / 1000000).toFixed(1)}M` : stats?.totalMessages?.toLocaleString(), change: '+0', icon: <Message />, color: '#8b5cf6' },
        { label: 'Active Groups', value: stats?.totalGroups?.toLocaleString(), change: '+0', icon: <Group />, color: '#f59e0b' },
    ];

    const navItems = [
        { icon: <Dashboard />, label: 'Dashboard', path: '/admin', active: pathname === '/admin' },
        { icon: <People />, label: 'Users', path: '/admin/users', active: pathname === '/admin/users' },
        { icon: <Group />, label: 'Groups', path: '/admin/groups' },
        { icon: <Message />, label: 'Messages', path: '/admin/messages' },
    ];

    return (
        <Box sx={{ height: '100vh', display: 'flex', bgcolor: colors.bg }}>
            {/* ADMIN SIDEBAR - Unified with Layout */}
            <Box sx={{ width: 240, bgcolor: colors.cardBg, borderRight: `1px solid ${colors.border}`, p: 2, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3, color: colors.text, px: 1 }}>Admin Panel</Typography>
                {navItems.map((item) => (
                    <Box key={item.label} onClick={() => router.push(item.path)} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, borderRadius: 2, cursor: 'pointer', mb: 0.5, bgcolor: item.active ? '#00A88420' : 'transparent', color: item.active ? '#00A884' : colors.textSecondary, transition: 'all 0.2s', '&:hover': { bgcolor: item.active ? '#00A88420' : colors.hover, transform: 'translateX(4px)' } }}>
                        {item.icon}
                        <Typography variant="body2" fontWeight={item.active ? 600 : 500}>{item.label}</Typography>
                    </Box>
                ))}
            </Box>

            {/* MAIN CONTENT */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Typography variant="h5" fontWeight={600} sx={{ color: colors.text }}>Dashboard</Typography>
                    <Button variant="contained" size="small" startIcon={<FileDownload />} sx={{ borderRadius: 2, textTransform: 'none', bgcolor: '#00A884', '&:hover': { bgcolor: '#008f6f' } }}>Export Report</Button>
                </Box>

                {/* Stat Cards */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {statCards.map((card) => (
                        <Grid size={{ xs: 6, md: 3 }} key={card.label}>
                            <Card sx={{ bgcolor: colors.cardBg, boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)', borderRadius: 3, transition: 'all 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                                <CardContent sx={{ p: 2.5 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                                        <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: `${card.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>{card.icon}</Box>
                                        <Chip label={card.change} size="small" sx={{ bgcolor: card.change.startsWith('+') ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: card.change.startsWith('+') ? '#22c55e' : '#ef4444', fontWeight: 600, fontSize: 11 }} />
                                    </Box>
                                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>{card.label}</Typography>
                                    <Typography variant="h4" fontWeight={600} sx={{ color: colors.text }}>{card.value}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {/* Charts */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Card sx={{ bgcolor: colors.cardBg, boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)', borderRadius: 3, p: 2.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>User Growth</Typography>
                                    <Typography variant="caption" sx={{ color: colors.textSecondary }}>
                                        {selectedPeriod === '7D' ? 'Last 7 days' : selectedPeriod === '30D' ? 'Last 30 days' : 'Last 1 year'}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    {(['7D', '30D', '1Y'] as const).map((period) => (
                                        <Chip
                                            key={period}
                                            label={period}
                                            size="small"
                                            onClick={() => setSelectedPeriod(period)}
                                            variant={selectedPeriod === period ? 'filled' : 'outlined'}
                                            sx={{
                                                borderRadius: 2,
                                                cursor: 'pointer',
                                                bgcolor: selectedPeriod === period ? '#00A884' : 'transparent',
                                                color: selectedPeriod === period ? 'white' : colors.textSecondary,
                                                borderColor: selectedPeriod === period ? '#00A884' : colors.border,
                                                '&:hover': {
                                                    bgcolor: selectedPeriod === period ? '#008f6f' : colors.hover
                                                }
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Box>
                            <ResponsiveContainer width="100%" height={200}>
                                <LineChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.textSecondary }} />
                                    <YAxis tick={{ fontSize: 11, fill: colors.textSecondary }} />
                                    <RechartsTooltip />
                                    <Line type="monotone" dataKey="value" stroke="#00A884" strokeWidth={3} dot={{ fill: '#00A884', r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card sx={{ bgcolor: colors.cardBg, boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)', borderRadius: 3, p: 2.5 }}>
                            <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>Weekly Active</Typography>
                            <Typography variant="caption" sx={{ color: colors.textSecondary }}>Engagement</Typography>
                            <ResponsiveContainer width="100%" height={180}>
                                <BarChart data={weeklyData}>
                                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: colors.textSecondary }} />
                                    <Bar dataKey="value" fill="#00A884" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>
                    </Grid>
                </Grid>

                {/* Recent Users */}
                <Card sx={{ bgcolor: colors.cardBg, boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 4px 16px rgba(0,0,0,0.06)', borderRadius: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="subtitle1" fontWeight={600} sx={{ color: colors.text }}>Recent Signups</Typography>
                            <Button variant="outlined" size="small" onClick={() => router.push('/admin/users')} sx={{ borderRadius: 2, textTransform: 'none', color: '#00A884', borderColor: '#00A884' }}>View All</Button>
                        </Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ color: colors.textSecondary, fontWeight: 600 }}>User</TableCell>
                                        <TableCell sx={{ color: colors.textSecondary, fontWeight: 600 }}>Email</TableCell>
                                        <TableCell sx={{ color: colors.textSecondary, fontWeight: 600 }}>Joined</TableCell>
                                        <TableCell sx={{ color: colors.textSecondary, fontWeight: 600 }}>Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {recentUsers.map((user) => (
                                        <TableRow key={user.id} sx={{ '&:hover': { bgcolor: colors.hover } }}>
                                            <TableCell><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Avatar src={user.profile_picture_url || undefined} sx={{ width: 32, height: 32 }}>{user.full_name.charAt(0)}</Avatar><Typography variant="body2" sx={{ color: colors.text }}>{user.full_name}</Typography></Box></TableCell>
                                            <TableCell><Typography variant="body2" sx={{ color: colors.textSecondary }}>{user.email}</Typography></TableCell>
                                            <TableCell><Typography variant="body2" sx={{ color: colors.textSecondary }}>{format(new Date(user.created_at), 'MMM d, yyyy')}</Typography></TableCell>
                                            <TableCell><Chip label="Active" size="small" sx={{ bgcolor: 'rgba(34,197,94,0.1)', color: '#22c55e', fontWeight: 600, fontSize: 10 }} /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            </Box>
        </Box>
    );
}
