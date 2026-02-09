'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { ImageLightbox } from '@/components/image-lightbox'

interface Tool {
  id: string
  name: string
  description?: string
  image_url?: string
  created_at: string
}

export default function ToolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [tool, setTool] = useState<Tool | null>(null)
  const [loading, setLoading] = useState(true)
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null)
  const [resolvedId, setResolvedId] = useState<string | null>(null)

  useEffect(() => {
    params.then((p) => setResolvedId(p.id))
  }, [params])

  useEffect(() => {
    if (!resolvedId) return

    const supabase = createClient()
    const fetchTool = async () => {
      try {
        const { data, error } = await supabase
          .from('installation_tools')
          .select('*')
          .eq('id', resolvedId)
          .single()

        if (error) {
          console.error('Error fetching tool:', error)
          setTool(null)
          return
        }
        setTool(data)
      } catch (err) {
        console.error(err)
        setTool(null)
      } finally {
        setLoading(false)
      }
    }

    fetchTool()
  }, [resolvedId])

  // All images for this tool (main image; extend with image_urls if added later)
  const images = tool?.image_url ? [tool.image_url] : []

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Loading tool...</p>
      </div>
    )
  }

  if (!tool) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Tool not found.</p>
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/#tools"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft size={20} />
            Back to Tools
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            {tool.name}
          </h1>
        </div>

        {tool.description && (
          <p className="text-slate-700 text-lg leading-relaxed mb-10 whitespace-pre-wrap">
            {tool.description}
          </p>
        )}

        {/* Tool images section */}
        {images.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <ImageIcon size={22} />
              Tool Images
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src,
                      alt: `${tool.name} - Image ${index + 1}`,
                    })
                  }
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 hover:ring-2 hover:ring-orange-500 hover:ring-offset-2 transition"
                >
                  <Image
                    src={src}
                    alt={`${tool.name} - Image ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span className="absolute bottom-2 right-2 rounded bg-black/50 px-2 py-1 text-xs text-white">
                    Click to view full size
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {images.length === 0 && (
          <p className="text-slate-500">No images for this tool yet.</p>
        )}
      </main>

      {lightboxImage && (
        <ImageLightbox
          src={lightboxImage.src}
          alt={lightboxImage.alt}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </div>
  )
}
