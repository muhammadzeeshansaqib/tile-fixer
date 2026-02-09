'use client'

import { useEffect, useState, useImperativeHandle, forwardRef } from 'react'
import { createClient } from '@supabase/supabase-js'
import Image from 'next/image'
import { Trash2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ProjectForm from '@/components/admin/project-form'

interface Project {
  id: string
  title: string
  description: string
  location?: string
  image_url?: string
  image_urls?: string[]
  video_urls?: string[]
  category?: string
  created_at: string
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
)

export interface ProjectListRef {
  refresh: () => void
}

const ProjectList = forwardRef<ProjectListRef>((props, ref) => {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      const mapped =
        data?.map((p: any) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          location: p.category ?? undefined,
          image_url: p.image_url,
          image_urls: p.image_urls ?? (p.image_url ? [p.image_url] : []),
          video_urls: p.video_urls ?? [],
          category: p.category,
          created_at: p.created_at,
        })) ?? []

      setProjects(mapped)
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  useImperativeHandle(ref, () => ({
    refresh: fetchProjects,
  }))

  useEffect(() => {
    fetchProjects()
  }, [])

  const deleteProject = async (id: string) => {
    try {
      const { error } = await supabase.from('projects').delete().eq('id', id)
      if (error) throw error
      setProjects((prev) => prev.filter((p) => p.id !== id))
      if (editingProject?.id === id) setEditingProject(null)
    } catch (error) {
      console.error('Error deleting project:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-slate-600">Loading projects...</div>
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-slate-600">No projects yet. Create your first project!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {editingProject && (
        <div className="bg-white rounded-lg shadow-md p-8 mb-8 border-2 border-orange-200">
          <h3 className="text-xl font-semibold text-slate-900 mb-6">Edit Project</h3>
          <ProjectForm
            project={editingProject}
            onSuccess={() => {
              setEditingProject(null)
              fetchProjects()
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => setEditingProject(null)}
          >
            Cancel
          </Button>
        </div>
      )}

      {projects.map((project) => (
        <div
          key={project.id}
          className="bg-white rounded-lg shadow-md p-6 border border-slate-200 hover:shadow-lg transition"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 flex gap-4">
              {project.image_url && (
                <div className="relative w-24 h-24 flex-shrink-0 rounded overflow-hidden bg-slate-100">
                  <Image
                    src={project.image_url}
                    alt={project.title}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{project.title}</h3>
                <p className="text-slate-600 mb-2 line-clamp-2">{project.description}</p>
                {project.location && (
                  <p className="text-sm text-slate-500">📍 {project.location}</p>
                )}
                {project.image_urls && project.image_urls.length > 1 && (
                  <p className="text-xs text-slate-400 mt-1">
                    {project.image_urls.length} images
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-3">
                  Created: {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => setEditingProject(project)}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded transition"
                aria-label="Edit project"
              >
                <Pencil size={20} />
              </button>
              <button
                onClick={() => deleteProject(project.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                aria-label="Delete project"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
})

ProjectList.displayName = 'ProjectList'

export default ProjectList
