# 🚀 Deployment Guide (Netlify)

## Prerequisites

- ✅ Firebase project created and configured
- ✅ Firestore initialized (`npm run init-firestore` completed)
- ✅ Application tested locally
- ✅ GitHub repository (optional but recommended)

---

## Option 1: Deploy via Netlify CLI (Recommended)

### Step 1: Install Netlify CLI

```bash
npm install -g netlify-cli
```

### Step 2: Login to Netlify

```bash
netlify login
```

### Step 3: Initialize Netlify Site

```bash
netlify init
```

Follow the prompts:
- Create & configure a new site
- Choose your team
- Site name: `company-auction-system` (or your preferred name)
- Build command: `npm run build`
- Publish directory: `dist`

### Step 4: Set Environment Variables

```bash
netlify env:set VITE_FIREBASE_API_KEY "AIzaSyAQ8riijjFrDjhdoK6mRHxrV4P9jqHrKBM"
netlify env:set VITE_FIREBASE_AUTH_DOMAIN "company-auction-system.firebaseapp.com"
netlify env:set VITE_FIREBASE_PROJECT_ID "company-auction-system"
netlify env:set VITE_FIREBASE_STORAGE_BUCKET "company-auction-system.firebasestorage.app"
netlify env:set VITE_FIREBASE_MESSAGING_SENDER_ID "566117556990"
netlify env:set VITE_FIREBASE_APP_ID "1:566117556990:web:24f5ca38c5545469dd7baf"
netlify env:set VITE_MANAGER_PASSWORD "Dha@13548080"
```

### Step 5: Deploy

```bash
netlify deploy --prod
```

Your site will be live at: `https://your-site-name.netlify.app`

---

## Option 2: Deploy via Netlify Dashboard

### Step 1: Build Locally

```bash
npm run build
```

This creates a `dist/` folder with your production build.

### Step 2: Go to Netlify Dashboard

1. Visit [https://app.netlify.com/](https://app.netlify.com/)
2. Click "Add new site" → "Deploy manually"
3. Drag and drop the `dist/` folder

### Step 3: Configure Environment Variables

1. Go to Site settings → Environment variables
2. Click "Add a variable"
3. Add each variable:

| Key | Value |
|-----|-------|
| `VITE_FIREBASE_API_KEY` | `AIzaSyAQ8riijjFrDjhdoK6mRHxrV4P9jqHrKBM` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `company-auction-system.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `company-auction-system` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `company-auction-system.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `566117556990` |
| `VITE_FIREBASE_APP_ID` | `1:566117556990:web:24f5ca38c5545469dd7baf` |
| `VITE_MANAGER_PASSWORD` | `Dha@13548080` |

### Step 4: Redeploy

After adding environment variables:
1. Go to Deploys tab
2. Click "Trigger deploy" → "Deploy site"

---

## Option 3: Deploy via GitHub (Continuous Deployment)

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit - Firebase auction system"
git branch -M main
git remote add origin https://github.com/yourusername/auction-system.git
git push -u origin main
```

### Step 2: Connect to Netlify

1. Go to [https://app.netlify.com/](https://app.netlify.com/)
2. Click "Add new site" → "Import an existing project"
3. Choose "GitHub"
4. Select your repository
5. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy site"

### Step 3: Add Environment Variables

1. Go to Site settings → Environment variables
2. Add all 7 environment variables (see Option 2, Step 3)

### Step 4: Redeploy

1. Go to Deploys tab
2. Click "Trigger deploy" → "Deploy site"

---

## Post-Deployment Checklist

### ✅ Verify Deployment

1. Visit your Netlify URL
2. Test manager login with password
3. Test public view mode
4. Open in multiple tabs to verify real-time sync
5. Complete setup wizard
6. Test auction flow

### ✅ Test Real-Time Functionality

1. Open site in two different browsers
2. Login as manager in Browser 1
3. Open public view in Browser 2
4. Pick random player in Browser 1
5. Verify modal appears in Browser 2 immediately
6. Place bid in Browser 1
7. Verify bid updates in Browser 2 in real-time

### ✅ Test on Mobile

1. Open site on mobile device
2. Verify responsive design
3. Test bidding modal
4. Test team columns

---

## Custom Domain (Optional)

### Step 1: Add Custom Domain

1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Enter your domain (e.g., `auction.yourcompany.com`)
4. Follow DNS configuration instructions

### Step 2: Enable HTTPS

Netlify automatically provisions SSL certificate for your custom domain.

---

## Monitoring and Maintenance

### Netlify Analytics

1. Go to Site overview → Analytics
2. Monitor:
   - Page views
   - Unique visitors
   - Top pages
   - Bandwidth usage

### Firestore Usage

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Firestore Database → Usage tab
4. Monitor:
   - Document reads
   - Document writes
   - Storage usage

### Firestore Quotas (Free Tier)

- Document reads: 50,000/day
- Document writes: 20,000/day
- Document deletes: 20,000/day
- Storage: 1 GB

For a one-day event with 50 users, you should be well within limits.

---

## Troubleshooting

### Build Fails

**Error**: "Environment variables not found"
- **Solution**: Add all environment variables in Netlify dashboard
- Redeploy after adding variables

**Error**: "Module not found"
- **Solution**: Run `npm install` locally and commit `package-lock.json`
- Push to GitHub and redeploy

### Site Loads But Features Don't Work

**Issue**: Manager login fails
- **Solution**: Verify `VITE_MANAGER_PASSWORD` is set correctly
- Check browser console for errors

**Issue**: Real-time sync not working
- **Solution**: Verify all Firebase environment variables are set
- Check Firestore security rules allow read/write
- Check browser console for Firebase errors

### Firestore Connection Issues

**Error**: "Permission denied"
- **Solution**: Check Firestore security rules in Firebase Console
- Ensure rules allow public read/write:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

---

## Rollback Procedure

If deployment has issues:

### Option 1: Rollback in Netlify

1. Go to Deploys tab
2. Find previous working deployment
3. Click "..." → "Publish deploy"

### Option 2: Redeploy from Local

```bash
git revert HEAD
git push origin main
```

Netlify will automatically redeploy the previous version.

---

## Performance Optimization

### Enable Netlify Features

1. **Asset Optimization**:
   - Go to Site settings → Build & deploy → Post processing
   - Enable "Bundle CSS" and "Minify JS"

2. **Prerendering**:
   - Already configured in `netlify.toml`
   - SPA redirect handles all routes

3. **Caching**:
   - Netlify automatically caches static assets
   - Firebase SDK handles Firestore caching

---

## Security Considerations

### Current Setup (One-Day Event)

- ✅ Static password authentication
- ✅ Public Firestore read/write (controlled via UI)
- ✅ Environment variables secured in Netlify
- ✅ HTTPS enabled by default

### For Production Use (If Needed Later)

1. Implement Firebase Authentication
2. Restrict Firestore security rules
3. Add rate limiting
4. Implement audit logging

---

## Cost Estimate

### Netlify (Free Tier)

- Bandwidth: 100 GB/month
- Build minutes: 300/month
- Sites: Unlimited
- **Cost**: $0

### Firebase (Free Tier)

- Firestore reads: 50,000/day
- Firestore writes: 20,000/day
- Storage: 1 GB
- **Cost**: $0

**Total Cost for One-Day Event**: $0 ✅

---

## Support

If you encounter deployment issues:

1. Check Netlify deploy logs
2. Check browser console for errors
3. Verify environment variables
4. Check Firestore security rules
5. Test locally first with `npm run build && npm run preview`

---

## Success! 🎉

Your auction system is now live and ready for the event!

**Live URL**: `https://your-site-name.netlify.app`

Share this URL with:
- ✅ Managers (with password)
- ✅ Public viewers (no password needed)
- ✅ All participants

Enjoy your auction! 🏆
