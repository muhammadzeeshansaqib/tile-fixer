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
    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const imageFile = formData.get('image') as File | null

    if (!name) {
      return NextResponse.json({ error: 'Tool name is required' }, { status: 400 })
    }

    let imageUrl = null

    // Upload image to Supabase Storage
    if (imageFile) {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !serviceRoleKey) {
          console.warn('Supabase credentials not configured, skipping image upload')
        } else {
          // Create Supabase client with service role for admin operations
          const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)

          // Check if bucket exists, create if it doesn't
          const { data: buckets } = await supabaseAdmin.storage.listBuckets()
          const bucketExists = buckets?.some((b) => b.name === 'portfolio-assets')

          if (!bucketExists) {
            // Create the bucket
            const { error: createError } = await supabaseAdmin.storage.createBucket(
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
          const filePath = `tools/${fileName}`

          // Convert File to ArrayBuffer
          const arrayBuffer = await imageFile.arrayBuffer()
          const buffer = Buffer.from(arrayBuffer)

          // Upload to Supabase Storage
          const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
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
            const { data: urlData } = supabaseAdmin.storage
              .from('portfolio-assets')
              .getPublicUrl(filePath)

            if (urlData?.publicUrl) {
              imageUrl = urlData.publicUrl
              console.log('Image uploaded successfully:', imageUrl)
            } else {
              console.error('Failed to get public URL for uploaded image')
            }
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

    // Save to Supabase
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)
    const { data: tool, error: dbError } = await supabase
      .from('installation_tools')
      .insert([
        {
          name,
          description: description || null,
          image_url: imageUrl,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      return NextResponse.json({ error: 'Failed to save tool' }, { status: 500 })
    }

    return NextResponse.json(tool, { status: 201 })
  } catch (error) {
    console.error('Tool creation error:', error)
    return NextResponse.json(
      { error: 'An error occurred while adding the tool' },
      { status: 500 }
    )
  }
}
