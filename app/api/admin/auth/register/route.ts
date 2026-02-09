import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import * as bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password } = body

    // Validate required environment variables before creating the client.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      console.error(
        '[v0] Missing Supabase configuration. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      )
      return NextResponse.json(
        {
          error:
            'Server is not fully configured. Please contact the administrator.',
        },
        { status: 500 },
      )
    }

    // Use service role key for admin operations (server-side only)
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      )
    }

    // Hash password
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Create admin user
    const { data: newUser, error: insertError } = await supabase
      .from('admin_users')
      .insert([
        {
          name,
          email,
          password_hash: passwordHash,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (insertError) {
      console.error('[v0] Insert error:', insertError)
      console.error('[v0] Error message:', insertError.message)
      console.error('[v0] Error details:', insertError.details)
      return NextResponse.json(
        { error: `Failed to create account: ${insertError.message}` },
        { status: 500 }
      )
    }

    // Create JWT token
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-this'
    const token = jwt.sign(
      {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      },
      jwtSecret,
      { expiresIn: '7d' }
    )

    return NextResponse.json(
      {
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[v0] Registration error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[v0] Error details:', errorMessage)
    return NextResponse.json(
      { error: `An error occurred during registration: ${errorMessage}` },
      { status: 500 }
    )
  }
}
