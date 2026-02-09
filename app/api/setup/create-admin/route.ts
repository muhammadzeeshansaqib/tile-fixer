import * as bcrypt from 'bcrypt'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    console.log('[v0] Setup: Creating admin for:', email)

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
      console.error('[v0] Environment keys available:', Object.keys(process.env).filter(k => k.includes('SUPABASE')))
      return NextResponse.json(
        {
          error: 'Missing Supabase configuration',
        },
        { status: 500 }
      )
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10)
    console.log('[v0] Password hashed successfully')

    // Call Supabase admin API directly via SQL
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/create_admin_user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey,
      },
      body: JSON.stringify({
        p_email: email,
        p_name: name,
        p_password_hash: passwordHash,
      }),
    })

    console.log('[v0] RPC Response status:', response.status)

    if (!response.ok) {
      const error = await response.text()
      console.error('[v0] RPC Error:', error)
      
      // Fallback: Try direct REST INSERT
      console.log('[v0] Trying direct REST insert fallback')
      
      const insertResponse = await fetch(
        `${supabaseUrl}/rest/v1/admin_users`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseKey}`,
            'apikey': supabaseKey,
            'Prefer': 'return=representation',
          },
          body: JSON.stringify({
            email,
            name,
            password_hash: passwordHash,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }),
        }
      )

      console.log('[v0] Insert Response status:', insertResponse.status)

      if (!insertResponse.ok) {
        const insertError = await insertResponse.text()
        console.error('[v0] Insert Error:', insertError)
        return NextResponse.json(
          { error: `Failed to create admin: ${insertError}` },
          { status: 500 }
        )
      }

      const insertData = await insertResponse.json()
      console.log('[v0] Admin created successfully via REST')

      return NextResponse.json(
        {
          message: 'Admin account created successfully',
          admin: insertData,
        },
        { status: 201 }
      )
    }

    const data = await response.json()
    console.log('[v0] Admin created successfully via RPC')

    return NextResponse.json(
      {
        message: 'Admin account created successfully',
        admin: data,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[v0] Setup error:', error)
    const msg = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: `Server error: ${msg}` },
      { status: 500 }
    )
  }
}
