import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    message: 'API is working',
    timestamp: new Date().toISOString()
  })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  console.log('[v0] Test endpoint received:', body)
  return NextResponse.json({
    message: 'POST received',
    receivedData: body,
    timestamp: new Date().toISOString()
  })
}
