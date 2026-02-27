# 🚀 Quick Reference Card

## Essential Commands

```bash
# Initialize Firestore (run once)
npm run init-firestore

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Manager Credentials

**Password**: `Dha@13548080`

⚠️ Keep this secure! Only share with authorized managers.

---

## Firebase Project

**Project ID**: `company-auction-system`
**Console**: https://console.firebase.google.com/project/company-auction-system

---

## Firestore Collections

| Collection | Purpose | Key Documents |
|------------|---------|---------------|
| `teams` | Team data | Auto-generated IDs |
| `players` | Player data | Auto-generated IDs |
| `auction` | Current state | `current` (fixed ID) |
| `config` | Setup status | `setup` (fixed ID) |

---

## Environment Variables

```env
VITE_FIREBASE_API_KEY=AIzaSyAQ8riijjFrDjhdoK6mRHxrV4P9jqHrKBM
VITE_FIREBASE_AUTH_DOMAIN=company-auction-system.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=company-auction-system
VITE_FIREBASE_STORAGE_BUCKET=company-auction-system.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=566117556990
VITE_FIREBASE_APP_ID=1:566117556990:web:24f5ca38c5545469dd7baf
VITE_MANAGER_PASSWORD=Dha@13548080
```

---

## Auction Rules

| Rule | Value |
|------|-------|
| Teams | 4 |
| Total Players | 40 |
| Budget per Team | ₹100,000 |
| Base Price | ₹5,000 |
| Min Players | 8 |
| Max Players | 10 |
| Min Female | 2 |
| Captains | Free (₹0) |
| Pre-selected | Free (₹0) |

---

## Quick Troubleshooting

### Firestore Not Working
```bash
# Check if initialized
npm run init-firestore

# Verify .env file exists
cat .env

# Check Firebase Console
# https://console.firebase.google.com/
```

### Build Fails
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Try build again
npm run build
```

### Real-Time Not Syncing
1. Check browser console for errors
2. Verify internet connection
3. Check Firestore security rules
4. Refresh page

---

## Deployment Checklist

- [ ] Run `npm run init-firestore`
- [ ] Test locally with `npm run dev`
- [ ] Build with `npm run build`
- [ ] Add environment variables to Netlify
- [ ] Deploy to Netlify
- [ ] Test live site
- [ ] Test real-time sync on live site
- [ ] Share URL with team

---

## Support Links

- **Firebase Console**: https://console.firebase.google.com/
- **Netlify Dashboard**: https://app.netlify.com/
- **Documentation**: See README.md, FIREBASE_SETUP.md, DEPLOYMENT.md

---

## Emergency Contacts

**Firebase Project Owner**: [Your Email]
**Netlify Account Owner**: [Your Email]
**Technical Support**: [Your Email]

---

## Quick Tips

💡 **Tip 1**: Open in multiple tabs to test real-time sync
💡 **Tip 2**: Use "Reset All Data" button to start fresh
💡 **Tip 3**: Export CSV before resetting data
💡 **Tip 4**: Manager session lasts 24 hours
💡 **Tip 5**: Public view requires no password

---

## Status Indicators

🟢 **Green Budget**: Team has sufficient funds
🔴 **Red Budget**: Team budget is low
🟡 **Yellow Female Count**: Team needs more female players
⚡ **Loading**: Operation in progress
✅ **Success**: Operation completed

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Esc` | Close modal (manager only) |
| `Enter` | Submit form |

---

**Last Updated**: February 26, 2026
**Version**: 1.0.0 (Firebase Realtime)
