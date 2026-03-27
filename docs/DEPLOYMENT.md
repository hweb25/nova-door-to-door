# Nova - Deployment Guide

## Hosting Overview

| Component | Host | Details |
|---|---|---|
| Web Portal | Hostinger VPS / Node.js | Express server serves both API and static frontend |
| Mobile App | Expo EAS | Built APK distributed via direct download or Play Store |
| Database | Supabase | Managed PostgreSQL (cloud) |

---

## Web Portal Deployment (Hostinger)

### Prerequisites

- Hostinger VPS or Node.js hosting plan
- Node.js >= 20.x on the server
- SSH access to the server
- Domain name configured in Hostinger DNS

### Step 1: Build the Application

```bash
cd apps/web

# Install dependencies
npm install

# Build frontend (Vite) and backend (esbuild)
npm run build
```

This produces:
- `dist/public/` - Static frontend assets
- `dist/index.js` - Compiled Express server

### Step 2: Prepare Environment Variables

Create `.env` on the server (never commit this file):

```env
# Required
NODE_ENV=production
PORT=5000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SESSION_SECRET=generate_a_strong_random_string

# Optional integrations
GOOGLE_MAPS_API_KEY=your_key
SENDGRID_API_KEY=your_key
STRIPE_SECRET_KEY=your_key
PAYPAL_CLIENT_ID=your_id
PAYPAL_CLIENT_SECRET=your_secret
OPENAI_API_KEY=your_key
```

### Step 3: Upload to Hostinger

#### Option A: Git-Based Deployment

```bash
# On your server
git clone https://github.com/your-org/nova.git
cd nova/apps/web
npm install --production
npm run build
```

#### Option B: Manual Upload

1. Build locally: `npm run build`
2. Upload the following to your server:
   - `dist/` directory
   - `package.json`
   - `package-lock.json`
   - `.env` (create on server, do not upload)
3. On the server: `npm install --production`

### Step 4: Configure Hostinger Node.js

In the Hostinger control panel:

1. Go to **Website** > **Node.js**
2. Set **Node.js version**: 20.x
3. Set **Application root**: `/home/user/nova/apps/web`
4. Set **Application startup file**: `dist/index.js`
5. Set **Port**: 5000 (or as configured)

### Step 5: Process Manager (PM2)

For production stability, use PM2:

```bash
# Install PM2 globally
npm install -g pm2

# Start the application
pm2 start dist/index.js --name nova-web

# Auto-restart on server reboot
pm2 startup
pm2 save

# View logs
pm2 logs nova-web

# Restart after updates
pm2 restart nova-web
```

### Step 6: Nginx Reverse Proxy (if needed)

If Hostinger uses Nginx, configure a reverse proxy:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

The `Upgrade` and `Connection` headers are essential for WebSocket support (live GPS tracking).

### Step 7: SSL Certificate

Hostinger provides free SSL via Let's Encrypt:

1. Go to **Security** > **SSL**
2. Enable SSL for your domain
3. Force HTTPS redirect

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `production` or `development` |
| `PORT` | Yes | Server port (default: 5000) |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (keep secret) |
| `SESSION_SECRET` | Yes | Express session encryption key |
| `GOOGLE_MAPS_API_KEY` | No | Google Maps geocoding and display |
| `SENDGRID_API_KEY` | No | Email sending (receipts, reports) |
| `STRIPE_SECRET_KEY` | No | Stripe payment processing |
| `PAYPAL_CLIENT_ID` | No | PayPal payment processing |
| `PAYPAL_CLIENT_SECRET` | No | PayPal payment processing |
| `OPENAI_API_KEY` | No | AI-powered features |

---

## Update / Redeploy Procedure

```bash
# Pull latest changes
cd /home/user/nova
git pull origin main

# Rebuild
cd apps/web
npm install
npm run build

# Restart
pm2 restart nova-web
```

---

## Monitoring

```bash
# Application status
pm2 status

# Live logs
pm2 logs nova-web --lines 100

# Resource usage
pm2 monit
```

---

## Troubleshooting

| Issue | Solution |
|---|---|
| Port already in use | `lsof -i :5000` then kill the process |
| Supabase connection failed | Verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env` |
| Build fails | Ensure Node.js >= 20.x: `node --version` |
| WebSocket not connecting | Check Nginx proxy headers include `Upgrade` and `Connection` |
| Static files not served | Verify `dist/public/` exists after build |
