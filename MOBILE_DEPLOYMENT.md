# Mobile Deployment Guide for Streama

This guide covers deploying Streama as a mobile app using Capacitor for iOS and Android.

## Prerequisites

- Node.js 18+ and pnpm installed
- Xcode 14+ (for iOS development)
- Android Studio (for Android development)
- Apple Developer Account (for iOS App Store)
- Google Play Developer Account (for Android Play Store)

## Setup Capacitor

### 1. Install Capacitor

```bash
pnpm add @capacitor/core @capacitor/cli
pnpm add @capacitor/ios @capacitor/android
pnpm add @capacitor/push-notifications @capacitor/local-notifications
pnpm add @capacitor/splash-screen @capacitor/status-bar
pnpm add @capacitor/app @capacitor/haptics
```

### 2. Initialize Capacitor (Already Done)

The `capacitor.config.ts` file is already configured with:
- App ID: `com.streama.app`
- App Name: Streama
- Web directory: `client/dist`

### 3. Build Web Assets

```bash
pnpm build
```

This creates the production build in `client/dist`.

### 4. Add Platforms

```bash
npx cap add ios
npx cap add android
```

This creates `ios/` and `android/` directories with native projects.

## iOS Deployment

### 1. Open iOS Project

```bash
npx cap open ios
```

This opens the project in Xcode.

### 2. Configure iOS Project

In Xcode:
1. Select the project in the navigator
2. Go to "Signing & Capabilities"
3. Select your development team
4. Update Bundle Identifier to match your App ID
5. Add capabilities:
   - Push Notifications
   - Background Modes (Background fetch, Remote notifications)
   - Associated Domains (for deep linking)

### 3. Update Info.plist

Add the following permissions:
```xml
<key>NSCameraUsageDescription</key>
<string>We need camera access for profile photos</string>
<key>NSMicrophoneUsageDescription</key>
<string>We need microphone access for voice messages</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>We need photo library access to share images</string>
```

### 4. Configure Push Notifications

1. Create an App ID in Apple Developer Portal
2. Enable Push Notifications capability
3. Create APNs certificates (Development & Production)
4. Download and install certificates in Keychain

### 5. Build and Test

1. Select a simulator or connected device
2. Click Run (⌘R)
3. Test all features thoroughly

### 6. Archive and Upload

1. Product → Archive
2. Distribute App → App Store Connect
3. Upload to TestFlight
4. Submit for App Review

## Android Deployment

### 1. Open Android Project

```bash
npx cap open android
```

This opens the project in Android Studio.

### 2. Configure Android Project

In Android Studio:
1. Open `android/app/build.gradle`
2. Update `applicationId` to match your package name
3. Update `versionCode` and `versionName`
4. Configure signing:

```gradle
android {
    signingConfigs {
        release {
            storeFile file('path/to/keystore.jks')
            storePassword 'your-store-password'
            keyAlias 'your-key-alias'
            keyPassword 'your-key-password'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 3. Update AndroidManifest.xml

Add permissions:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```

### 4. Configure Firebase (for Push Notifications)

1. Create Firebase project
2. Add Android app to Firebase
3. Download `google-services.json`
4. Place in `android/app/` directory
5. Add Firebase SDK to `build.gradle`

### 5. Build APK/AAB

```bash
# Debug APK
cd android
./gradlew assembleDebug

# Release AAB (for Play Store)
./gradlew bundleRelease
```

### 6. Upload to Play Store

1. Go to Google Play Console
2. Create new app
3. Upload AAB file
4. Complete store listing
5. Submit for review

## PWA Features

### Service Worker

The service worker (`client/public/sw.js`) provides:
- Offline support with caching strategies
- Background sync
- Push notifications
- Install prompts

### Manifest

The PWA manifest (`client/public/manifest.json`) defines:
- App name and icons
- Display mode (standalone)
- Theme colors
- App shortcuts
- Share target

### Register Service Worker

Add to `client/index.html`:
```html
<script>
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('SW registered:', reg))
        .catch(err => console.error('SW registration failed:', err));
    });
  }
</script>
```

## Sync and Update

After making changes to web code:

```bash
# Rebuild web assets
pnpm build

# Copy to native projects
npx cap sync

# Or sync specific platform
npx cap sync ios
npx cap sync android
```

## Testing

### iOS Simulator
```bash
npx cap run ios
```

### Android Emulator
```bash
npx cap run android
```

### Physical Devices

iOS:
1. Connect device via USB
2. Trust computer on device
3. Select device in Xcode
4. Run

Android:
1. Enable Developer Options on device
2. Enable USB Debugging
3. Connect via USB
4. Select device in Android Studio
5. Run

## App Store Optimization

### iOS App Store

1. **App Name**: Streama
2. **Subtitle**: Stream Music with Friends
3. **Keywords**: music, streaming, social, playlist, podcast
4. **Description**: Write compelling description highlighting features
5. **Screenshots**: Provide 6.5" and 5.5" screenshots
6. **Preview Video**: Optional but recommended
7. **Age Rating**: 12+ (social features)
8. **Privacy Policy**: Required URL

### Google Play Store

1. **App Name**: Streama
2. **Short Description**: Stream music, videos, and podcasts
3. **Full Description**: Detailed feature list
4. **Screenshots**: Phone and tablet screenshots
5. **Feature Graphic**: 1024x500 banner
6. **App Icon**: 512x512 PNG
7. **Content Rating**: Teen (social features)
8. **Privacy Policy**: Required URL

## Stripe Configuration for Mobile

### iOS

1. Add Stripe SDK:
```bash
cd ios
pod 'Stripe'
pod install
```

2. Configure URL scheme in Info.plist:
```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>your-app-scheme</string>
    </array>
  </dict>
</array>
```

### Android

1. Add Stripe SDK to `build.gradle`:
```gradle
dependencies {
    implementation 'com.stripe:stripe-android:20.+'
}
```

2. Configure deep linking in AndroidManifest.xml

## Troubleshooting

### iOS Build Errors

- **Code signing**: Ensure development team is selected
- **Provisioning profile**: Create/download from Apple Developer
- **Capabilities**: Enable required capabilities in Xcode

### Android Build Errors

- **Gradle sync**: File → Sync Project with Gradle Files
- **SDK version**: Ensure correct SDK is installed
- **Keystore**: Generate new keystore if missing

### Runtime Issues

- **API calls failing**: Check CORS configuration
- **Push notifications not working**: Verify certificates/Firebase config
- **Offline mode**: Test service worker registration

## Continuous Deployment

### Fastlane (Recommended)

Install Fastlane:
```bash
gem install fastlane
```

Initialize:
```bash
cd ios && fastlane init
cd android && fastlane init
```

Create lanes for automated builds and uploads.

### GitHub Actions

Create `.github/workflows/mobile-deploy.yml` for CI/CD.

## Monitoring

- **Crashlytics**: Firebase Crashlytics for crash reporting
- **Analytics**: Firebase Analytics or custom solution
- **Performance**: Monitor app performance metrics
- **User Feedback**: In-app feedback system

## Updates

### Over-the-Air Updates

Consider using Capacitor Live Updates or CodePush for instant updates without app store review.

### App Store Updates

1. Increment version number
2. Build and archive
3. Upload to TestFlight/Play Console
4. Submit for review

## Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Android Material Design](https://material.io/design)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Policy](https://play.google.com/about/developer-content-policy/)

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
