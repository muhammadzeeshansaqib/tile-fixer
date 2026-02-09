'use client'

import React from 'react'
import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Trash2, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ProjectFormProps {
  onSuccess: () => void
  project?: {
    id: string
    title: string
    description: string
    category?: string
    image_url?: string
    image_urls?: string[]
    video_urls?: string[]
  } | null
}

export default function ProjectForm({ onSuccess, project }: ProjectFormProps) {
  const isEdit = !!project
  const [formData, setFormData] = useState({
    title: project?.title ?? '',
    description: project?.description ?? '',
    location: project?.category ?? '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [images, setImages] = useState<string[]>(() => {
    if (project?.image_urls?.length) return project.image_urls
    if (project?.image_url) return [project.image_url]
    return []
  })
  const [addingImage, setAddingImage] = useState(false)
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0]
    if (file) {
      if (type === 'image') setImageFile(file)
      else setVideoFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const token = localStorage.getItem('admin_token')
      if (isEdit) {
        const res = await fetch(`/api/admin/projects/${project!.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token || ''}`,
          },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            category: formData.location || null,
            image_urls: images,
          }),
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.details || data.error || 'Failed to update project')
        }
      } else {
        let videoUrlFromDirectUpload: string | null = null
        if (videoFile) {
          try {
            const supabase = createClient()
            const fileExt = videoFile.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
            const filePath = `projects/videos/${fileName}`
            const { error: uploadError } = await supabase.storage
              .from('portfolio-assets')
              .upload(filePath, videoFile, {
                contentType: videoFile.type,
                upsert: false,
              })
            if (uploadError) throw new Error(uploadError.message)
            const { data: urlData } = supabase.storage
              .from('portfolio-assets')
              .getPublicUrl(filePath)
            if (urlData?.publicUrl) videoUrlFromDirectUpload = urlData.publicUrl
          } catch (videoErr) {
            throw new Error(
              videoErr instanceof Error ? videoErr.message : 'Video upload failed. Ensure Storage allows uploads (see README).'
            )
          }
        }
        const formDataToSend = new FormData()
        formDataToSend.append('title', formData.title)
        formDataToSend.append('description', formData.description)
        formDataToSend.append('location', formData.location)
        if (imageFile) formDataToSend.append('image', imageFile)
        if (videoUrlFromDirectUpload) formDataToSend.append('videoUrl', videoUrlFromDirectUpload)
        const res = await fetch('/api/admin/projects', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token || ''}` },
          body: formDataToSend,
        })
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.details || data.error || 'Failed to create project')
        }
      }
      setFormData({ title: '', description: '', location: '' })
      setImageFile(null)
      setVideoFile(null)
      setImages([])
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleAddImage = async () => {
    if (!project?.id || !imageFile) return
    setError('')
    setAddingImage(true)
    try {
      const token = localStorage.getItem('admin_token')
      const formDataToSend = new FormData()
      formDataToSend.append('image', imageFile)
      const res = await fetch(`/api/admin/projects/${project.id}/images`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token || ''}` },
        body: formDataToSend,
      })
      if (!res.ok) throw new Error('Failed to add image')
      const data = await res.json()
      const urls =
        Array.isArray(data.image_urls) && data.image_urls.length > 0
          ? data.image_urls
          : data.image_url
            ? [data.image_url]
            : images
      setImages(urls)
      setImageFile(null)
      const input = document.getElementById('add-image-input') as HTMLInputElement
      if (input) input.value = ''
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add image')
    } finally {
      setAddingImage(false)
    }
  }

  const handleDeleteImage = async (url: string) => {
    if (!project?.id) return
    setError('')
    setDeletingUrl(url)
    try {
      const token = localStorage.getItem('admin_token')
      const res = await fetch(`/api/admin/projects/${project.id}/images`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
        body: JSON.stringify({ url }),
      })
      if (!res.ok) throw new Error('Failed to remove image')
      const data = await res.json()
      const urls = Array.isArray(data.image_urls) ? data.image_urls : []
      setImages(urls)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove image')
    } finally {
      setDeletingUrl(null)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-900 mb-2">
          Project Title *
        </label>
        <Input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g., Bathroom Tile Installation"
          required
          className="w-full"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-900 mb-2">
          Description *
        </label>
        <Textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the project..."
          rows={4}
          required
          className="w-full"
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-slate-900 mb-2">
          Location
        </label>
        <Input
          type="text"
          id="location"
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="Project location"
          className="w-full"
        />
      </div>

      {/* Existing project: manage images */}
      {isEdit && (
        <div>
          <label className="block text-sm font-medium text-slate-900 mb-2">
            Project Images
          </label>
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
              {images.map((url) => (
                <div
                  key={url}
                  className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                >
                  <Image
                    src={url}
                    alt="Project"
                    fill
                    className="object-cover"
                    sizes="160px"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(url)}
                    disabled={deletingUrl === url}
                    className="absolute top-1 right-1 p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                    aria-label="Delete image"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="add-image-input"
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'image')}
              className="block w-full max-w-xs text-sm text-slate-500 file:mr-2 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700"
            />
            <Button
              type="button"
              onClick={handleAddImage}
              disabled={!imageFile || addingImage}
              size="sm"
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              <Plus size={16} className="mr-1" />
              {addingImage ? 'Adding...' : 'Add Image'}
            </Button>
          </div>
          {imageFile && (
            <p className="text-sm text-slate-600 mt-1">{imageFile.name} selected</p>
          )}
        </div>
      )}

      {/* New project: single image + video */}
      {!isEdit && (
        <>
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-slate-900 mb-2">
              Project Image
            </label>
            <input
              type="file"
              id="image"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'image')}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
            />
            {imageFile && <p className="text-sm text-slate-600 mt-2">{imageFile.name}</p>}
          </div>
          <div>
            <label htmlFor="video" className="block text-sm font-medium text-slate-900 mb-2">
              Project Video
            </label>
            <input
              type="file"
              id="video"
              accept="video/*"
              onChange={(e) => handleFileChange(e, 'video')}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
            />
            {videoFile && <p className="text-sm text-slate-600 mt-2">{videoFile.name}</p>}
          </div>
        </>
      )}

      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={loading}
          className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
        >
          {loading ? (isEdit ? 'Saving...' : 'Creating...') : isEdit ? 'Save Changes' : 'Create Project'}
        </Button>
      </div>
    </form>
  )
}
