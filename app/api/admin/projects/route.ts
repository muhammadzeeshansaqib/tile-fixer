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

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.split(' ')[1]

    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const location = formData.get('location') as string
    const imageFile = formData.get('image') as File | null
    const videoFile = formData.get('video') as File | null
    const videoUrlFromClient = formData.get('videoUrl') as string | null

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      )
    }

    let imageUrl = null
    let videoUrl = null

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Create Supabase client with service role for admin operations
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Upload image to Supabase Storage
    if (imageFile) {
      try {
        // Check if bucket exists, create if it doesn't
        const { data: buckets } = await supabase.storage.listBuckets()
        const bucketExists = buckets?.some((b) => b.name === 'portfolio-assets')

        if (!bucketExists) {
          // Create the bucket
          const { error: createError } = await supabase.storage.createBucket(
            'portfolio-assets',
            {
              public: true,
              fileSizeLimit: 52428800, // 50MB
            }
          )

          if (createError) {
            console.error('Failed to create bucket:', createError)
            return NextResponse.json(
              {
                error: 'Storage bucket not found. Please create a bucket named "portfolio-assets" in your Supabase Storage.',
                details: createError.message,
              },
              { status: 500 }
            )
          }
        }

        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
        const filePath = `projects/images/${fileName}`

        // Convert File to ArrayBuffer
        const arrayBuffer = await imageFile.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Upload to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('portfolio-assets')
          .upload(filePath, buffer, {
            contentType: imageFile.type,
            upsert: false,
          })

        if (uploadError) {
          console.error('Supabase storage upload error:', uploadError)
          return NextResponse.json(
            {
              error: 'Failed to upload image',
              details: uploadError.message,
            },
            { status: 500 }
          )
        }

        if (uploadData) {
          // Get public URL
          const { data: urlData } = supabase.storage
            .from('portfolio-assets')
            .getPublicUrl(filePath)

          if (urlData?.publicUrl) {
            imageUrl = urlData.publicUrl
            console.log('Image uploaded successfully:', imageUrl)
          } else {
            console.error('Failed to get public URL for uploaded image')
          }
        }
      } catch (error) {
        console.error('Image upload error:', error)
        return NextResponse.json(
          {
            error: 'Image upload failed',
            details: error instanceof Error ? error.message : 'Unknown error',
          },
          { status: 500 }
        )
      }
    }

    // Use video URL from client (direct upload) if provided; otherwise upload video file via API (small files only)
    if (videoUrlFromClient && videoUrlFromClient.trim()) {
      videoUrl = videoUrlFromClient.trim()
    } else if (videoFile) {
      try {
        const fileExt = videoFile.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
        const filePath = `projects/videos/${fileName}`

        const arrayBuffer = await videoFile.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('portfolio-assets')
          .upload(filePath, buffer, {
            contentType: videoFile.type,
            upsert: false,
          })

        if (uploadError) {
          console.error('Supabase storage upload error:', uploadError)
          return NextResponse.json(
            {
              error: 'Failed to upload video',
              details: uploadError.message,
            },
            { status: 500 }
          )
        }

        if (uploadData) {
          const { data: urlData } = supabase.storage
            .from('portfolio-assets')
            .getPublicUrl(filePath)
          if (urlData?.publicUrl) videoUrl = urlData.publicUrl
        }
      } catch (error) {
        console.error('Video upload error:', error)
        return NextResponse.json(
          {
            error: 'Video upload failed',
            details: error instanceof Error ? error.message : 'Unknown error',
          },
          { status: 500 }
        )
      }
    }

    // Save to Supabase - use "projects" table defined in setup SQL
    // Use only image_url so create works without image_urls column; detail page falls back to [image_url]
    const insertPayload = {
      title,
      description,
      category: location || null,
      image_url: imageUrl,
      video_urls: videoUrl ? [videoUrl] : [],
      created_at: new Date().toISOString(),
    }

    const { data: project, error: dbError } = await supabase
      .from('projects')
      .insert([insertPayload])
      .select()
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json(
        {
          error: 'Failed to save project',
          details: dbError.message || String(dbError),
        },
        { status: 500 }
      )
    }

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Project creation error:', error)
    return NextResponse.json(
      { error: 'An error occurred while creating the project' },
      { status: 500 }
    )
  }
}
