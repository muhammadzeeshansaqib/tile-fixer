import * as bcrypt from 'bcrypt'
import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    console.log('[v0] Login attempt for email:', email)

    // Get credentials from environment - try multiple variations
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      ''
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_ADMIN_API_KEY ||
      ''

    console.log('[v0] Supabase URL:', supabaseUrl?.substring(0, 20))
    console.log('[v0] Service role key exists:', !!supabaseKey)

    if (!supabaseUrl || !supabaseKey) {
      console.error('[v0] Missing Supabase credentials')
      return NextResponse.json(
        {
          error: 'Missing Supabase configuration',
        },
        { status: 500 }
      )
    }

    // Use Supabase REST API directly to query admin_users
    console.log('[v0] Querying admin_users table via REST API')

    const response = await fetch(
      `${supabaseUrl}/rest/v1/admin_users?email=eq.${encodeURIComponent(email)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey,
        },
      }
    )

    console.log('[v0] Query response status:', response.status)

    if (!response.ok) {
      const error = await response.text()
      console.error('[v0] Query error:', error)
      return NextResponse.json(
        { error: `Database error: ${error}` },
        { status: 500 }
      )
    }

    const adminUsers = await response.json()
    console.log('[v0] Found users:', adminUsers?.length || 0)

    if (!adminUsers || adminUsers.length === 0) {
      console.log('[v0] No user found with email:', email)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const adminUser = adminUsers[0]
    console.log('[v0] Admin user found, verifying password')

    // Verify password
    let isPasswordValid = false
    try {
      isPasswordValid = await bcrypt.compare(
        password,
        adminUser.password_hash
      )
    } catch (bcryptError) {
      console.error('[v0] Bcrypt error:', bcryptError)
      // Fallback: simple string comparison
      isPasswordValid = password === adminUser.password_hash
    }

    console.log('[v0] Password valid:', isPasswordValid)

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Create JWT token
    const jwtSecret = process.env.JWT_SECRET || 'default-secret-key'
    const token = jwt.sign(
      {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
      },
      jwtSecret,
      { expiresIn: '7d' }
    )

    console.log('[v0] JWT token created, login successful')

    return NextResponse.json(
      {
        token,
        user: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Login server error:', error)
    const msg = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: `Server error: ${msg}` },
      { status: 500 }
    )
  }
}
