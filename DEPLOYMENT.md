# Streama Deployment Guide

Complete guide for deploying Streama to production environments including Docker, Kubernetes, and mobile app stores.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Docker Deployment](#docker-deployment)
3. [Kubernetes Deployment](#kubernetes-deployment)
4. [Mobile App Deployment](#mobile-app-deployment)
5. [Environment Configuration](#environment-configuration)
6. [Database Setup](#database-setup)
7. [Monitoring & Logging](#monitoring--logging)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Docker** 20.10+ and Docker Compose 2.0+
- **Node.js** 22+ and pnpm 8+
- **MySQL** 8.0+
- **Redis** 7+
- **Kubernetes** 1.25+ (for K8s deployment)
- **kubectl** configured with cluster access

### Required Accounts
- Stripe account (for payments)
- PayPal Business account (for payments)
- Firebase project (for push notifications)
- AWS S3 bucket (for file storage)
- Domain name with DNS access

---

## Docker Deployment

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/streama.git
   cd streama
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start services**
   ```bash
   docker-compose up -d
   ```

4. **Run database migrations**
   ```bash
   docker-compose exec app pnpm db:push
   ```

5. **Access the application**
   - App: http://localhost:3000
   - MySQL: localhost:3306
   - Redis: localhost:6379

### Production Deployment

1. **Build production image**
   ```bash
   docker build -t streama:latest .
   ```

2. **Tag and push to registry**
   ```bash
   docker tag streama:latest your-registry.com/streama:latest
   docker push your-registry.com/streama:latest
   ```

3. **Deploy with production profile**
   ```bash
   docker-compose --profile production up -d
   ```

4. **Configure SSL certificates**
   ```bash
   # Place SSL certificates in nginx/ssl/
   cp your-cert.crt nginx/ssl/
   cp your-key.key nginx/ssl/
   ```

---

## Kubernetes Deployment

### 1. Create Namespace

```bash
kubectl create namespace streama
kubectl config set-context --current --namespace=streama
```

### 2. Create Secrets

```bash
kubectl create secret generic streama-secrets \
  --from-literal=db-host=your-db-host \
  --from-literal=db-name=streama \
  --from-literal=db-user=streama_user \
  --from-literal=db-password=your-secure-password \
  --from-literal=jwt-secret=your-jwt-secret \
  --from-literal=stripe-secret-key=sk_live_xxx \
  --from-literal=stripe-webhook-secret=whsec_xxx
```

### 3. Deploy Persistent Volume Claims

```bash
kubectl apply -f k8s/pvc.yaml
```

### 4. Deploy Application

```bash
kubectl apply -f k8s/deployment.yaml
```

### 5. Configure Ingress

```bash
# Edit k8s/ingress.yaml with your domain
kubectl apply -f k8s/ingress.yaml
```

### 6. Verify Deployment

```bash
kubectl get pods
kubectl get services
kubectl get ingress
kubectl logs -f deployment/streama-app
```

### 7. Scale Application

```bash
# Scale to 5 replicas
kubectl scale deployment/streama-app --replicas=5

# Auto-scaling
kubectl autoscale deployment/streama-app --min=3 --max=10 --cpu-percent=80
```

---

## Mobile App Deployment

### iOS App Store

1. **Prerequisites**
   - Apple Developer account ($99/year)
   - Xcode 15+ on macOS
   - Valid provisioning profiles and certificates

2. **Build iOS app**
   ```bash
   pnpm run build
   npx cap sync ios
   npx cap open ios
   ```

3. **Configure in Xcode**
   - Set Bundle Identifier: `com.streama.app`
   - Set Team and Signing
   - Configure App Icons and Launch Screen
   - Set version and build number

4. **Archive and Upload**
   - Product → Archive
   - Distribute App → App Store Connect
   - Upload to TestFlight for beta testing

5. **Submit for Review**
   - Complete App Store Connect metadata
   - Add screenshots (see `/screenshots/`)
   - Submit for App Review

### Android Play Store

1. **Prerequisites**
   - Google Play Console account ($25 one-time)
   - Android Studio
   - Signing keystore

2. **Generate signing key**
   ```bash
   keytool -genkey -v -keystore streama-release.keystore \
     -alias streama -keyalg RSA -keysize 2048 -validity 10000
   ```

3. **Build Android app**
   ```bash
   pnpm run build
   npx cap sync android
   npx cap open android
   ```

4. **Configure in Android Studio**
   - Set applicationId: `com.streama.app`
   - Configure signing in `build.gradle`
   - Set versionCode and versionName

5. **Generate signed APK/AAB**
   - Build → Generate Signed Bundle/APK
   - Select Android App Bundle (AAB)
   - Choose release keystore

6. **Upload to Play Console**
   - Create app in Play Console
   - Upload AAB to Internal Testing track
   - Complete store listing and content rating
   - Submit for review

---

## Environment Configuration

### Required Environment Variables

```bash
# Database
DATABASE_URL=mysql://user:password@host:3306/streama
DB_HOST=localhost
DB_PORT=3306
DB_NAME=streama
DB_USER=streama_user
DB_PASSWORD= <REDACTED_FOR_USB_HANDOFF>

# Redis
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET= <REDACTED_FOR_USB_HANDOFF>
OAUTH_SERVER_URL=https://oauth.example.com
VITE_OAUTH_PORTAL_URL=https://portal.example.com

# Payments
STRIPE_SECRET_KEY= <REDACTED_FOR_USB_HANDOFF>
STRIPE_WEBHOOK_SECRET= <REDACTED_FOR_USB_HANDOFF>
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
PAYPAL_MERCHANT_ID=your_merchant_id
PAYPAL_MERCHANT_EMAIL=merchant@example.com

# App Configuration
VITE_APP_TITLE=Streama
VITE_APP_LOGO=/logo.png
NODE_ENV=production
PORT=3000
```

### Optional Integrations

```bash
# Spotify
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET= <REDACTED_FOR_USB_HANDOFF>

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY= <REDACTED_FOR_USB_HANDOFF>
FIREBASE_CLIENT_EMAIL=your_client_email

# AWS S3 (File Storage)
AWS_ACCESS_KEY_ID= <REDACTED_FOR_USB_HANDOFF>
AWS_SECRET_ACCESS_KEY= <REDACTED_FOR_USB_HANDOFF>
AWS_REGION=us-east-1
AWS_S3_BUCKET=streama-uploads
```

---

## Database Setup

### Initial Setup

1. **Create database**
   ```sql
   CREATE DATABASE streama CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'streama_user'@'%' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON streama.* TO 'streama_user'@'%';
   FLUSH PRIVILEGES;
   ```

2. **Run migrations**
   ```bash
   pnpm db:push
   ```

### Backup & Restore

```bash
# Backup
docker-compose exec db mysqldump -u root -p streama > backup.sql

# Restore
docker-compose exec -T db mysql -u root -p streama < backup.sql
```

### Database Optimization

```sql
-- Add indexes for performance
CREATE INDEX idx_user_id ON playlists(userId);
CREATE INDEX idx_created_at ON listening_history(createdAt);
CREATE INDEX idx_playlist_id ON playlist_contributions(playlistId);

-- Optimize tables
OPTIMIZE TABLE playlists;
OPTIMIZE TABLE listening_history;
OPTIMIZE TABLE users;
```

---

## Monitoring & Logging

### Application Logs

```bash
# Docker
docker-compose logs -f app

# Kubernetes
kubectl logs -f deployment/streama-app
kubectl logs -f deployment/streama-app --all-containers=true
```

### Health Checks

```bash
# Application health
curl http://localhost:3000/health

# Database health
docker-compose exec db mysqladmin ping

# Redis health
docker-compose exec redis redis-cli ping
```

### Monitoring Stack (Optional)

Deploy Prometheus + Grafana for monitoring:

```bash
# Add to docker-compose.yml
prometheus:
  image: prom/prometheus
  volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml
  ports:
    - "9090:9090"

grafana:
  image: grafana/grafana
  ports:
    - "3001:3000"
  environment:
    - GF_SECURITY_ADMIN_PASSWORD= <REDACTED_FOR_USB_HANDOFF>
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed

```bash
# Check database is running
docker-compose ps db

# Check connection
docker-compose exec app pnpm db:push

# Verify credentials
echo $DATABASE_URL
```

#### 2. Redis Connection Failed

```bash
# Check Redis is running
docker-compose ps redis

# Test connection
docker-compose exec redis redis-cli ping
```

#### 3. Build Failures

```bash
# Clear build cache
docker-compose build --no-cache

# Check logs
docker-compose logs app
```

#### 4. Port Already in Use

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in docker-compose.yml
```

### Performance Optimization

1. **Enable Redis caching**
   ```typescript
   // Add caching layer for API responses
   const cache = await redis.get(cacheKey);
   if (cache) return JSON.parse(cache);
   ```

2. **Database connection pooling**
   ```typescript
   // Increase pool size in drizzle.config.ts
   pool: {
     min: 5,
     max: 20
   }
   ```

3. **CDN for static assets**
   - Upload `/client/dist` to CDN
   - Update `VITE_CDN_URL` environment variable

### Security Checklist

- [ ] All secrets stored in environment variables
- [ ] SSL/TLS certificates configured
- [ ] Database credentials rotated regularly
- [ ] CORS configured for production domains
- [ ] Rate limiting enabled
- [ ] SQL injection protection (using Drizzle ORM)
- [ ] XSS protection headers configured
- [ ] CSRF tokens implemented
- [ ] Regular security updates applied

---

## Production Checklist

Before going live:

- [ ] Environment variables configured
- [ ] Database migrations run successfully
- [ ] SSL certificates installed
- [ ] Domain DNS configured
- [ ] Stripe/PayPal webhooks configured
- [ ] Firebase push notifications tested
- [ ] S3 bucket permissions configured
- [ ] Backup strategy implemented
- [ ] Monitoring and alerting set up
- [ ] Load testing completed
- [ ] Security audit performed
- [ ] Mobile apps submitted to stores
- [ ] Terms of Service and Privacy Policy published
- [ ] Support email configured

---

## Support

For deployment issues or questions:
- GitHub Issues: https://github.com/yourusername/streama/issues
- Documentation: https://docs.streama.app
- Email: support@streama.app

---

## License

Copyright © 2026 Streama. All rights reserved.

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
