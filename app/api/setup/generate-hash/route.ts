import { NextRequest, NextResponse } from 'next/server'
import * as bcrypt from 'bcrypt'

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      )
    }

    console.log('[v0] Generating bcrypt hash for password:', password)

    // Generate hash with salt rounds
    const hashedPassword = await bcrypt.hash(password, 10)

    console.log('[v0] Generated hash:', hashedPassword)

    return NextResponse.json({
      password,
      hash: hashedPassword,
      instructions: `Run this SQL to create admin user:
DELETE FROM public.admin_users WHERE email = 'zubairtalha712@gmail.com';
INSERT INTO public.admin_users (email, password_hash, name, created_at, updated_at)
VALUES ('zubairtalha712@gmail.com', '${hashedPassword}', 'Talha Zubair', NOW(), NOW());`,
    })
  } catch (error) {
    console.error('[v0] Hash generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate hash' },
      { status: 500 }
    )
  }
}
