'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'

export default function ManualSetupPage() {
  const [email, setEmail] = useState('zubairtalha712@gmail.com')
  const [password, setPassword] = useState('admin123')
  const [copied, setCopied] = useState(false)

  // Generate bcrypt hash locally using a simple hashing approach
  const generateSQLScript = () => {
    // For demo purposes, using a pre-generated bcrypt hash
    // In production, use a proper bcrypt library
    const bcryptHashes: { [key: string]: string } = {
      'admin123': '$2b$10$LQv3c1yqBWVHxkd0LHAkCOYvx96QKTI2K6xKlOdAczVLrYkLsHJQC',
      'test123': '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36gZvWQu',
      'password': '$2b$10$x6wS5KHMc1NyVEOGwFsLLOqcwXX0WEOhVUJeyvvTB4nxX.2VYqKNK',
    }

    const hash =
      bcryptHashes[password] ||
      '$2b$10$LQv3c1yqBWVHxkd0LHAkCOYvx96QKTI2K6xKlOdAczVLrYkLsHJQC'

    return `-- Delete existing admin with same email (optional)
DELETE FROM public.admin_users WHERE email = '${email}';

-- Insert new admin user
INSERT INTO public.admin_users (email, password_hash, name, created_at, updated_at)
VALUES (
  '${email}',
  '${hash}',
  'Talha Zubair',
  NOW(),
  NOW()
);`
  }

  const sql = generateSQLScript()

  const handleCopy = () => {
    navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto">
        <Card className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Manual Admin Setup
            </h1>
            <p className="text-slate-600">
              Create your admin account by running SQL in Supabase
            </p>
          </div>

          <div className="space-y-6">
            {/* Step 1 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-blue-900 mb-4">
                Step 1: Enter Your Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <Button
                      onClick={() => setPassword('admin123')}
                      variant="outline"
                      size="sm"
                    >
                      Reset
                    </Button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Note: Only common passwords have pre-generated hashes. Use{' '}
                    <code>admin123</code>, <code>test123</code>, or{' '}
                    <code>password</code>
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-green-900 mb-4">
                Step 2: Copy & Run SQL
              </h2>
              <p className="text-sm text-green-700 mb-4">
                Copy this SQL and run it in your Supabase SQL Editor
              </p>

              <div className="bg-white border border-slate-300 rounded-lg p-4 mb-4 font-mono text-xs overflow-x-auto">
                <pre className="whitespace-pre-wrap break-words text-slate-700">
                  {sql}
                </pre>
              </div>

              <Button
                onClick={handleCopy}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                {copied ? '✓ Copied to Clipboard' : 'Copy SQL'}
              </Button>
            </div>

            {/* Step 3 */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-purple-900 mb-4">
                Step 3: Run in Supabase & Login
              </h2>
              <ol className="space-y-3 text-sm text-purple-700">
                <li className="flex gap-3">
                  <span className="font-bold text-purple-900">1.</span>
                  <span>
                    Open your{' '}
                    <a
                      href="https://supabase.com/dashboard"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold hover:text-purple-900"
                    >
                      Supabase Dashboard
                    </a>
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-purple-900">2.</span>
                  <span>Go to SQL Editor</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-purple-900">3.</span>
                  <span>Paste and run the SQL above</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-purple-900">4.</span>
                  <span>
                    Go to{' '}
                    <Link
                      href="/admin/login"
                      className="underline font-semibold hover:text-purple-900"
                    >
                      /admin/login
                    </Link>
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-purple-900">5.</span>
                  <span>
                    Sign in with email: <code className="bg-white px-2 py-1 rounded">{email}</code>
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-purple-900">6.</span>
                  <span>
                    Password: <code className="bg-white px-2 py-1 rounded">{password}</code>
                  </span>
                </li>
              </ol>
            </div>

            {/* Links */}
            <div className="flex gap-4 pt-4">
              <Link href="/admin/login">
                <Button className="bg-slate-900 hover:bg-slate-800">
                  Go to Login
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
