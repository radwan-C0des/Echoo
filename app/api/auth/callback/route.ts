import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
    try {
        const { searchParams, origin } = new URL(request.url);
        const code = searchParams.get('code');
        // if "next" is in param, use it as the redirect URL
        const next = searchParams.get('next') ?? '/verified';

        if (code) {
            const supabase = await createClient();
            const { error } = await supabase.auth.exchangeCodeForSession(code);
            if (!error) {
                // Ensure we redirect to an absolute URL
                return NextResponse.redirect(new URL('/verified', origin).toString());
            }

            console.error('Auth callback exchange error:', error);
            return NextResponse.redirect(new URL(`/signin?error=${encodeURIComponent(error.message)}`, origin).toString());
        }

        return NextResponse.redirect(new URL('/signin?error=auth_callback_error', origin).toString());
    } catch (err) {
        console.error('Auth callback crash:', err);
        // Fail gracefully with a message instead of a blank page
        return new Response('Authentication failed. Please try signing in again.', { status: 500 });
    }
}
