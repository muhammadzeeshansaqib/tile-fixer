import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { setupToken } = await request.json()

    console.log('[v0] Validating setup token')

    // Get the setup token from environment
    const expectedToken = process.env.SETUP_TOKEN
    console.log('[v0] Expected token exists:', !!expectedToken)
    console.log('[v0] All env vars:', Object.keys(process.env).filter(k => !k.includes('AWS')).join(', '))

    if (!expectedToken) {
      return NextResponse.json(
        {
          valid: false,
          message: 'Setup token not configured. First-time setup completed.',
        },
        { status: 200 }
      )
    }

    const isValid = setupToken === expectedToken

    return NextResponse.json(
      {
        valid: isValid,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Token validation error:', error)
    return NextResponse.json(
      { error: 'Validation error' },
      { status: 500 }
    )
  }
}
