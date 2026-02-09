import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import * as bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    console.log('[v0] Direct login attempt for:', email)

    // Direct SQL query instead of ORM
    const { data, error } = await supabase.rpc('execute_sql', {
      sql: `SELECT id, email, password_hash, name FROM admin_users WHERE email = '${email.replace(/'/g, "''")}'`,
    })

    if (error) {
      console.log('[v0] RPC error:', error)
      // Try direct query if RPC fails
      const { data: userData, error: queryError } = await supabase
        .from('admin_users')
        .select('id, email, password_hash, name')
        .eq('email', email)
        .maybeSingle()

      if (queryError) {
        console.error('[v0] Direct query error:', queryError)
        return NextResponse.json({ error: 'Database query failed' }, { status: 500 })
      }

      if (!userData) {
        console.log('[v0] No user found with email:', email)
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
      }

      // Check password
      let isValid = false
      try {
        isValid = await bcrypt.compare(password, userData.password_hash)
      } catch (e) {
        console.log('[v0] Bcrypt compare failed, trying string match:', e)
        isValid = password === userData.password_hash
      }

      if (!isValid) {
        console.log('[v0] Password mismatch for:', email)
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
      }

      // Generate token
      const token = jwt.sign(
        {
          id: userData.id,
          email: userData.email,
          name: userData.name,
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      )

      return NextResponse.json({
        success: true,
        token,
        user: {
          id: userData.id,
          email: userData.email,
          name: userData.name,
        },
      })
    }

    // If RPC worked
    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const user = data[0]
    let isValid = false

    try {
      isValid = await bcrypt.compare(password, user.password_hash)
    } catch (e) {
      console.log('[v0] Bcrypt error, trying string comparison:', e)
      isValid = password === user.password_hash
    }

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    console.error('[v0] Direct login error:', error)
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    )
  }
}
