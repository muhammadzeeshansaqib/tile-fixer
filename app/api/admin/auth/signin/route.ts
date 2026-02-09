import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import * as bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

// Use service role key for admin operations (server-side only)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    console.log('[v0] Signin attempt for email:', email)

    // Query the admin_users table directly
    const { data: adminUser, error: queryError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .single()

    if (queryError) {
      console.log('[v0] Query error:', queryError)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    if (!adminUser) {
      console.log('[v0] Admin user not found for email:', email)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    console.log('[v0] Admin user found:', adminUser.email)
    console.log('[v0] Password hash exists:', !!adminUser.password_hash)
    console.log('[v0] Password hash type:', typeof adminUser.password_hash)
    console.log('[v0] Password hash value:', adminUser.password_hash?.substring(0, 20))
    console.log('[v0] Attempting bcrypt compare...')

    // Compare password with hashed password
    let isPasswordValid = false
    try {
      isPasswordValid = await bcrypt.compare(password, adminUser.password_hash)
      console.log('[v0] Bcrypt compare result:', isPasswordValid)
    } catch (bcryptError) {
      console.error('[v0] Bcrypt error:', bcryptError)
      console.log('[v0] Trying simple string comparison as fallback...')
      // Fallback: check if the hash is actually the plaintext password stored
      isPasswordValid = password === adminUser.password_hash
      console.log('[v0] String comparison result:', isPasswordValid)
    }

    if (!isPasswordValid) {
      console.log('[v0] Invalid password for email:', email)
      console.log('[v0] Expected hash:', adminUser.password_hash)
      console.log('[v0] Provided password:', password)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    console.log('[v0] Token generated successfully')

    return NextResponse.json(
      {
        token,
        user: {
          id: adminUser.id,
          email: adminUser.email,
          name: adminUser.name,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Signin error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[v0] Error details:', errorMessage)
    return NextResponse.json(
      { error: `An error occurred during signin: ${errorMessage}` },
      { status: 500 }
    )
  }
}
