'use client'

import React, { useRef } from 'react'

interface VideoHoverPlayerProps {
  src: string
  poster?: string
  className?: string
  fill?: boolean
  objectFit?: 'cover' | 'contain'
  /** When provided, clicking the video opens fullscreen (e.g. VideoLightbox). Use stopPropagation so parent Link does not navigate. */
  onOpenFullscreen?: () => void
}

/**
 * Video that plays on hover and pauses on mouse leave. Optionally opens fullscreen on click.
 */
export function VideoHoverPlayer({
  src,
  poster,
  className = '',
  fill = true,
  objectFit = 'cover',
  onOpenFullscreen,
}: VideoHoverPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleMouseEnter = () => {
    videoRef.current?.play().catch(() => {})
  }

  const handleMouseLeave = () => {
    videoRef.current?.pause()
  }

  const handleClick = (e: React.MouseEvent) => {
    if (onOpenFullscreen) {
      e.preventDefault()
      e.stopPropagation()
      onOpenFullscreen()
    }
  }

  return (
    <div
      className={`relative overflow-hidden cursor-pointer ${fill ? 'absolute inset-0' : ''} ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      role={onOpenFullscreen ? 'button' : undefined}
      aria-label={onOpenFullscreen ? 'Play video fullscreen' : undefined}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        className={`w-full h-full object-${objectFit} pointer-events-none`}
      />
      {onOpenFullscreen && (
        <span className="absolute bottom-2 right-2 rounded bg-black/50 px-2 py-1 text-xs text-white pointer-events-none">
          Click for fullscreen
        </span>
      )}
    </div>
  )
}
