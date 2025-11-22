# 12X Video Overview Tool - Vercel Deployment Guide

## One-Click Deployment (3 Steps)

### Step 1: Download the Project

Download the complete project from this workspace or clone from GitHub.

### Step 2: Push to GitHub

```bash
# Navigate to project
cd video-overview-tool

# The repository is already initialized with all commits
# Just add your GitHub remote and push:
git remote add origin https://github.com/YOUR_USERNAME/video-overview-tool.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (free account works)
2. Click **"Add New Project"**
3. Click **"Import Git Repository"**
4. Select your `video-overview-tool` repository
5. Vercel auto-detects Vite - just add environment variables:

**Environment Variables (REQUIRED)**:

| Variable | Value |
|----------|-------|
| `VITE_SUPABASE_URL` | `https://ouzrnxsruetzqywbfzeg.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im91enJueHNydWV0enF5d2JmemVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1MTgwMDksImV4cCI6MjA3OTA5NDAwOX0.Z9p0GF9Ef5snyPwcH8hbs0g90s4CGdnhJ81GRVdfUxc` |

6. Click **"Deploy"** - Done!

Your app will be live at: `https://video-overview-tool.vercel.app` (or similar URL)

---

## Alternative: Vercel CLI (Advanced)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to project
cd video-overview-tool

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# When prompted for environment variables, enter the values above
```

---

## Build Configuration

Vercel auto-detects these from `vercel.json`:

| Setting | Value |
|---------|-------|
| Framework | Vite |
| Build Command | `pnpm run build:prod` |
| Output Directory | `dist` |
| Install Command | `pnpm install --prefer-offline` |

---

## Performance Benefits

| Feature | Without Vercel | With Vercel |
|---------|---------------|-------------|
| Global CDN | Limited | 70+ edge locations |
| Load Time | ~2-3s | ~500ms-1s |
| SSL/HTTPS | Manual | Automatic |
| HTTP/2 & HTTP/3 | No | Yes |
| Caching | Basic | Smart edge caching |
| Compression | Gzip | Gzip + Brotli |
| Analytics | None | Built-in |
| Preview Deploys | None | Per PR/Branch |

---

## Custom Domain (Optional)

After deployment:
1. Go to Vercel Dashboard > Your Project > Settings > Domains
2. Add your custom domain (e.g., `video.yourdomain.com`)
3. Update your DNS as instructed by Vercel
4. SSL certificate is automatically provisioned

---

## Continuous Deployment

With GitHub + Vercel integration:
- **Push to main** = Automatic production deployment
- **Push to branch** = Automatic preview deployment
- **Pull request** = Preview URL with testing

---

## Backend Information

The Supabase backend is already fully configured:

| Component | Status |
|-----------|--------|
| Database | Active (PostgreSQL) |
| Edge Functions | 9 functions active |
| Storage | Configured with CORS |
| Authentication | Not required (anonymous access) |
| Rate Limiting | 10 jobs/day per user |

**No backend changes needed** - Vercel deployment only changes frontend hosting.

---

## Troubleshooting

### Build Fails
- Ensure `pnpm-lock.yaml` is committed
- Check Vercel build logs for specific errors

### Environment Variables Not Working
- Redeploy after adding variables
- Add to ALL environments (Production, Preview, Development)

### CORS Issues
- Supabase already allows all origins (`*`)
- No additional configuration needed

### Audio/Files Not Loading
- Storage buckets have public access
- Check browser console for specific errors

---

## File Structure

```
video-overview-tool/
├── .git/                    # Git repository (initialized)
├── .gitignore              # Git ignore rules
├── .env.example            # Environment template
├── README.md               # Project documentation
├── VERCEL_DEPLOYMENT.md    # This file
├── vercel.json             # Vercel configuration
├── package.json            # Dependencies
├── pnpm-lock.yaml          # Lock file
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # TailwindCSS
├── src/                    # Source code
│   ├── App.tsx            # Main component
│   ├── components/        # UI components
│   └── lib/               # Utilities
└── public/                 # Static assets
```

---

## Support

- **Vercel Issues**: Check deployment logs in Vercel dashboard
- **Backend Issues**: Check Supabase function logs
- **Feature Requests**: Create GitHub issue
