# Environment Configuration Guide

Complete guide for setting up environment variables for MusicStream deployment to Google Play and App Store.

## Development Environment (.env.development)

```bash
# App Configuration
VITE_APP_TITLE=MusicStream
VITE_APP_ID=musicstream-dev
VITE_APP_LOGO=/logo.svg

# API Configuration
VITE_FRONTEND_FORGE_API_URL=http://localhost:3000
VITE_FRONTEND_FORGE_API_KEY= <REDACTED_FOR_USB_HANDOFF>

# OAuth Configuration
VITE_OAUTH_PORTAL_URL=http://localhost:3000/auth

# Analytics
VITE_ANALYTICS_ENDPOINT=http://localhost:3000/analytics
VITE_ANALYTICS_WEBSITE_ID=dev-website-id

# Stripe (Test Mode)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_test_key_here

# Firebase
VITE_FIREBASE_API_KEY= <REDACTED_FOR_USB_HANDOFF>
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_VAPID_KEY=your-vapid-key
```

## Production Environment (.env.production)

```bash
# App Configuration
VITE_APP_TITLE=MusicStream
VITE_APP_ID=musicstream-prod
VITE_APP_LOGO=/logo.svg

# API Configuration
VITE_FRONTEND_FORGE_API_URL=https://api.musicstream.com
VITE_FRONTEND_FORGE_API_KEY= <REDACTED_FOR_USB_HANDOFF>

# OAuth Configuration
VITE_OAUTH_PORTAL_URL=https://auth.musicstream.com

# Analytics
VITE_ANALYTICS_ENDPOINT=https://analytics.musicstream.com
VITE_ANALYTICS_WEBSITE_ID=prod-website-id

# Stripe (Live Mode)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_live_key_here

# Firebase
VITE_FIREBASE_API_KEY= <REDACTED_FOR_USB_HANDOFF>
VITE_FIREBASE_AUTH_DOMAIN=musicstream.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=musicstream-prod
VITE_FIREBASE_STORAGE_BUCKET=musicstream-prod.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_VAPID_KEY=your-vapid-key
```

## Server Environment Variables

### Database Configuration

```bash
# PostgreSQL Database
DATABASE_URL=postgresql://user:password@localhost:5432/musicstream

# Database Pool
DATABASE_POOL_SIZE=20
DATABASE_IDLE_TIMEOUT=30000
```

### Authentication

```bash
# JWT Configuration
JWT_SECRET= <REDACTED_FOR_USB_HANDOFF>

# OAuth Configuration
OAUTH_SERVER_URL=https://oauth.musicstream.com
OWNER_NAME=Your Company Name
OWNER_OPEN_ID=your-open-id
```

### Payment Processing

```bash
# Stripe Keys
STRIPE_SECRET_KEY= <REDACTED_FOR_USB_HANDOFF>
STRIPE_WEBHOOK_SECRET= <REDACTED_FOR_USB_HANDOFF>

# Payment Configuration
PAYMENT_CURRENCY=USD
PAYMENT_WEBHOOK_PATH=/api/stripe/webhook
```

### Firebase Configuration

```bash
# Firebase Admin SDK
FIREBASE_PROJECT_ID=musicstream-prod
FIREBASE_PRIVATE_KEY= <REDACTED_FOR_USB_HANDOFF>
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@musicstream-prod.iam.gserviceaccount.com
```

### API Keys

```bash
# Built-in Forge API
BUILT_IN_FORGE_API_KEY= <REDACTED_FOR_USB_HANDOFF>
BUILT_IN_FORGE_API_URL=https://api.musicstream.com

# Analytics
ANALYTICS_API_KEY= <REDACTED_FOR_USB_HANDOFF>
ANALYTICS_ENDPOINT=https://analytics.musicstream.com
```

### Notifications

```bash
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD= <REDACTED_FOR_USB_HANDOFF>
SMTP_FROM=noreply@musicstream.com

# Push Notifications
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_VAPID_KEY=your-vapid-key
```

## Mobile-Specific Configuration

### Android Configuration

Create `android/app/build.gradle.properties`:

```properties
# Signing Configuration
KEYSTORE_PASSWORD= <REDACTED_FOR_USB_HANDOFF>
KEY_ALIAS=musicstream-key
KEY_PASSWORD= <REDACTED_FOR_USB_HANDOFF>

# Build Configuration
ANDROID_MIN_SDK=21
ANDROID_TARGET_SDK=33
ANDROID_COMPILE_SDK=33

# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_live_your_live_key_here
```

### iOS Configuration

Create `ios/App/Config.xcconfig`:

```xcconfig
// App Configuration
APP_NAME = MusicStream
BUNDLE_ID = com.musicstream.app
TEAM_ID = your-team-id

// Stripe Configuration
STRIPE_PUBLISHABLE_KEY = pk_live_your_live_key_here

// Firebase Configuration
FIREBASE_PROJECT_ID = musicstream-prod
```

## Setting Up Environment Variables

### Step 1: Create .env Files

```bash
# Development
cp .env.example .env.development

# Production
cp .env.example .env.production
```

### Step 2: Fill in Values

Edit each file with your actual credentials:

```bash
# Edit development file
nano .env.development

# Edit production file
nano .env.production
```

### Step 3: Verify Configuration

```bash
# Check that all required variables are set
pnpm run check-env

# Build to verify configuration
pnpm build
```

### Step 4: Secure Storage

**Important**: Never commit `.env` files to Git!

```bash
# Add to .gitignore
echo ".env*" >> .gitignore
echo ".env.local" >> .gitignore
```

Store production secrets securely:
- Use environment variable management service
- Store in CI/CD secrets
- Use encrypted vaults
- Never share credentials

## Getting Required Credentials

### Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API Keys**
3. Copy **Publishable Key** and **Secret Key**
4. For webhooks: **Developers** → **Webhooks** → Create endpoint

### Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. **Project Settings** → **Service Accounts**
4. Generate new private key
5. Copy credentials to `.env`

### Google Play Configuration

1. Go to [Google Play Console](https://play.google.com/console)
2. **Settings** → **API access**
3. Create OAuth 2.0 credentials
4. Download JSON key file

### Apple Configuration

1. Go to [Apple Developer](https://developer.apple.com)
2. **Certificates, Identifiers & Profiles**
3. Create App ID
4. Create signing certificate
5. Create provisioning profile

## Environment Variable Validation

### Required Variables Checklist

**Frontend (Client)**
- [ ] `VITE_APP_TITLE`
- [ ] `VITE_APP_ID`
- [ ] `VITE_STRIPE_PUBLISHABLE_KEY`
- [ ] `VITE_FIREBASE_API_KEY`
- [ ] `VITE_FIREBASE_PROJECT_ID`

**Backend (Server)**
- [ ] `DATABASE_URL`
- [ ] `JWT_SECRET`
- [ ] `STRIPE_SECRET_KEY`
- [ ] `STRIPE_WEBHOOK_SECRET`
- [ ] `FIREBASE_PROJECT_ID`

**Mobile (Capacitor)**
- [ ] `VITE_STRIPE_PUBLISHABLE_KEY`
- [ ] `VITE_FIREBASE_API_KEY`
- [ ] Android keystore password
- [ ] iOS team ID

## Testing Environment Variables

### Verify Configuration

```bash
# Check if all required variables are set
npm run check-env

# Test API connectivity
npm run test:api

# Test payment processing
npm run test:payments

# Test Firebase
npm run test:firebase
```

### Common Issues

**Missing Stripe Key**
```
Error: VITE_STRIPE_PUBLISHABLE_KEY is not defined
Solution: Add to .env.production
```

**Invalid Firebase Config**
```
Error: Firebase initialization failed
Solution: Verify all Firebase keys in .env
```

**Database Connection Failed**
```
Error: Cannot connect to database
Solution: Check DATABASE_URL format and credentials
```

## Deployment Environment Variables

### GitHub Actions

Store secrets in **Settings** → **Secrets and variables** → **Actions**:

```yaml
STRIPE_SECRET_KEY: <REDACTED_FOR_USB_HANDOFF>
STRIPE_WEBHOOK_SECRET: <REDACTED_FOR_USB_HANDOFF>
DATABASE_URL: postgresql://...
JWT_SECRET: <REDACTED_FOR_USB_HANDOFF>
```

### Google Cloud Run

```bash
gcloud run deploy musicstream \
  --set-env-vars STRIPE_SECRET_KEY= <REDACTED_FOR_USB_HANDOFF>
  --set-env-vars DATABASE_URL=postgresql://...
```

### Vercel

Set environment variables in **Settings** → **Environment Variables**

### Docker

Create `.env.docker`:

```bash
# Copy production variables
cp .env.production .env.docker

# Build with environment
docker build --build-arg ENV_FILE=.env.docker -t musicstream .
```

## Security Best Practices

1. **Never commit secrets**: Use `.gitignore`
2. **Rotate keys regularly**: Update every 90 days
3. **Use strong passwords**: Min 32 characters
4. **Encrypt sensitive data**: Use encryption at rest
5. **Audit access logs**: Monitor who accesses secrets
6. **Use separate credentials**: Dev vs. production
7. **Implement rate limiting**: Protect API endpoints
8. **Enable 2FA**: On all service accounts
9. **Monitor usage**: Set up alerts for unusual activity
10. **Document changes**: Keep audit trail

## Troubleshooting

### Variables Not Loading

```bash
# Verify file exists
ls -la .env.production

# Check syntax
cat .env.production | grep -E "^[A-Z_]+=.+"

# Reload environment
source .env.production
```

### Build Fails with Missing Variables

```bash
# Check which variables are missing
pnpm build 2>&1 | grep "is not defined"

# Add missing variables to .env
```

### Payment Processing Not Working

```bash
# Verify Stripe keys
echo $STRIPE_SECRET_KEY
echo $VITE_STRIPE_PUBLISHABLE_KEY

# Test Stripe connectivity
npm run test:stripe
```

## Reference

| Variable | Type | Required | Description |
|----------|------|----------|-------------|
| `VITE_APP_TITLE` | String | Yes | App display name |
| `VITE_STRIPE_PUBLISHABLE_KEY` | String | Yes | Stripe public key |
| `STRIPE_SECRET_KEY` | String | Yes | Stripe secret key |
| `DATABASE_URL` | String | Yes | PostgreSQL connection |
| `JWT_SECRET` | String | Yes | JWT signing key |
| `FIREBASE_PROJECT_ID` | String | Yes | Firebase project ID |

---

**Last Updated**: November 2024


---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
