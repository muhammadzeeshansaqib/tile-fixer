'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminPage() {
  const router = useRouter()

  useEffect(() => {
    // Check if admin is logged in
    const token = localStorage.getItem('admin_token')
    
    if (token) {
      // Redirect to dashboard
      router.push('/admin/dashboard')
    } else {
      // Redirect to login
      router.push('/admin/login')
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-slate-600">Redirecting...</p>
    </div>
  )
}
