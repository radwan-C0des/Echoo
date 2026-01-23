import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    // Get user session
    const {
        data: { user },
    } = await supabase.auth.getUser();

    // Auth routes (accessible only when NOT logged in, except reset-password which needs session)
    const authRoutes = ['/signin', '/signup', '/forgot-password', '/verify-email', '/reset-password'];
    const isAuthRoute = authRoutes.some((route) => request.nextUrl.pathname.startsWith(route));

    // Protected routes (require authentication)
    const protectedRoutes = ['/chats', '/stories', '/profile', '/settings', '/admin', '/new-chat', '/new-group'];
    const isProtectedRoute = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route));

    // Redirect logic
    if (!user && isProtectedRoute) {
        // Not logged in trying to access protected route -> redirect to signin
        const url = request.nextUrl.clone();
        url.pathname = '/signin';
        return NextResponse.redirect(url);
    }

    if (user && isAuthRoute && !request.nextUrl.pathname.startsWith('/reset-password')) {
        // Logged in trying to access auth route (except reset-password) -> redirect to chats
        const url = request.nextUrl.clone();
        url.pathname = '/chats';
        return NextResponse.redirect(url);
    }

    // Redirect root to chats or signin
    if (request.nextUrl.pathname === '/') {
        const url = request.nextUrl.clone();
        url.pathname = user ? '/chats' : '/signin';
        return NextResponse.redirect(url);
    }

    return supabaseResponse;
}
