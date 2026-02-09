# Deployment Guide - Tile Fixer Portfolio

## Environment Variables Setup

### For Local Development (`.env.local`)

Create a `.env.local` file in your project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret
JWT_SECRET=your-random-jwt-secret
# Optional
RESEND_API_KEY=your-resend-api-key
```

### For Production (Vercel)

#### Step 1: Push Your Code to GitHub

1. Create a GitHub repository
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/your-repo.git
   git push -u origin main
   ```

#### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click "Add New Project"
4. Import your GitHub repository
5. Click "Deploy"

#### Step 3: Add Environment Variables in Vercel

**After your first deployment:**

1. Go to your project dashboard on Vercel
2. Click on **Settings** → **Environment Variables**
3. Add each variable:

   | Variable Name | Value | Environment |
   |--------------|-------|-------------|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://laolmhvsowhafooptgtn.supabase.co` | Production, Preview, Development |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon key | Production, Preview, Development |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your service role key | Production, Preview, Development |
   | `JWT_SECRET` | Your JWT secret | Production, Preview, Development |
   | `RESEND_API_KEY` | (Optional) Your Resend key | Production, Preview, Development |

4. **Important**: Make sure to select **all environments** (Production, Preview, Development) for each variable
5. Click "Save"

#### Step 4: Redeploy

After adding environment variables:

1. Go to **Deployments** tab
2. Click the **three dots** (⋯) on your latest deployment
3. Click **Redeploy**
4. Or push a new commit to trigger automatic deployment

### For Other Hosting Platforms

#### Netlify

1. Go to Site settings → Environment variables
2. Add all the same variables
3. Redeploy

#### Railway

1. Go to your project → Variables
2. Add all the same variables
3. Redeploy

#### Render

1. Go to Environment → Environment Variables
2. Add all the same variables
3. Redeploy

## Important Notes

### Security

- **Never commit `.env.local` to Git** - it's already in `.gitignore`
- **Never share your `SUPABASE_SERVICE_ROLE_KEY`** publicly
- **Use different `JWT_SECRET` values** for local and production
- **Rotate keys** if they're accidentally exposed

### Environment Variable Types

- **`NEXT_PUBLIC_*`** variables: Exposed to the browser (safe for public keys)
- **`SUPABASE_SERVICE_ROLE_KEY`**: Server-side only (never exposed to browser)
- **`JWT_SECRET`**: Server-side only (never exposed to browser)

### Supabase Storage Setup

Make sure you've created the storage bucket in Supabase:

1. Go to Supabase Dashboard → Storage
2. Create bucket named: `portfolio-assets`
3. Make it **Public**
4. This works the same in production as local

**Large video uploads:** Videos are uploaded directly from the browser to Supabase Storage (so there is no API body size limit). For this to work, the bucket must allow uploads from the anon key:

1. In Supabase Dashboard → Storage → **Policies** (or **Configuration** for the bucket)
2. Add a policy for bucket `portfolio-assets` that allows **INSERT** (upload). For example, in SQL Editor run:
   ```sql
   CREATE POLICY "Allow public uploads to portfolio-assets"
   ON storage.objects FOR INSERT
   TO public
   WITH CHECK (bucket_id = 'portfolio-assets');
   ```
3. Optionally restrict by path (e.g. only `projects/videos/`) if you prefer.

### Database Setup

The database tables should already be set up. If not:

1. Go to `/setup` on your production site
2. Or run the SQL script manually in Supabase SQL Editor

## Verification Checklist

After deployment, verify:

- [ ] Environment variables are set in Vercel
- [ ] Site is deployed and accessible
- [ ] Admin login works (`/admin/login`)
- [ ] Can upload projects with images
- [ ] Can upload tools with images
- [ ] Contact form works
- [ ] Projects and tools display on homepage
- [ ] Contact submissions appear in admin dashboard

## Troubleshooting

### "Server is not fully configured" error

- Check that all environment variables are set in Vercel
- Make sure you selected all environments (Production, Preview, Development)
- Redeploy after adding variables

### Images not uploading

- Verify `portfolio-assets` bucket exists in Supabase
- Check that bucket is public
- Check browser console for specific errors

### Database errors

- Verify database tables exist (run setup SQL if needed)
- Check RLS policies are set correctly
- Verify service role key has correct permissions

## Support

If you encounter issues:

1. Check Vercel deployment logs
2. Check browser console for errors
3. Verify all environment variables are set correctly
4. Ensure Supabase project is active and accessible
