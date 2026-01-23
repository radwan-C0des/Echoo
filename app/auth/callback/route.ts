import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const next = requestUrl.searchParams.get('next') ?? '/chats';
    const origin = requestUrl.origin;

    console.log('Auth callback hit:', { code: code ? 'present' : 'missing', next, origin });

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) {
            console.error('Auth callback exchange error:', error);
            return NextResponse.redirect(`${origin}/signin?error=${encodeURIComponent(error.message)}`);
        }

        console.log('Auth callback success, redirecting to:', next);
        return NextResponse.redirect(`${origin}${next}`);
    }

    console.warn('Auth callback hit without code');
    // If no code, maybe the user is already logged in or there was a timeout
    return NextResponse.redirect(`${origin}/signin?error=No authentication code provided`);
}
