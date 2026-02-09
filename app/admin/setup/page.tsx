'use client'

import React from "react"

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AdminSetupPage() {
  const [formData, setFormData] = useState({
    name: 'Talha Zubair',
    email: 'zubairtalha712@gmail.com',
    password: 'admin123',
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleCreateAdmin = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      console.log('[v0] Creating admin with:', formData.email)
      
      const response = await fetch('/api/setup/create-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      console.log('[v0] Response:', data)

      if (!response.ok) {
        setError(data.error || 'Failed to create admin')
        return
      }

      setMessage('Admin account created successfully! You can now login.')
      setTimeout(() => {
        window.location.href = '/admin/login'
      }, 2000)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error'
      setError(`Error: ${errorMsg}`)
      console.error('[v0] Setup error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Setup</h1>
          <p className="text-slate-600 mb-6">Create your first admin account</p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {message && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800 text-sm">{message}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="your-email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="Create a password"
              />
            </div>

            <Button
              onClick={handleCreateAdmin}
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg mt-6"
            >
              {loading ? 'Creating...' : 'Create Admin Account'}
            </Button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600 mb-2">Already have an account?</p>
            <Link href="/admin/login" className="text-slate-900 hover:text-slate-700 font-semibold text-sm underline">
              Login Here
            </Link>
          </div>

          <Link href="/" className="block text-center mt-4 text-slate-600 hover:text-slate-900 text-sm">
            Back to Home
          </Link>
        </div>
      </Card>
    </div>
  )
}
