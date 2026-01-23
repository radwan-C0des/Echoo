'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@/types/database';
import NavigationRail from '@/components/navigation/NavigationRail';
import BottomNav from '@/components/navigation/BottomNav';
import { LayoutProvider } from '@/context/LayoutContext';

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();

            if (!authUser) {
                router.push('/signin');
                return;
            }

            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (profile) {
                setUser(profile);
                // Update online status
                await supabase
                    .from('users')
                    .update({ is_online: true, last_seen: new Date().toISOString() })
                    .eq('id', authUser.id);
            }

            setLoading(false);
        };

        checkAuth();

        // Set offline when leaving
        const handleBeforeUnload = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (authUser) {
                await supabase
                    .from('users')
                    .update({ is_online: false, last_seen: new Date().toISOString() })
                    .eq('id', authUser.id);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [router, supabase]);

    const handleLogout = async () => {
        if (user) {
            await supabase.from('users').update({ is_online: false }).eq('id', user.id);
        }
        await supabase.auth.signOut();
        router.push('/signin');
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: '#0d1418' }}>
                <CircularProgress sx={{ color: '#00A884' }} />
            </Box>
        );
    }

    return (
        <LayoutProvider>
            <Box sx={{ display: 'flex', height: '100vh', flexDirection: { xs: 'column-reverse', md: 'row' }, overflow: 'hidden' }}>
                {/* Desktop Navigation */}
                <NavigationRail user={user} onLogout={handleLogout} />

                {/* Mobile Navigation */}
                <BottomNav />

                {/* Main Content Area */}
                <Box sx={{ flexGrow: 1, overflow: 'hidden', height: '100%', position: 'relative' }}>
                    {children}
                </Box>
            </Box>
        </LayoutProvider>
    );
}
