'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SETUP_SQL } from '@/lib/db-setup'

export default function SetupPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [showSql, setShowSql] = useState(false)

  const handleInitializeDatabase = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch('/api/setup/init-database', {
        method: 'POST',
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to initialize database')
        return
      }

      setMessage(data.message || 'Database initialized successfully!')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(`Error: ${errorMessage}`)
      console.error('[v0] Setup error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopySql = () => {
    navigator.clipboard.writeText(SETUP_SQL)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-white shadow-xl">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Portfolio Setup
        </h1>
        <p className="text-slate-600 mb-8">
          Initialize your database to get started with the tile fixer portfolio.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h2 className="font-semibold text-blue-900 mb-2">Before You Start:</h2>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ Add SUPABASE_SERVICE_ROLE_KEY to environment variables</li>
            <li>✓ Add JWT_SECRET to environment variables</li>
            <li>✓ Have your Supabase project ready</li>
          </ul>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 text-sm font-medium mb-3">{error}</p>
            <p className="text-red-700 text-xs mb-3">
              <strong>Manual Setup:</strong> Copy the SQL below and run it in your Supabase SQL Editor
            </p>
            <button
              onClick={() => setShowSql(!showSql)}
              className="text-red-700 hover:text-red-900 text-xs underline font-semibold"
            >
              {showSql ? 'Hide SQL' : 'Show SQL'}
            </button>
          </div>
        )}

        {message && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800 text-sm font-medium">{message}</p>
            <p className="text-green-700 text-sm mt-2">
              Database setup complete! If you need to create an admin account, use the register API endpoint or create it directly in the database.
            </p>
          </div>
        )}

        {showSql && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 max-h-64 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-700">SQL Setup Script</p>
              <button
                onClick={handleCopySql}
                className="flex items-center gap-1 text-xs bg-slate-900 text-white px-2 py-1 rounded hover:bg-slate-800"
              >
                {copied ? (
                  <>
                    <Check size={14} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-slate-700 font-mono whitespace-pre-wrap break-words">
              {SETUP_SQL}
            </pre>
          </div>
        )}

        <div className="space-y-3">
          <Button
            onClick={handleInitializeDatabase}
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg"
          >
            {loading ? 'Initializing...' : 'Initialize Database'}
          </Button>

          <details className="text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-200">
            <summary className="font-semibold cursor-pointer text-slate-700 mb-2">
              Manual Setup Instructions
            </summary>
            <ol className="space-y-2 ml-4 list-decimal">
              <li>Go to your Supabase project dashboard</li>
              <li>Navigate to the SQL Editor</li>
              <li>
                <button
                  onClick={handleCopySql}
                  className="text-blue-600 hover:text-blue-800 underline font-semibold"
                >
                  Copy the SQL script
                </button>
              </li>
              <li>Paste it into the SQL Editor</li>
              <li>Click "Run" to execute</li>
              <li>Come back here and click "Initialize Database"</li>
            </ol>
          </details>
        </div>
      </Card>
    </main>
  )
}
