import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

function verifyToken(token: string): { id: string; email: string } | null {
  try {
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-this'
    const decoded = jwt.verify(token, jwtSecret) as { id: string; email: string }
    return decoded
  } catch {
    return null
  }
}

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceRoleKey) return null
  return createClient(supabaseUrl, serviceRoleKey)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.split(' ')[1]
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const supabase = getSupabase()
    if (!supabase) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    const formData = await request.formData()
    const imageFile = formData.get('image') as File | null
    if (!imageFile) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from('projects')
      .select('image_urls, image_url')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `projects/images/${fileName}`

    const arrayBuffer = await imageFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const { error: uploadError } = await supabase.storage
      .from('portfolio-assets')
      .upload(filePath, buffer, {
        contentType: imageFile.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
    }

    const { data: urlData } = supabase.storage
      .from('portfolio-assets')
      .getPublicUrl(filePath)

    const newUrl = urlData?.publicUrl
    if (!newUrl) {
      return NextResponse.json({ error: 'Failed to get image URL' }, { status: 500 })
    }

    // Include existing images: use image_urls if present, else fall back to image_url so we append instead of replace
    const currentUrls =
      Array.isArray(existing.image_urls) && existing.image_urls.length > 0
        ? existing.image_urls
        : existing.image_url
          ? [existing.image_url]
          : []
    const newUrls = [...currentUrls, newUrl]
    const newImageUrl = currentUrls.length === 0 ? newUrl : (existing.image_url || currentUrls[0])

    const { data: project, error: updateError } = await supabase
      .from('projects')
      .update({
        image_urls: newUrls,
        image_url: newImageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Update error:', updateError)
      return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
    }

    return NextResponse.json(project, { status: 200 })
  } catch (error) {
    console.error('Add image error:', error)
    return NextResponse.json({ error: 'An error occurred' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.split(' ')[1]
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const supabase = getSupabase()
    if (!supabase) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    const body = await request.json()
    const { url } = body
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Image URL required' }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from('projects')
      .select('image_urls, image_url')
      .eq('id', id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Same as POST: use image_urls if present, else image_url
    const currentUrls =
      Array.isArray(existing.image_urls) && existing.image_urls.length > 0
        ? existing.image_urls
        : existing.image_url
          ? [existing.image_url]
          : []
    const filtered = currentUrls.filter((u: string) => u !== url)
    const newImageUrl = filtered.length > 0 ? filtered[0] : null

    const { data: project, error: updateError } = await supabase
      .from('projects')
      .update({
        image_urls: filtered,
        image_url: newImageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Update error:', updateError)
      return NextResponse.json({ error: 'Failed to remove image' }, { status: 500 })
    }

    return NextResponse.json(project, { status: 200 })
  } catch (error) {
    console.error('Delete image error:', error)
    return NextResponse.json({ error: 'An error occurred' }, { status: 500 })
  }
}
