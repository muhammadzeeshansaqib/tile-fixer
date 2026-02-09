'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogOut, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ProjectList, { ProjectListRef } from '@/components/admin/project-list'
import ProjectForm from '@/components/admin/project-form'
import ToolsList, { ToolsListRef } from '@/components/admin/tools-list'
import ToolsForm from '@/components/admin/tools-form'
import ContactSubmissionsList from '@/components/admin/contact-submissions-list'

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'projects' | 'tools' | 'contacts'>('projects')
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [showToolsForm, setShowToolsForm] = useState(false)
  const projectListRef = useRef<ProjectListRef>(null)
  const toolsListRef = useRef<ToolsListRef>(null)

  useEffect(() => {
    // Check authentication - try both methods
    const isLoggedIn = localStorage.getItem('admin_logged_in')
    const adminUserStr = localStorage.getItem('admin_user')
    
    if (!isLoggedIn || !adminUserStr) {
      router.push('/admin/login')
      return
    }

    try {
      const adminUser = JSON.parse(adminUserStr)
      setUser({
        name: adminUser.name,
        email: adminUser.email,
      })
    } catch {
      localStorage.removeItem('admin_logged_in')
      localStorage.removeItem('admin_user')
      router.push('/admin/login')
    }

    setLoading(false)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_logged_in')
    localStorage.removeItem('admin_user')
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-600">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            {user && <p className="text-slate-600 mt-2">Welcome, {user.name}</p>}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:text-slate-900 transition"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8 border-b border-slate-200">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('projects')}
              className={`py-4 px-2 font-medium transition ${
                activeTab === 'projects'
                  ? 'border-b-2 border-orange-600 text-orange-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Portfolio Projects
            </button>
            <button
              onClick={() => setActiveTab('tools')}
              className={`py-4 px-2 font-medium transition ${
                activeTab === 'tools'
                  ? 'border-b-2 border-orange-600 text-orange-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Installation Tools
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`py-4 px-2 font-medium transition ${
                activeTab === 'contacts'
                  ? 'border-b-2 border-orange-600 text-orange-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Contact Submissions
            </button>
          </div>
        </div>

        {/* Portfolio Projects Section */}
        {activeTab === 'projects' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-slate-900">Portfolio Projects</h2>
              <Button
                onClick={() => setShowProjectForm(!showProjectForm)}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                <Plus size={20} className="mr-2" />
                Add Project
              </Button>
            </div>

            {showProjectForm && (
              <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                <h3 className="text-xl font-semibold text-slate-900 mb-6">Add New Project</h3>
                <ProjectForm
                  onSuccess={() => {
                    setShowProjectForm(false)
                    // Refresh the project list after successful creation
                    projectListRef.current?.refresh()
                  }}
                />
              </div>
            )}

            <ProjectList ref={projectListRef} />
          </div>
        )}

        {/* Installation Tools Section */}
        {activeTab === 'tools' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-slate-900">Tile Installation Tools</h2>
              <Button
                onClick={() => setShowToolsForm(!showToolsForm)}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                <Plus size={20} className="mr-2" />
                Add Tool
              </Button>
            </div>

            {showToolsForm && (
              <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                <h3 className="text-xl font-semibold text-slate-900 mb-6">Add Tool</h3>
                <ToolsForm
                  onSuccess={() => {
                    setShowToolsForm(false)
                    // Refresh the tools list after successful creation
                    toolsListRef.current?.refresh()
                  }}
                />
              </div>
            )}

            <ToolsList ref={toolsListRef} />
          </div>
        )}

        {/* Contact Submissions Section */}
        {activeTab === 'contacts' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-semibold text-slate-900">Contact Form Submissions</h2>
            <ContactSubmissionsList />
          </div>
        )}
      </main>
    </div>
  )
}
