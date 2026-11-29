# Streama Docker Deployment Guide

This guide provides comprehensive instructions for deploying Streama as a containerized application using Docker and Docker Compose.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Production Deployment](#production-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [SSL/TLS Configuration](#ssltls-configuration)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum (8GB recommended for production)
- 20GB disk space minimum
- Domain name (for production)
- SSL certificate (self-signed or from Let's Encrypt)

---

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/streama.git
cd streama

# Copy environment template
cp .env.production.example .env.production

# Edit environment variables
nano .env.production
```

### 2. Build and Run

```bash
# Build Docker images
docker-compose build

# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f app
```

### 3. Verify Deployment

```bash
# Check app health
curl http://localhost:3000/api/health

# Check database connection
docker-compose exec app node -e "require('./dist/server/_core/index.js')"

# View running services
docker-compose ps
```

---

## Production Deployment

### 1. Pre-deployment Checklist

- [ ] All environment variables configured in `.env.production`
- [ ] SSL certificates generated or obtained from Let's Encrypt
- [ ] Database backups configured
- [ ] Monitoring and logging setup
- [ ] Domain DNS records pointing to server
- [ ] Firewall rules configured (ports 80, 443)
- [ ] Backup strategy documented

### 2. Deploy to Production Server

```bash
# SSH into production server
ssh user@your-domain.com

# Clone repository
git clone https://github.com/yourusername/streama.git
cd streama

# Copy and configure environment
cp .env.production.example .env.production
# Edit with production values
nano .env.production

# Create SSL directory
mkdir -p ssl

# Copy SSL certificates
scp /path/to/cert.pem user@your-domain.com:~/streama/ssl/
scp /path/to/key.pem user@your-domain.com:~/streama/ssl/

# Build and start services
docker-compose -f docker-compose.yml up -d

# Verify deployment
docker-compose ps
docker-compose logs app
```

### 3. Enable Auto-restart

```bash
# Update docker-compose.yml restart policy
# Already configured as: restart: unless-stopped

# Verify services restart on reboot
docker-compose restart
```

---

## Environment Configuration

### Required Variables

```bash
# Core Application
NODE_ENV=production
PORT=3000
VITE_APP_TITLE=Streama
VITE_APP_LOGO=https://your-domain.com/logo.svg

# Database
DATABASE_URL=mysql://user:password@mysql:3306/streama
DB_NAME=streama
DB_USER=streama_user
DB_PASSWORD= <REDACTED_FOR_USB_HANDOFF>

# Redis
REDIS_URL=redis://:password@redis:6379

# Authentication
JWT_SECRET= <REDACTED_FOR_USB_HANDOFF>
OAUTH_SERVER_URL=https://oauth.provider.com
VITE_OAUTH_PORTAL_URL=https://oauth.provider.com/portal

# Payments
STRIPE_SECRET_KEY= <REDACTED_FOR_USB_HANDOFF>
PAYPAL_MERCHANT_ID=merchant_id

# Manus APIs
BUILT_IN_FORGE_API_KEY= <REDACTED_FOR_USB_HANDOFF>
BUILT_IN_FORGE_API_URL=https://api.manus.im
```

### Optional Variables

```bash
# Email notifications
SMTP_HOST=smtp.provider.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASSWORD= <REDACTED_FOR_USB_HANDOFF>

# Analytics
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=your_website_id

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
```

---

## Database Setup

### Initial Setup

```bash
# Run database migrations
docker-compose exec app pnpm db:push

# Seed initial data (if available)
docker-compose exec app node scripts/seed-db.mjs
```

### Backup Strategy

```bash
# Create backup script (backup.sh)
#!/bin/bash
BACKUP_DIR="/backups/streama"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup MySQL database
docker-compose exec -T mysql mysqldump -u streama_user -p$DB_PASSWORD streama > \
  $BACKUP_DIR/streama_db_$TIMESTAMP.sql

# Backup Redis data
docker-compose exec -T redis redis-cli --rdb $BACKUP_DIR/streama_redis_$TIMESTAMP.rdb

# Compress backups
gzip $BACKUP_DIR/streama_db_$TIMESTAMP.sql
gzip $BACKUP_DIR/streama_redis_$TIMESTAMP.rdb

# Keep only last 30 days
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup completed: $TIMESTAMP"
```

### Schedule Backups

```bash
# Add to crontab for daily backups at 2 AM
0 2 * * * /path/to/backup.sh >> /var/log/streama-backup.log 2>&1
```

### Restore from Backup

```bash
# Restore MySQL database
docker-compose exec -T mysql mysql -u streama_user -p$DB_PASSWORD streama < backup.sql

# Restore Redis data
docker-compose exec -T redis redis-cli BGSAVE
# Copy RDB file to Redis volume and restart
docker-compose restart redis
```

---

## SSL/TLS Configuration

### Option 1: Let's Encrypt (Recommended)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# Copy certificates to project
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ssl/key.pem
sudo chown $USER:$USER ssl/*

# Auto-renewal (already configured by certbot)
sudo systemctl enable certbot.timer
```

### Option 2: Self-signed Certificate

```bash
# Generate self-signed certificate (for testing only)
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes

# Update nginx.conf to use certificates
docker-compose restart nginx
```

### Verify SSL Configuration

```bash
# Test SSL certificate
openssl s_client -connect your-domain.com:443

# Check certificate expiration
openssl x509 -in ssl/cert.pem -noout -dates
```

---

## Monitoring & Maintenance

### Health Checks

```bash
# Check application health
curl https://your-domain.com/api/health

# Check database connection
docker-compose exec app curl http://localhost:3000/api/health

# Monitor service logs
docker-compose logs -f --tail=100 app
docker-compose logs -f --tail=100 mysql
docker-compose logs -f --tail=100 redis
```

### Performance Monitoring

```bash
# Monitor resource usage
docker stats

# Check disk usage
du -sh /var/lib/docker/volumes/

# Monitor database size
docker-compose exec mysql mysql -u streama_user -p$DB_PASSWORD -e \
  "SELECT table_schema, ROUND(SUM(data_length+index_length)/1024/1024,2) as size_mb \
   FROM information_schema.tables GROUP BY table_schema;"
```

### Log Management

```bash
# View application logs
docker-compose logs app

# Export logs to file
docker-compose logs app > logs/app-$(date +%Y%m%d).log

# Clean up old logs
docker system prune -a --volumes

# Configure log rotation
# Add to /etc/logrotate.d/docker-streama
/var/lib/docker/containers/*/*.log {
    rotate 7
    daily
    compress
    delaycompress
    missingok
    copytruncate
}
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Error

```bash
# Check MySQL service
docker-compose ps mysql

# Check database logs
docker-compose logs mysql

# Verify connection string
docker-compose exec app echo $DATABASE_URL

# Test connection
docker-compose exec app mysql -h mysql -u streama_user -p$DB_PASSWORD -e "SELECT 1"
```

#### 2. Redis Connection Error

```bash
# Check Redis service
docker-compose ps redis

# Test Redis connection
docker-compose exec redis redis-cli ping

# Check Redis logs
docker-compose logs redis
```

#### 3. Port Already in Use

```bash
# Find process using port
sudo lsof -i :3000
sudo lsof -i :80
sudo lsof -i :443

# Kill process
sudo kill -9 <PID>

# Or change port in docker-compose.yml
```

#### 4. SSL Certificate Issues

```bash
# Verify certificate validity
openssl x509 -in ssl/cert.pem -text -noout

# Check certificate chain
openssl s_client -connect your-domain.com:443 -showcerts

# Regenerate certificate
rm ssl/cert.pem ssl/key.pem
# Follow SSL/TLS Configuration steps above
```

#### 5. Out of Memory

```bash
# Check memory usage
free -h
docker stats

# Increase swap (temporary)
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Reduce container memory limits if needed
# Edit docker-compose.yml and add:
# deploy:
#   resources:
#     limits:
#       memory: 2G
```

### Debug Mode

```bash
# Enable debug logging
export LOG_LEVEL=debug
docker-compose up -d

# View detailed logs
docker-compose logs -f app

# Connect to container shell
docker-compose exec app sh

# Run diagnostic commands
docker-compose exec app node -e "console.log(process.env)"
```

---

## Maintenance Tasks

### Regular Maintenance

```bash
# Weekly: Check logs and health
docker-compose logs app | grep -i error

# Monthly: Update Docker images
docker-compose pull
docker-compose up -d

# Monthly: Clean up unused images/volumes
docker system prune -a --volumes

# Quarterly: Review and rotate logs
find logs/ -name "*.log" -mtime +90 -delete
```

### Database Maintenance

```bash
# Optimize tables
docker-compose exec mysql mysql -u streama_user -p$DB_PASSWORD -e \
  "OPTIMIZE TABLE streama.*;"

# Check table integrity
docker-compose exec mysql mysql -u streama_user -p$DB_PASSWORD -e \
  "CHECK TABLE streama.*;"

# Analyze query performance
docker-compose exec mysql mysql -u streama_user -p$DB_PASSWORD -e \
  "ANALYZE TABLE streama.*;"
```

### Update Procedures

```bash
# Pull latest code
git pull origin main

# Rebuild images
docker-compose build

# Stop old services
docker-compose down

# Start new services
docker-compose up -d

# Verify deployment
docker-compose ps
docker-compose logs app
```

---

## Scaling Considerations

### Horizontal Scaling

```bash
# Scale app service
docker-compose up -d --scale app=3

# Configure load balancer in nginx.conf
upstream app_server {
    server app:3000;
    server app:3001;
    server app:3002;
}
```

### Database Scaling

```bash
# Use MySQL replication for read scaling
# Configure master-slave replication in docker-compose.yml
# Add read-only MySQL instances
```

### Redis Clustering

```bash
# For high availability, use Redis Sentinel or Cluster
# Update REDIS_URL to point to sentinel
REDIS_URL=redis-sentinel://sentinel:26379/0
```

---

## Support & Resources

- **Documentation**: https://github.com/yourusername/streama/wiki
- **Issues**: https://github.com/yourusername/streama/issues
- **Docker Docs**: https://docs.docker.com/
- **Docker Compose**: https://docs.docker.com/compose/
- **Nginx**: https://nginx.org/en/docs/

---

## License

Streama is licensed under the MIT License. See LICENSE file for details.

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
