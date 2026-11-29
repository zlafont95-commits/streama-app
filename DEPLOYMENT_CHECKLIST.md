# MusicStream Deployment Checklist

Quick reference for deploying to Google Play and Apple App Store.

## Pre-Deployment (1-2 weeks before)

### Accounts & Setup
- [ ] Create Google Play Developer Account ($25)
- [ ] Create Apple Developer Account ($99/year)
- [ ] Set up Stripe account for payments
- [ ] Create Firebase project for analytics
- [ ] Set up GitHub for version control

### App Configuration
- [ ] Update app version in `package.json`
- [ ] Update version in `capacitor.config.json`
- [ ] Configure environment variables in `.env.production`
- [ ] Set Stripe publishable key
- [ ] Set Firebase API keys
- [ ] Update app name and description

### Assets Preparation
- [ ] Create app icon (512×512 PNG)
- [ ] Create feature graphic (1024×500 PNG)
- [ ] Create 5-8 screenshots (1080×1920 or 320×1280 px)
- [ ] Record app preview video (30 seconds)
- [ ] Write app description (4000 chars)
- [ ] Write privacy policy
- [ ] Write terms of service

### Code Quality
- [ ] Run all tests: `pnpm test`
- [ ] Check for TypeScript errors: `pnpm build`
- [ ] Test payment flow with Stripe test cards
- [ ] Test notifications on real devices
- [ ] Test web search functionality
- [ ] Test offline functionality
- [ ] Review console for errors/warnings

## Google Play Deployment (3-5 days)

### Setup
- [ ] Create app in Google Play Console
- [ ] Generate keystore file
- [ ] Configure Gradle signing
- [ ] Update `capacitor.config.json` with app ID

### Build
```bash
pnpm build
npx cap copy android
cd android && ./gradlew bundleRelease
```
- [ ] Build successful (AAB file created)
- [ ] File size < 100MB
- [ ] No build warnings

### Store Listing
- [ ] Add app icon
- [ ] Add feature graphic
- [ ] Add 5-8 screenshots
- [ ] Write short description (50 chars)
- [ ] Write full description (4000 chars)
- [ ] Select category: Music & Audio
- [ ] Set content rating
- [ ] Set pricing: Free
- [ ] Select target countries

### Submission
- [ ] Upload AAB file
- [ ] Add release notes
- [ ] Review all content
- [ ] Accept terms
- [ ] Submit for review
- [ ] Monitor review status (2-3 hours typical)

### Post-Launch
- [ ] Verify app appears in Play Store
- [ ] Test installation from Play Store
- [ ] Monitor crash reports
- [ ] Check user ratings
- [ ] Respond to reviews

## Apple App Store Deployment (5-7 days)

### Setup
- [ ] Create App ID in Apple Developer
- [ ] Create certificates
- [ ] Create provisioning profile
- [ ] Configure Xcode signing
- [ ] Update bundle ID: `com.musicstream.app`

### Build
```bash
pnpm build
npx cap copy ios
# In Xcode: Product → Archive
```
- [ ] Archive created successfully
- [ ] No build warnings
- [ ] Signing configured

### Store Listing
- [ ] Create app in App Store Connect
- [ ] Add app preview video
- [ ] Add 2-5 screenshots per device
- [ ] Write description (4000 chars)
- [ ] Write keywords
- [ ] Set category: Music
- [ ] Set age rating
- [ ] Add support URL
- [ ] Add privacy policy URL

### In-App Purchases
- [ ] Create `premium_monthly` ($9.99)
- [ ] Create `premium_yearly` ($99.99)
- [ ] Create `points_100` ($0.99)
- [ ] Create `points_500` ($4.99)
- [ ] Create `points_1000` ($9.99)

### Submission
- [ ] Upload build from Xcode
- [ ] Add release notes
- [ ] Provide test account credentials
- [ ] Complete submission questionnaire
- [ ] Accept terms
- [ ] Submit for review
- [ ] Monitor review status (24-48 hours typical)

### Post-Launch
- [ ] Verify app appears in App Store
- [ ] Test installation from App Store
- [ ] Monitor crash reports
- [ ] Check user ratings
- [ ] Respond to reviews

## Payment Configuration

### Stripe Setup
- [ ] Configure Stripe API keys
- [ ] Set up webhook endpoint
- [ ] Test payment processing
- [ ] Test with test cards:
  - `4242 4242 4242 4242` (success)
  - `4000 0000 0000 0002` (decline)
- [ ] Verify payment notifications
- [ ] Check transaction logs

### App Store Payment
- [ ] Configure in-app purchases (iOS)
- [ ] Set up billing agreements (Android)
- [ ] Test purchase flow
- [ ] Verify receipts

## Testing Checklist

### Functionality
- [ ] App launches without crashes
- [ ] Music streaming works
- [ ] Video playback works
- [ ] Podcast playback works
- [ ] Search functionality works
- [ ] User authentication works
- [ ] Payment processing works
- [ ] Notifications deliver
- [ ] Real-time metrics update
- [ ] Web search returns results

### Performance
- [ ] App memory usage < 100MB
- [ ] CPU usage < 30% at idle
- [ ] Battery drain < 5% per hour
- [ ] Load times < 3 seconds
- [ ] No frame drops during playback

### Security
- [ ] All API calls use HTTPS
- [ ] No hardcoded credentials
- [ ] Payment data encrypted
- [ ] User data protected
- [ ] Permissions requested appropriately
- [ ] Privacy policy accessible

### Devices
- [ ] Android: Pixel 4 (Android 12)
- [ ] Android: Samsung Galaxy S21 (Android 13)
- [ ] iOS: iPhone 12 (iOS 15)
- [ ] iOS: iPhone 13 Pro (iOS 16)

## Post-Launch Monitoring

### First Week
- [ ] Monitor crash reports daily
- [ ] Check user feedback
- [ ] Verify payment processing
- [ ] Monitor server performance
- [ ] Check analytics data

### Ongoing
- [ ] Weekly review of crash reports
- [ ] Monthly performance review
- [ ] Quarterly feature updates
- [ ] Regular security audits
- [ ] Customer support response

## Rollback Plan

If critical issues occur:

### For Google Play
1. Go to Google Play Console
2. Release → Production → Create new release
3. Upload previous working AAB
4. Add note: "Hotfix for [issue]"
5. Submit for expedited review

### For App Store
1. Go to App Store Connect
2. Version → Build → Select previous build
3. Submit for review with explanation
4. Expedited review available for critical issues

## Important Dates

- **Google Play**: Review typically 2-3 hours
- **App Store**: Review typically 24-48 hours
- **Plan for**: 1-2 weeks total from start to launch
- **Buffer**: Add extra week for rejections/fixes

## Contact Information

- **Google Play Support**: https://support.google.com/googleplay/android-developer
- **Apple Support**: https://developer.apple.com/support
- **Stripe Support**: https://support.stripe.com
- **Firebase Support**: https://firebase.google.com/support

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Nov 2024 | Initial deployment guide |

---

**Last Updated**: November 2024


---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
