import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const supabaseToken = req.cookies.get('sb-access-token')?.value

  if (!supabaseToken && req.nextUrl.pathname.startsWith('/home')) {
    const loginUrl = new URL('/login', req.url)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}
