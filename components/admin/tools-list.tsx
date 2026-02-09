'use client'

import { useEffect, useState, useImperativeHandle, forwardRef } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Trash2 } from 'lucide-react'

interface Tool {
  id: string
  name: string
  description?: string
  image_url?: string
  created_at: string
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
)

export interface ToolsListRef {
  refresh: () => void
}

const ToolsList = forwardRef<ToolsListRef>((props, ref) => {
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTools = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('installation_tools')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      setTools(data || [])
    } catch (error) {
      console.error('Error fetching tools:', error)
    } finally {
      setLoading(false)
    }
  }

  useImperativeHandle(ref, () => ({
    refresh: fetchTools,
  }))

  useEffect(() => {
    fetchTools()
  }, [])

  const deleteTool = async (id: string) => {
    try {
      const { error } = await supabase
        .from('installation_tools')
        .delete()
        .eq('id', id)

      if (error) throw error

      setTools(tools.filter((t) => t.id !== id))
    } catch (error) {
      console.error('Error deleting tool:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-slate-600">Loading tools...</div>
  }

  if (tools.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-slate-600">No tools yet. Add your first tool!</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tools.map((tool) => (
        <div
          key={tool.id}
          className="bg-white rounded-lg shadow-md p-6 border border-slate-200 hover:shadow-lg transition"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <h3 className="text-lg font-semibold text-slate-900">{tool.name}</h3>
            <button
              onClick={() => deleteTool(tool.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded transition flex-shrink-0"
              aria-label="Delete tool"
            >
              <Trash2 size={18} />
            </button>
          </div>
          {tool.description && <p className="text-slate-600 text-sm mb-3">{tool.description}</p>}
          <p className="text-xs text-slate-400">
            Added: {new Date(tool.created_at).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  )
})

ToolsList.displayName = 'ToolsList'

export default ToolsList
