# Streama Deployment Guide

Complete guide for deploying Streama to Google Play Store and Apple App Store with full payment processing and real-time features.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Google Play Store Deployment](#google-play-store-deployment)
3. [Apple App Store Deployment](#apple-app-store-deployment)
4. [Payment Configuration](#payment-configuration)
5. [Real-Time Features Setup](#real-time-features-setup)
6. [Testing & Quality Assurance](#testing--quality-assurance)
7. [Post-Launch Monitoring](#post-launch-monitoring)

---

## Prerequisites

Before deploying to either app store, ensure you have:

### Required Accounts
- **Google Play Developer Account** ($25 one-time fee)
- **Apple Developer Account** ($99/year)
- **Stripe Account** (for payment processing)
- **Firebase Account** (for push notifications and analytics)

### Development Environment
- Node.js 18+ and pnpm
- Xcode 14+ (for iOS development)
- Android Studio (for Android development)
- Git version control
- Capacitor CLI installed globally: `npm install -g @capacitor/cli`

### Code Requirements
- All source code committed to Git
- Environment variables configured in `.env.production`
- SSL certificates for HTTPS (required for app stores)
- App icons and splash screens prepared (see Assets section)

---

## Google Play Store Deployment

### Step 1: Prepare Your App

#### 1.1 Create Android Project with Capacitor

```bash
# Install Capacitor
npm install @capacitor/core @capacitor/cli

# Initialize Capacitor
npx cap init streama com.streama.app

# Add Android platform
npx cap add android
```

#### 1.2 Configure Android App ID

Edit `capacitor.config.json`:

```json
{
  "appId": "com.streama.app",
  "appName": "Streama",
  "webDir": "dist",
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 3000
    }
  }
}
```

#### 1.3 Build Web Assets

```bash
# Build production web assets
pnpm build

# Copy assets to Android
npx cap copy android
```

### Step 2: Configure Signing

#### 2.1 Generate Keystore File

```bash
# Generate signing key (valid for 10,000 days)
keytool -genkey -v -keystore streama-release.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias streama-key

# When prompted:
# - Keystore password: [Create secure password]
# - Key password: [Same as keystore password]
# - Name: [Your Name]
# - Organization: [Your Company]
# - City: [City]
# - State: [State]
# - Country Code: [US]
```

#### 2.2 Configure Gradle Signing

Edit `android/app/build.gradle`:

```gradle
android {
  signingConfigs {
    release {
      storeFile file('path/to/streama-release.keystore')
      storePassword System.getenv('KEYSTORE_PASSWORD')
      keyAlias System.getenv('KEY_ALIAS')
      keyPassword System.getenv('KEY_PASSWORD')
    }
  }

  buildTypes {
    release {
      signingConfig signingConfigs.release
    }
  }
}
```

### Step 3: Build Release APK/AAB

```bash
# Build Android App Bundle (recommended for Play Store)
cd android
./gradlew bundleRelease

# APK will be at: android/app/build/outputs/bundle/release/app-release.aab
```

### Step 4: Create Google Play Developer Account

1. Visit [Google Play Console](https://play.google.com/console)
2. Create new project: "Streama"
3. Accept terms and conditions
4. Pay $25 one-time registration fee

### Step 5: Create App on Google Play

1. **Dashboard** → **Create app**
2. **App name**: Streama
3. **Default language**: English
4. **App type**: Application
5. **Category**: Music & Audio
6. **Audience**: Teens (13+)

### Step 6: Complete Store Listing

#### 6.1 App Details
- **Short description** (50 chars): "Stream music, videos, and podcasts with friends"
- **Full description** (4000 chars): Detailed feature list
- **Developer contact**: Your email

#### 6.2 Graphics
- **App icon**: 512×512 PNG (required)
- **Feature graphic**: 1024×500 PNG (required)
- **Screenshots**: 5-8 images (320×1280 or 1080×1920 px)
- **Video preview**: YouTube link (optional)

#### 6.3 Content Rating
1. Complete questionnaire
2. Get rating (Usually: PEGI 3 or equivalent)

#### 6.4 Pricing & Distribution
- **Price**: Free
- **Countries**: Select target markets
- **Content guidelines**: Accept terms

### Step 7: Set Up Payment Processing

#### 7.1 Configure Stripe for Android

In `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
</manifest>
```

#### 7.2 Add Stripe Dependencies

Edit `android/app/build.gradle`:

```gradle
dependencies {
  implementation 'com.stripe:stripe-android:20.+'
}
```

### Step 8: Submit for Review

1. **Release** → **Production** → **Create new release**
2. Upload AAB file
3. Add release notes
4. Review content rating
5. **Review and publish**

**Review time**: 2-3 hours typically (can be up to 24 hours)

---

## Apple App Store Deployment

### Step 1: Prepare Your App

#### 1.1 Create iOS Project with Capacitor

```bash
# Add iOS platform
npx cap add ios

# Open iOS project
npx cap open ios
```

#### 1.2 Configure App ID

In Xcode:
1. Select project → **Signing & Capabilities**
2. **Team**: Select your Apple Developer team
3. **Bundle Identifier**: `com.streama.app`

#### 1.3 Build Web Assets

```bash
# Build production assets
pnpm build

# Copy to iOS
npx cap copy ios
```

### Step 2: Create Certificates & Provisioning

#### 2.1 Create App ID

1. [Apple Developer](https://developer.apple.com) → **Certificates, Identifiers & Profiles**
2. **Identifiers** → **+** → **App IDs**
3. **App ID**: `com.streama.app`
4. **Capabilities**: 
   - Push Notifications
   - In-App Purchase
   - Sign In with Apple

#### 2.2 Create Certificates

1. **Certificates** → **+** → **iOS App Development**
2. Upload CSR (Certificate Signing Request from Xcode)
3. Download certificate and add to Keychain

#### 2.3 Create Provisioning Profile

1. **Provisioning Profiles** → **+** → **App Store**
2. Select App ID: `com.streama.app`
3. Select certificate
4. **Profile Name**: Streama App Store
5. Download and add to Xcode

### Step 3: Configure Signing in Xcode

1. Select project → **Signing & Capabilities**
2. **Team**: Your Apple Developer team
3. **Signing Certificate**: Automatic (or select manually)
4. **Provisioning Profile**: Streama App Store

### Step 4: Build for App Store

```bash
# In Xcode:
# 1. Select Generic iOS Device (not simulator)
# 2. Product → Archive
# 3. Organizer window opens
# 4. Select latest archive → Distribute App
# 5. Method: App Store Connect
# 6. Complete signing options
# 7. Upload to App Store Connect
```

Or via command line:

```bash
# Build archive
xcodebuild -workspace ios/App/App.xcworkspace \
  -scheme App \
  -configuration Release \
  -archivePath build/App.xcarchive \
  archive

# Export IPA
xcodebuild -exportArchive \
  -archivePath build/App.xcarchive \
  -exportOptionsPlist ExportOptions.plist \
  -exportPath build
```

### Step 5: Create App on App Store Connect

1. [App Store Connect](https://appstoreconnect.apple.com)
2. **My Apps** → **+** → **New App**
3. **Platform**: iOS
4. **Name**: Streama
5. **Bundle ID**: `com.streama.app`
6. **SKU**: streama-001

### Step 6: Complete App Information

#### 6.1 General Information
- **Category**: Music
- **Subcategory**: Music Streaming
- **Content Rights**: Confirm you have rights

#### 6.2 Pricing & Availability
- **Price**: Free
- **Availability**: All territories
- **Release date**: Automatic

#### 6.3 App Preview & Screenshots
- **App Preview**: 30-second video (required)
- **Screenshots**: 2-5 per device size
- **Description**: 4000 characters max
- **Keywords**: music, streaming, social
- **Support URL**: Your website
- **Privacy Policy URL**: Your privacy policy

#### 6.4 Age Rating

1. **Age Rating Questionnaire**
2. Answer questions about content
3. Get rating (Usually: 4+)

### Step 7: Set Up Payment Processing

#### 7.1 Configure In-App Purchases

1. **App Store Connect** → **In-App Purchases**
2. Create products:
   - `premium_monthly` ($9.99)
   - `premium_yearly` ($99.99)
   - `points_100` ($0.99)
   - `points_500` ($4.99)
   - `points_1000` ($9.99)

#### 7.2 Configure Stripe for iOS

In `ios/App/Podfile`:

```ruby
pod 'Stripe'
```

Run:

```bash
cd ios/App
pod install
```

### Step 8: Submit for Review

1. **Version** → **Build** → Select build
2. **Submission Information**:
   - **Notes for Reviewer**: Explain features, test account if needed
   - **Demo Account**: Provide test credentials
3. **App Review Information**:
   - **Sign in required**: Yes (provide test account)
   - **Geolocation**: No
   - **Encryption**: Yes (explain SSL/TLS usage)
4. **Save** → **Submit for Review**

**Review time**: 24-48 hours typically

---

## Payment Configuration

### Stripe Setup for Mobile

#### 1. Install Stripe Plugin

```bash
npm install @capacitor-stripe/stripe
npx cap sync
```

#### 2. Configure Stripe Keys

Create `src/config/stripe.ts`:

```typescript
export const STRIPE_CONFIG = {
  publishableKey: process.env.VITE_STRIPE_PUBLISHABLE_KEY,
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
};
```

#### 3. Implement Payment Handler

```typescript
import { Stripe } from '@capacitor-stripe/stripe';

export async function processPayment(amount: number, currency: string) {
  try {
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency }),
    });

    const { clientSecret } = await response.json();

    const result = await Stripe.confirmPaymentSheetPayment();
    
    if (result.paymentResult.completed) {
      return { success: true, paymentId: result.paymentResult.id };
    } else {
      return { success: false, error: 'Payment cancelled' };
    }
  } catch (error) {
    console.error('Payment error:', error);
    return { success: false, error: error.message };
  }
}
```

#### 4. Handle Webhooks

Configure webhook endpoint in Stripe Dashboard:

- **Endpoint URL**: `https://your-domain.com/api/stripe/webhook`
- **Events**: 
  - `payment_intent.succeeded`
  - `payment_intent.payment_failed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`

---

## Real-Time Features Setup

### Push Notifications with Firebase

#### 1. Set Up Firebase Project

```bash
# Install Firebase
npm install firebase @capacitor/push-notifications

# Initialize Firebase
npx cap sync
```

#### 2. Configure Firebase in App

Create `src/config/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export async function requestNotificationPermission() {
  const token = await getToken(messaging, {
    vapidKey: process.env.VITE_FIREBASE_VAPID_KEY,
  });
  return token;
}
```

#### 3. Handle Push Notifications

```typescript
import { PushNotifications } from '@capacitor/push-notifications';

export async function initPushNotifications() {
  PushNotifications.addListener('registration', (token) => {
    console.log('Push registration token:', token.value);
    // Send token to backend
  });

  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    console.log('Push notification received:', notification);
  });

  await PushNotifications.requestPermissions();
  await PushNotifications.register();
}
```

### Real-Time Metrics

The Live Metrics dashboard (`/live-metrics`) provides:
- Real-time active user counts
- Session analytics
- Content consumption tracking
- Revenue metrics
- Customer engagement scores
- Feedback aggregation

Data refreshes automatically every 30 seconds (configurable).

---

## Testing & Quality Assurance

### Pre-Launch Testing

#### 1. Device Testing

Test on:
- **Android**: Pixel 4 (Android 12), Samsung Galaxy S21 (Android 13)
- **iOS**: iPhone 12 (iOS 15), iPhone 13 Pro (iOS 16)

#### 2. Payment Testing

Use Stripe test cards:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires auth**: `4000 2500 0000 3155`

#### 3. Feature Testing Checklist

- [ ] Music streaming works on both platforms
- [ ] Video playback functions correctly
- [ ] Payment processing completes successfully
- [ ] Notifications deliver on time
- [ ] Real-time metrics update correctly
- [ ] Web search returns results
- [ ] User authentication works
- [ ] Offline mode functions (if implemented)
- [ ] App handles network loss gracefully
- [ ] Battery usage is reasonable

#### 4. Performance Testing

```bash
# Profile app performance
# Android: Use Android Profiler in Android Studio
# iOS: Use Instruments in Xcode

# Check metrics:
# - Memory usage < 100MB
# - CPU usage < 30% at idle
# - Battery drain < 5% per hour
```

#### 5. Security Testing

- [ ] API calls use HTTPS
- [ ] Sensitive data encrypted
- [ ] Payment data handled securely
- [ ] No hardcoded credentials
- [ ] Permissions requested appropriately
- [ ] Data privacy compliant (GDPR, CCPA)

### App Store Review Guidelines

#### Google Play
- No ads without disclosure
- Accurate app description
- No misleading claims
- Privacy policy required
- Content rating accurate

#### Apple App Store
- Sign in with Apple required (if using other auth)
- Privacy policy required
- Accurate app description
- No misleading metadata
- Proper use of APIs

---

## Post-Launch Monitoring

### Analytics Setup

#### 1. Firebase Analytics

```typescript
import { getAnalytics, logEvent } from 'firebase/analytics';

const analytics = getAnalytics(app);

// Track events
logEvent(analytics, 'song_played', {
  song_id: '12345',
  artist: 'Artist Name',
});

logEvent(analytics, 'payment_completed', {
  amount: 9.99,
  currency: 'USD',
  product_type: 'subscription',
});
```

#### 2. Crash Reporting

```typescript
import { getPerformance } from 'firebase/performance';

const perf = getPerformance(app);

// Automatic crash reporting enabled
```

### Monitoring Dashboards

Access real-time metrics:
- **Google Play Console**: Performance, crashes, ratings
- **App Store Connect**: Sales, crashes, ratings
- **Firebase Console**: Analytics, performance, crashes
- **Stripe Dashboard**: Payment volume, disputes
- **Your App**: `/live-metrics` page

### Handling Updates

#### 1. Version Management

Update `package.json`:

```json
{
  "version": "1.0.1"
}
```

Update `capacitor.config.json`:

```json
{
  "appVersion": "1.0.1"
}
```

#### 2. Release Process

```bash
# Build new version
pnpm build

# Update native projects
npx cap copy

# Create new archive/bundle
# Follow build steps above

# Submit to app stores
```

#### 3. Staged Rollout

- **Google Play**: Start with 5% → 25% → 100%
- **App Store**: Automatic phased release (7 days)

---

## Troubleshooting

### Common Issues

#### Build Failures

```bash
# Clean build
npx cap clean
pnpm build
npx cap sync

# For Android
cd android && ./gradlew clean && cd ..

# For iOS
cd ios/App && rm -rf Pods Podfile.lock && pod install && cd ../..
```

#### Payment Processing Issues

- Verify Stripe keys in `.env.production`
- Check webhook configuration
- Test with Stripe test cards
- Review Stripe dashboard for errors

#### Push Notification Issues

- Verify Firebase configuration
- Check notification permissions
- Test with Firebase Console
- Review device logs

#### App Store Rejection

Common reasons:
- Missing privacy policy
- Misleading description
- Inappropriate content
- Broken features
- Crash on launch

**Solution**: Review rejection reason, fix issues, resubmit.

---

## Support & Resources

- **Capacitor Docs**: https://capacitorjs.com
- **Stripe Docs**: https://stripe.com/docs
- **Firebase Docs**: https://firebase.google.com/docs
- **Google Play Docs**: https://developer.android.com
- **Apple Developer**: https://developer.apple.com

---

## Checklist Before Launch

- [ ] All tests passing (99+ tests)
- [ ] No console errors or warnings
- [ ] Privacy policy written and hosted
- [ ] Terms of service written
- [ ] App icons and screenshots prepared
- [ ] Feature graphic created
- [ ] Stripe account configured
- [ ] Firebase project set up
- [ ] Signing certificates created
- [ ] App tested on real devices
- [ ] Payment processing tested
- [ ] Notifications tested
- [ ] Web search API configured
- [ ] Analytics enabled
- [ ] Crash reporting enabled
- [ ] Rate limiting configured
- [ ] Error handling complete
- [ ] Offline mode tested (if applicable)

---

**Last Updated**: November 2024
**Version**: 1.0


---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
