import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
    const session = request.cookies.get('session_user')
    const { pathname } = request.nextUrl

    // If no session and trying to access protected routes, redirect to home/login
    if (!session &&
        pathname !== '/' &&
        !pathname.startsWith('/auth') &&
        !pathname.startsWith('/api/auth')) {
        const url = request.nextUrl.clone()
        url.pathname = '/'
        return NextResponse.redirect(url)
    }

    // If session exists and trying to access login page, redirect to conversations
    if (session && pathname === '/') {
        const url = request.nextUrl.clone()
        url.pathname = '/conversations'
        return NextResponse.redirect(url)
    }

    return NextResponse.next()
}
