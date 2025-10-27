# Deployment Guide

Complete guide for deploying Fama World to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Frontend Deployment](#frontend-deployment)
3. [Backend Deployment](#backend-deployment)
4. [Database Setup](#database-setup)
5. [Environment Configuration](#environment-configuration)
6. [SSL/HTTPS](#ssltls)
7. [Monitoring](#monitoring)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

- Domain name
- Git repository
- Payment processor account (M-PESA)
- Email service account (SendGrid/SMTP)
- Cloud hosting accounts

## Frontend Deployment

### Option 1: Vercel (Recommended)

**Advantages:**
- Zero-config deployment
- Automatic HTTPS
- Global CDN
- Free tier available

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd frontend
   vercel deploy --prod
   ```

3. **Configure Environment**
   - Go to Vercel Dashboard
   - Project Settings → Environment Variables
   - Add `NEXT_PUBLIC_API_URL`

4. **Custom Domain**
   - Settings → Domains
   - Add your domain
   - Update DNS records

### Option 2: Netlify

**Steps:**

1. **Connect Repository**
   - Go to netlify.com
   - Click "New site from Git"
   - Select your repository

2. **Configure Build**
   - Build command: `npm run build`
   - Publish directory: `.next`

3. **Environment Variables**
   - Site settings → Build & deploy → Environment
   - Add variables

4. **Deploy**
   - Netlify automatically deploys on push

### Option 3: AWS S3 + CloudFront

**Steps:**

1. **Build Next.js**
   ```bash
   npm run build
   npm run export
   ```

2. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://famaworld-frontend
   ```

3. **Upload Files**
   ```bash
   aws s3 sync out/ s3://famaworld-frontend
   ```

4. **Configure CloudFront**
   - Create distribution
   - Set S3 bucket as origin
   - Enable HTTPS

## Backend Deployment

### Option 1: Railway (Recommended)

**Advantages:**
- Easy PostgreSQL setup
- Automatic deployments
- Good free tier

**Steps:**

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login**
   ```bash
   railway login
   ```

3. **Initialize Project**
   ```bash
   cd backend
   railway init
   ```

4. **Add PostgreSQL**
   ```bash
   railway add --plugin postgres
   ```

5. **Deploy**
   ```bash
   railway up
   ```

6. **Set Environment Variables**
   ```bash
   railway variables set NODE_ENV=production
   railway variables set JWT_SECRET=<strong-random-string>
   railway variables set MPESA_CONSUMER_KEY=<key>
   railway variables set MPESA_CONSUMER_SECRET=<secret>
   # ... add all required variables
   ```

### Option 2: Heroku

**Steps:**

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Login**
   ```bash
   heroku login
   ```

3. **Create App**
   ```bash
   heroku create fama-world-api
   ```

4. **Add PostgreSQL**
   ```bash
   heroku addons:create heroku-postgresql:standard-0
   ```

5. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=<strong-random-string>
   heroku config:set MPESA_CONSUMER_KEY=<key>
   # ... add all required variables
   ```

6. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 3: AWS EC2

**Steps:**

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS
   - t3.medium or larger
   - Security group: Allow ports 80, 443, 5000

2. **Install Dependencies**
   ```bash
   sudo apt update
   sudo apt install -y nodejs npm postgresql nginx
   ```

3. **Clone Repository**
   ```bash
   git clone <repo-url>
   cd fama-world/backend
   npm install
   npm run build
   ```

4. **Configure PM2**
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name "fama-api"
   pm2 startup
   pm2 save
   ```

5. **Configure Nginx**
   ```nginx
   server {
     listen 80;
     server_name api.famaworld.com;
     
     location / {
       proxy_pass http://localhost:5000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

6. **Enable SSL**
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d api.famaworld.com
   ```

## Database Setup

### Option 1: Managed Database

**Railway PostgreSQL:**
```bash
railway add --plugin postgres
# Automatically configured
```

**AWS RDS:**
```bash
# Create RDS instance via AWS Console
# Update DB_URL in environment variables
DB_URL=postgresql://user:password@host:5432/fama_world
```

### Option 2: Self-Hosted

**EC2 PostgreSQL:**
```bash
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb fama_world
sudo -u postgres createuser fama_user
sudo -u postgres psql -c "ALTER USER fama_user WITH PASSWORD 'secure_password';"
```

**Run Migrations:**
```bash
npm run migrate --workspace=backend
npm run seed --workspace=backend
```

## Environment Configuration

### Production .env

```env
# Server
NODE_ENV=production
PORT=5000
SITE_URL=https://famaworld.com

# Database
DB_HOST=<production-db-host>
DB_PORT=5432
DB_NAME=fama_world
DB_USER=<db-user>
DB_PASSWORD=<strong-password>

# JWT
JWT_SECRET=<very-long-random-string>
JWT_EXPIRY=7d

# M-PESA Production
MPESA_ENVIRONMENT=production
MPESA_CONSUMER_KEY=<production-key>
MPESA_CONSUMER_SECRET=<production-secret>
MPESA_SHORTCODE=<your-shortcode>
MPESA_PASSKEY=<production-passkey>
MPESA_CALLBACK_URL=https://api.famaworld.com/api/mpesa/callback

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=<sendgrid-api-key>
SMTP_FROM=noreply@famaworld.com

# Admin
ADMIN_EMAIL=admin@famaworld.com
ADMIN_PASSWORD=<change-immediately>

# Logging
LOG_LEVEL=info
```

### Frontend .env.production

```env
NEXT_PUBLIC_API_URL=https://api.famaworld.com/api
NEXT_PUBLIC_SITE_URL=https://famaworld.com
```

## SSL/TLS

### Automatic (Recommended)

**Vercel/Netlify:** Automatic HTTPS included

**Railway/Heroku:** Automatic HTTPS included

### Manual

**Let's Encrypt with Certbot:**
```bash
sudo certbot certonly --standalone -d famaworld.com -d api.famaworld.com
```

**Nginx Configuration:**
```nginx
server {
  listen 443 ssl http2;
  server_name api.famaworld.com;
  
  ssl_certificate /etc/letsencrypt/live/api.famaworld.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.famaworld.com/privkey.pem;
  
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
}
```

## Monitoring

### Application Monitoring

**PM2 Monitoring:**
```bash
pm2 monit
pm2 logs
```

**Vercel Analytics:**
- Dashboard → Analytics
- Monitor performance metrics

### Database Monitoring

**PostgreSQL:**
```bash
# Connect to database
psql -h <host> -U <user> -d fama_world

# Check connections
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

# Check slow queries
SELECT query, calls, mean_time FROM pg_stat_statements ORDER BY mean_time DESC;
```

### Error Tracking

**Sentry Integration:**
```bash
npm install @sentry/node
```

```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### Uptime Monitoring

**UptimeRobot:**
- Monitor: https://api.famaworld.com/health
- Alert on downtime

## Backup Strategy

### Database Backups

**Automated Backups:**
```bash
# Daily backup script
0 2 * * * pg_dump -h localhost -U fama_user fama_world > /backups/fama_world_$(date +\%Y\%m\%d).sql
```

**AWS S3 Backup:**
```bash
pg_dump fama_world | gzip | aws s3 cp - s3://fama-backups/db_$(date +%Y%m%d).sql.gz
```

### File Backups

**Images and Assets:**
```bash
aws s3 sync /var/www/fama-world/uploads s3://fama-backups/uploads
```

## Performance Optimization

### Frontend

- Enable compression in Nginx
- Use CDN for static assets
- Optimize images
- Enable caching headers

### Backend

- Enable database query caching
- Use connection pooling
- Implement API response caching
- Monitor slow queries

### Database

- Add indexes on frequently queried columns
- Regular VACUUM and ANALYZE
- Monitor table sizes
- Archive old data

## Scaling

### Horizontal Scaling

**Load Balancer:**
```nginx
upstream backend {
  server api1.famaworld.com:5000;
  server api2.famaworld.com:5000;
  server api3.famaworld.com:5000;
}

server {
  listen 80;
  location / {
    proxy_pass http://backend;
  }
}
```

### Database Scaling

- Read replicas for reporting
- Connection pooling (PgBouncer)
- Partitioning large tables

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs
journalctl -u fama-api -n 50

# Check port availability
lsof -i :5000

# Check environment variables
env | grep MPESA
```

### Database Connection Issues

```bash
# Test connection
psql -h <host> -U <user> -d fama_world -c "SELECT 1"

# Check connection limits
SELECT count(*) FROM pg_stat_activity;

# Restart connection pool
sudo systemctl restart pgbouncer
```

### M-PESA Callback Not Working

1. Verify callback URL is publicly accessible
2. Check firewall rules
3. Verify HTTPS is working
4. Check backend logs
5. Test with curl:
   ```bash
   curl -X POST https://api.famaworld.com/api/mpesa/callback \
     -H "Content-Type: application/json" \
     -d '{"Body": {"stkCallback": {...}}}'
   ```

### Email Not Sending

1. Verify SMTP credentials
2. Check SendGrid API key
3. Review email logs
4. Test SMTP connection:
   ```bash
   telnet smtp.sendgrid.net 587
   ```

---

**Last Updated**: October 2024
**Version**: 1.0.0
