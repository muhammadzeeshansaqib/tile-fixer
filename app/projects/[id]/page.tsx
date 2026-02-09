'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, MapPin, Video, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { ImageLightbox } from '@/components/image-lightbox'
import { VideoHoverPlayer } from '@/components/video-hover-player'
import { VideoLightbox } from '@/components/video-lightbox'

interface Project {
  id: string
  title: string
  description: string
  image_url?: string
  image_urls?: string[]
  video_urls?: string[]
  category?: string
  created_at: string
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null)
  const [lightboxVideo, setLightboxVideo] = useState<string | null>(null)
  const [resolvedId, setResolvedId] = useState<string | null>(null)

  useEffect(() => {
    params.then((p) => setResolvedId(p.id))
  }, [params])

  useEffect(() => {
    if (!resolvedId) return

    const supabase = createClient()
    const fetchProject = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('id', resolvedId)
          .single()

        if (error) {
          console.error('Error fetching project:', error)
          setProject(null)
          return
        }
        setProject(data)
      } catch (err) {
        console.error(err)
        setProject(null)
      } finally {
        setLoading(false)
      }
    }

    fetchProject()
  }, [resolvedId])

  // All images for this project (image_urls array, or fallback to single image_url)
  const images =
    project?.image_urls?.length > 0
      ? project.image_urls
      : project?.image_url
        ? [project.image_url]
        : []

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Loading project...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Project not found.</p>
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
            href="/#portfolio"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft size={20} />
            Back to Portfolio
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            {project.title}
          </h1>
          {project.category && (
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin size={18} />
              <span>{project.category}</span>
            </div>
          )}
        </div>

        <p className="text-slate-700 text-lg leading-relaxed mb-10 whitespace-pre-wrap">
          {project.description}
        </p>

        {/* Project images section */}
        {images.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <ImageIcon size={22} />
              Project Images
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src,
                      alt: `${project.title} - Image ${index + 1}`,
                    })
                  }
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 hover:ring-2 hover:ring-orange-500 hover:ring-offset-2 transition"
                >
                  <Image
                    src={src}
                    alt={`${project.title} - Image ${index + 1}`}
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

        {/* Videos section - embedded, play on hover */}
        {project.video_urls && project.video_urls.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Video size={22} />
              Videos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.video_urls.map((url, index) => (
                <div
                  key={url}
                  className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900 hover:ring-2 hover:ring-orange-500 hover:ring-offset-2 transition"
                >
                  <VideoHoverPlayer
                    src={url}
                    poster={images[index] ?? undefined}
                    className="w-full h-full"
                    fill
                    objectFit="cover"
                    onOpenFullscreen={() => setLightboxVideo(url)}
                  />
                  <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-xs text-white pointer-events-none">
                    Hover to play • Click for fullscreen {project.video_urls!.length > 1 ? `• Video ${index + 1}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {images.length === 0 && (!project.video_urls || project.video_urls.length === 0) && (
          <p className="text-slate-500">No images or videos for this project yet.</p>
        )}
      </main>

      {lightboxImage && (
        <ImageLightbox
          src={lightboxImage.src}
          alt={lightboxImage.alt}
          onClose={() => setLightboxImage(null)}
        />
      )}

      {lightboxVideo && (
        <VideoLightbox src={lightboxVideo} onClose={() => setLightboxVideo(null)} />
      )}
    </div>
  )
}
