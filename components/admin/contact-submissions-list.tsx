'use client'

import { useEffect, useState } from 'react'
import { Mail, Phone, Calendar, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ContactSubmission {
  id: string
  name: string
  email: string
  phone?: string
  message: string
  status: string
  created_at: string
}

export default function ContactSubmissionsList() {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const fetchSubmissions = async () => {
    try {
      setLoading(true)
      // Use API route with authentication
      const token = localStorage.getItem('admin_token')
      const response = await fetch('/api/admin/contact-submissions', {
        headers: {
          Authorization: `Bearer ${token || ''}`,
        },
      })
      const data = await response.json()

      if (response.ok && data.submissions) {
        setSubmissions(data.submissions)
      } else {
        console.error('Error fetching submissions:', data.error)
      }
    } catch (error) {
      console.error('Error fetching submissions:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('admin_token')
      const response = await fetch('/api/admin/contact-submissions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
        body: JSON.stringify({ id, status: newStatus }),
      })

      if (response.ok) {
        // Refresh the list
        fetchSubmissions()
      } else {
        console.error('Failed to update status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-slate-600">Loading submissions...</div>
  }

  if (submissions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-slate-600">No contact submissions yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {submissions.map((submission) => (
        <div
          key={submission.id}
          className="bg-white rounded-lg shadow-md p-6 border border-slate-200 hover:shadow-lg transition"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-900">{submission.name}</h3>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded ${
                    submission.status === 'new'
                      ? 'bg-blue-100 text-blue-800'
                      : submission.status === 'read'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {submission.status}
                </span>
              </div>

              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail size={16} className="text-slate-400" />
                  <a
                    href={`mailto:${submission.email}`}
                    className="hover:text-orange-600 transition"
                  >
                    {submission.email}
                  </a>
                </div>

                {submission.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={16} className="text-slate-400" />
                    <a
                      href={`tel:${submission.phone}`}
                      className="hover:text-orange-600 transition"
                    >
                      {submission.phone}
                    </a>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-slate-400" />
                  <span>
                    {new Date(submission.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-slate-700 whitespace-pre-wrap bg-slate-50 p-4 rounded-lg border border-slate-200">
              {submission.message}
            </p>
          </div>

          <div className="flex gap-2">
            {submission.status === 'new' && (
              <Button
                onClick={() => updateStatus(submission.id, 'read')}
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle size={16} className="mr-2" />
                Mark as Read
              </Button>
            )}
            {submission.status === 'read' && (
              <Button
                onClick={() => updateStatus(submission.id, 'new')}
                size="sm"
                variant="outline"
              >
                <XCircle size={16} className="mr-2" />
                Mark as New
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
