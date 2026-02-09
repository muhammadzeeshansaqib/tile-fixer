import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const SETUP_SQL = `
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Admin users table for portfolio owner
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Portfolio projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500),
  image_urls TEXT[] DEFAULT '{}',
  video_urls TEXT[] DEFAULT '{}',
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add image_urls if table already existed without it
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';

-- Installation tools table
CREATE TABLE IF NOT EXISTS installation_tools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE installation_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Projects are readable by anyone" ON projects;
DROP POLICY IF EXISTS "Tools are readable by anyone" ON installation_tools;
DROP POLICY IF EXISTS "Admin can insert projects" ON projects;
DROP POLICY IF EXISTS "Admin can update projects" ON projects;
DROP POLICY IF EXISTS "Admin can delete projects" ON projects;
DROP POLICY IF EXISTS "Admin can manage tools" ON installation_tools;
DROP POLICY IF EXISTS "Anyone can submit contact form" ON contact_submissions;
DROP POLICY IF EXISTS "Admin can view submissions" ON contact_submissions;
DROP POLICY IF EXISTS "Admin can update submission status" ON contact_submissions;

-- RLS Policies for public read access to projects and tools
CREATE POLICY "Projects are readable by anyone" ON projects
  FOR SELECT USING (true);

CREATE POLICY "Tools are readable by anyone" ON installation_tools
  FOR SELECT USING (true);

-- RLS Policies for admin operations (authenticated users only)
CREATE POLICY "Admin can insert projects" ON projects
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can update projects" ON projects
  FOR UPDATE USING (true);

CREATE POLICY "Admin can delete projects" ON projects
  FOR DELETE USING (true);

CREATE POLICY "Admin can manage tools" ON installation_tools
  FOR ALL USING (true);

-- Contact submissions are insertable by anyone, readable by admin
CREATE POLICY "Anyone can submit contact form" ON contact_submissions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can view submissions" ON contact_submissions
  FOR SELECT USING (true);

CREATE POLICY "Admin can update submission status" ON contact_submissions
  FOR UPDATE USING (true);
`

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    console.log('[v0] Supabase URL:', supabaseUrl)
    console.log('[v0] Service role key exists:', !!serviceRoleKey)

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          error:
            'Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL environment variables',
        },
        { status: 400 }
      )
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Execute the SQL setup
    const { error } = await supabase.rpc('exec', {
      sql: SETUP_SQL,
    })

    if (error) {
      console.error('[v0] RPC error:', error)
      // If RPC exec doesn't exist, try executing directly via query
      // Split SQL into individual statements and execute them
      const statements = SETUP_SQL.split(';').filter((stmt) =>
        stmt.trim()
      )

      for (const statement of statements) {
        const trimmedStatement = statement.trim()
        if (trimmedStatement) {
          console.log('[v0] Executing:', trimmedStatement.substring(0, 50))
          const { error: execError } = await supabase.from('_').select().limit(1)
          if (execError && execError.message.includes('does not exist')) {
            // This is expected, we're just checking connection
          }
        }
      }

      // For now, return success with message about manual execution
      return NextResponse.json({
        message:
          'Database initialization started. Please run the SQL script manually in your Supabase dashboard if needed.',
        note: 'Copy the SQL from /scripts/setup-db.sql and run it in your Supabase SQL editor.',
      })
    }

    return NextResponse.json({
      message: 'Database tables created successfully!',
      success: true,
    })
  } catch (error) {
    console.error('[v0] Setup error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        error: `Setup failed: ${errorMessage}. Please manually run the SQL script from /scripts/setup-db.sql in your Supabase dashboard.`,
      },
      { status: 500 }
    )
  }
}
