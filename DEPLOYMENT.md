# LeadFlow Deployment Guide

This guide covers deploying LeadFlow to Vercel or any other hosting platform that supports Next.js 15.

## 🚀 Quick Deploy to Vercel

### Prerequisites
- GitHub/GitLab/Bitbucket account
- Vercel account (free tier works great)
- Supabase project set up

### Step-by-Step Deployment

#### 1. Push to Git Repository
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

#### 2. Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your Git repository
4. Configure your project:
   - **Framework Preset:** Next.js
   - **Root Directory:** ./
   - **Build Command:** `npm run build`
   - **Output Directory:** .next

#### 3. Configure Environment Variables

Add these environment variables in Vercel dashboard (Settings → Environment Variables):

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Database URL (for Drizzle)
DATABASE_URL=postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres

# Next.js Configuration
NEXTAUTH_SECRET=your_random_secret_key
NEXTAUTH_URL=https://your-app.vercel.app
```

**Important:** Update `NEXTAUTH_URL` with your actual Vercel deployment URL after first deploy.

#### 4. Configure Supabase Auth Redirect URLs

1. Go to your Supabase Dashboard
2. Navigate to Authentication → URL Configuration
3. Add these URLs to "Redirect URLs":
   ```
   http://localhost:3000/auth/callback
   https://your-app.vercel.app/auth/callback
   ```

#### 5. Deploy

Click "Deploy" and Vercel will:
- Install dependencies
- Build your application
- Deploy to a global CDN

Your app will be live at `https://your-app.vercel.app`!

## 🔧 Post-Deployment Configuration

### Update Callback URLs

After your first deployment:

1. Get your Vercel URL (e.g., `https://leadflow-xyz.vercel.app`)
2. Update environment variable:
   ```bash
   NEXTAUTH_URL=https://leadflow-xyz.vercel.app
   ```
3. Update Supabase redirect URLs with your production URL
4. Redeploy to apply changes

### Run Database Migrations

If you haven't run migrations yet:

```bash
# From your local machine with DATABASE_URL set
npm run db:push
```

Or use Vercel CLI:

```bash
vercel env pull .env.local
npm run db:push
```

## 🏗️ Alternative Deployment Options

### Deploy to Railway

1. Connect your GitHub repository
2. Add environment variables
3. Deploy automatically on push

### Deploy to Render

1. Create a new Web Service
2. Connect repository
3. Add environment variables
4. Deploy

### Deploy to Your Own Server

#### Requirements
- Node.js 18+
- PM2 or similar process manager
- Nginx (recommended for reverse proxy)

#### Build & Start
```bash
npm install
npm run build
npm start
```

#### PM2 Configuration
```bash
pm2 start npm --name "leadflow" -- start
pm2 save
pm2 startup
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔐 Security Checklist

Before going live, ensure:

- [ ] All environment variables are set correctly
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is kept secret
- [ ] HTTPS is enabled (automatic with Vercel)
- [ ] Supabase Row Level Security (RLS) policies are configured
- [ ] Rate limiting is enabled
- [ ] CORS is properly configured
- [ ] Database backups are scheduled in Supabase

## 📊 Monitoring & Maintenance

### Vercel Analytics

Enable Vercel Analytics for insights:
1. Go to your project in Vercel
2. Navigate to Analytics tab
3. Enable Web Analytics

### Error Tracking

Consider adding error tracking:
- Sentry
- LogRocket
- Rollbar

### Database Monitoring

Monitor your Supabase database:
1. Check query performance in Supabase Dashboard
2. Set up alerts for high CPU/memory usage
3. Monitor connection pool usage

## 🎯 Performance Optimization

### Image Optimization

Next.js automatically optimizes images. For best performance:
- Use Next.js `<Image>` component
- Serve images from Supabase Storage or CDN

### Database Optimization

- Add indexes for frequently queried fields
- Use connection pooling (already configured)
- Monitor slow queries

### Caching

LeadFlow uses Next.js caching:
- Server Components are cached by default
- `revalidatePath` is used for updates
- Consider adding Redis for session storage (optional)

## 🔄 CI/CD Setup

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🆘 Troubleshooting

### Build Fails

**Error: Module not found**
```bash
# Clear cache and reinstall
rm -rf .next node_modules
npm install
npm run build
```

**Error: Database connection failed**
- Check DATABASE_URL format
- Verify Supabase database is running
- Check firewall rules

### Authentication Issues

**Magic link not working**
- Verify redirect URLs in Supabase
- Check NEXTAUTH_URL is correct
- Ensure email service is configured in Supabase

### Performance Issues

- Enable Vercel Analytics
- Check database query performance
- Monitor server logs
- Consider upgrading Vercel plan if needed

## 📞 Support

For issues:
1. Check error logs in Vercel
2. Review Supabase logs
3. Refer to Next.js documentation
4. Check GitHub issues

## 🎉 Success!

Your LeadFlow application is now live and ready to help manage real estate leads!

**Next Steps:**
1. Set up your first admin user (see ADMIN_SETUP.md)
2. Import existing leads via CSV
3. Invite team members
4. Configure email templates in Supabase
5. Set up custom domain (optional)

Happy lead managing! 🏠✨
