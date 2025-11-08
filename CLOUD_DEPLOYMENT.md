# ☁️ Cloud Deployment Guide

Deploy your GPay Stream Alerts server to the cloud for 24/7 availability and access from anywhere.

## 🎯 Why Deploy to Cloud?

**Benefits:**
- ✅ Access from anywhere (not just local network)
- ✅ No need to keep your PC running
- ✅ Android app works on mobile data
- ✅ More reliable uptime
- ✅ Better for professional streaming

**When to use local:**
- Testing and development
- Single-location streaming
- Complete control over data

**When to use cloud:**
- Streaming from different locations
- Professional/commercial use
- Want reliability
- Multiple streamers

---

## 🚀 Deployment Options Comparison

| Platform | Cost | Difficulty | Best For |
|----------|------|------------|----------|
| **Railway** | Free tier | ⭐ Easy | Beginners |
| **Render** | Free tier | ⭐ Easy | Beginners |
| **Heroku** | Free tier (limited) | ⭐⭐ Medium | Popular choice |
| **DigitalOcean** | $5/month | ⭐⭐⭐ Hard | Full control |
| **AWS** | Variable | ⭐⭐⭐ Hard | Enterprise |
| **Google Cloud** | Free tier | ⭐⭐⭐ Hard | Advanced users |

---

## 1️⃣ Railway (Easiest - Recommended)

Railway offers the simplest deployment with automatic builds.

### Step 1: Prepare Your Code

Add `Procfile` to your project root:
```
web: node server.js
```

Update `package.json`:
```json
{
  "scripts": {
    "start": "node server.js"
  },
  "engines": {
    "node": "18.x"
  }
}
```

### Step 2: Deploy

1. Go to https://railway.app/
2. Sign in with GitHub
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. Choose your repository
6. Railway auto-detects Node.js and deploys!

### Step 3: Configure Environment

In Railway dashboard:
1. Go to **Variables** tab
2. Add: `PORT=3000`
3. Add: `NODE_ENV=production`

### Step 4: Get Your URL

Railway provides a URL like: `https://your-app.railway.app`

Update Android app with this URL:
```java
private static final String WEBHOOK_URL = "https://your-app.railway.app/payment";
```

### Step 5: WebSocket Configuration

For WebSocket to work on Railway, update `server.js`:

```javascript
const wss = new WebSocket.Server({ 
    server: app.listen(PORT)  // Share the same port
});
```

And update `overlay.html`:
```javascript
const ws = new WebSocket('wss://your-app.railway.app');  // Use wss:// instead of ws://
```

**Cost:** Free for hobby projects (500 hours/month)

---

## 2️⃣ Render

Similar to Railway, very beginner-friendly.

### Step 1: Create render.yaml

Add `render.yaml` to project root:

```yaml
services:
  - type: web
    name: gpay-stream-alerts
    env: node
    buildCommand: npm install
    startCommand: node server.js
    envVars:
      - key: NODE_ENV
        value: production
```

### Step 2: Deploy

1. Go to https://render.com/
2. Sign up/Sign in
3. Click **"New +"** → **"Web Service"**
4. Connect your GitHub repo
5. Render auto-deploys!

### Step 3: Get URL

Render provides: `https://your-app.onrender.com`

**Cost:** Free tier available (spins down after inactivity)

---

## 3️⃣ Heroku

Popular platform, slightly more complex setup.

### Step 1: Install Heroku CLI

```bash
# Mac
brew install heroku/brew/heroku

# Windows
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Linux
curl https://cli-assets.heroku.com/install.sh | sh
```

### Step 2: Create Heroku App

```bash
cd your-project-folder

# Login
heroku login

# Create app
heroku create gpay-stream-alerts

# Or with specific name
heroku create your-unique-name
```

### Step 3: Add Procfile

Create `Procfile`:
```
web: node server.js
```

### Step 4: Configure

```bash
# Set environment variables
heroku config:set NODE_ENV=production

# Add buildpack (if needed)
heroku buildpacks:set heroku/nodejs
```

### Step 5: Deploy

```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### Step 6: Open App

```bash
heroku open
# Or visit: https://your-app-name.herokuapp.com
```

### WebSocket Configuration for Heroku

Update `server.js`:
```javascript
const PORT = process.env.PORT || 3000;

// Heroku provides PORT dynamically
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// WebSocket on same server
const wss = new WebSocket.Server({ server });
```

Update `overlay.html`:
```javascript
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const ws = new WebSocket(`${protocol}//${window.location.host}`);
```

**Cost:** Free tier discontinued, starts at $7/month

---

## 4️⃣ DigitalOcean Droplet

Full VPS control, more work but complete flexibility.

### Step 1: Create Droplet

1. Go to https://digitalocean.com
2. Create account → Get $200 credit (promo)
3. Click **"Create"** → **"Droplets"**
4. Choose:
   - Ubuntu 22.04 LTS
   - Basic plan ($5/month)
   - Choose datacenter closest to you

### Step 2: SSH into Server

```bash
ssh root@YOUR_DROPLET_IP
```

### Step 3: Install Node.js

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
node --version
npm --version
```

### Step 4: Install PM2 (Process Manager)

```bash
npm install -g pm2
```

### Step 5: Deploy Your App

```bash
# Create app directory
mkdir -p /var/www/gpay-alerts
cd /var/www/gpay-alerts

# Clone or upload your files
# Option 1: Git
git clone YOUR_REPO_URL .

# Option 2: SCP from local
# scp -r /path/to/local/files root@YOUR_IP:/var/www/gpay-alerts/

# Install dependencies
npm install
```

### Step 6: Start with PM2

```bash
pm2 start server.js --name gpay-alerts
pm2 save
pm2 startup
```

### Step 7: Configure Nginx (Reverse Proxy)

```bash
# Install Nginx
apt install -y nginx

# Create config
nano /etc/nginx/sites-available/gpay-alerts
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
    
    # WebSocket support
    location /ws {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

Enable and restart:
```bash
ln -s /etc/nginx/sites-available/gpay-alerts /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 8: Setup Firewall

```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp
ufw enable
```

### Step 9: Add SSL (Optional but Recommended)

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get certificate (replace with your domain)
certbot --nginx -d your-domain.com

# Auto-renewal
certbot renew --dry-run
```

**Cost:** $5/month minimum

---

## 5️⃣ AWS EC2

Enterprise-grade but more complex.

### Quick Setup Steps:

1. **Create EC2 Instance**
   - t2.micro (Free tier eligible)
   - Ubuntu 22.04 LTS
   - Configure security group (ports 80, 443, 22)

2. **SSH and Install**
   ```bash
   ssh -i your-key.pem ubuntu@YOUR_EC2_IP
   # Follow same steps as DigitalOcean
   ```

3. **Use Elastic IP** for permanent IP address

4. **Setup Route 53** for domain (optional)

**Cost:** Free tier for 12 months, then ~$10/month

---

## 🔒 Security Best Practices

### 1. Environment Variables

Never hardcode sensitive data. Use `.env` file:

```bash
npm install dotenv
```

Create `.env`:
```
PORT=3000
NODE_ENV=production
API_KEY=your-secret-key-here
```

Update `server.js`:
```javascript
require('dotenv').config();

const API_KEY = process.env.API_KEY;
```

### 2. API Key Authentication

```javascript
app.post('/payment', (req, res) => {
    const apiKey = req.headers['x-api-key'];
    
    if (apiKey !== process.env.API_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Process payment
});
```

### 3. Rate Limiting

```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/payment', limiter);
```

### 4. CORS Configuration

```javascript
const cors = require('cors');

app.use(cors({
    origin: ['https://your-streaming-software.com'],
    methods: ['GET', 'POST']
}));
```

### 5. HTTPS/SSL

Always use HTTPS in production:
- Railway/Render: Automatic SSL
- Heroku: Automatic SSL
- VPS: Use Let's Encrypt (Certbot)

---

## 🔍 Monitoring & Logs

### Railway
- Built-in logs in dashboard
- View real-time logs

### Heroku
```bash
heroku logs --tail
```

### PM2 (DigitalOcean/VPS)
```bash
pm2 logs gpay-alerts
pm2 monit
```

### Setup Log Rotation
```bash
pm2 install pm2-logrotate
```

---

## 📊 Performance Optimization

### 1. Enable Compression

```bash
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

### 2. Add Caching Headers

```javascript
app.use(express.static('public', {
    maxAge: '1d'
}));
```

### 3. Use CDN for Static Assets

Upload overlay.html assets to CDN (Cloudflare, AWS CloudFront).

---

## 🧪 Testing Your Deployment

### 1. Health Check

```bash
curl https://your-app.com/health
```

Should return:
```json
{
  "status": "ok",
  "connectedClients": 0,
  "timestamp": 1234567890
}
```

### 2. Test Webhook

```bash
curl -X POST https://your-app.com/payment \
  -H "Content-Type: application/json" \
  -d '{"amount":"100","sender":"Test User","timestamp":1234567890}'
```

### 3. Test WebSocket

Open browser console on overlay page:
```javascript
const ws = new WebSocket('wss://your-app.com');
ws.onopen = () => console.log('Connected!');
```

---

## 🔄 Continuous Deployment

### GitHub Actions (Auto-deploy on push)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Railway

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Railway
        run: |
          # Railway auto-deploys on push
          echo "Deployment triggered"
```

---

## 📝 Deployment Checklist

Before going live:

- [ ] Environment variables configured
- [ ] API key authentication enabled
- [ ] Rate limiting implemented
- [ ] CORS properly configured
- [ ] HTTPS/SSL enabled
- [ ] Logging setup
- [ ] Error handling in place
- [ ] Health check endpoint working
- [ ] Tested with real payments
- [ ] Backup strategy planned
- [ ] Monitoring setup
- [ ] Documentation updated

---

## 🆘 Common Deployment Issues

### Issue: WebSocket not connecting

**Solution:**
- Use `wss://` not `ws://` for HTTPS
- Ensure WebSocket port is accessible
- Check security group/firewall rules

### Issue: Port already in use

**Solution:**
```javascript
const PORT = process.env.PORT || 3000;
```

### Issue: Module not found

**Solution:**
```bash
npm install
# Ensure package.json has all dependencies
```

### Issue: App crashes on start

**Solution:**
- Check logs
- Verify environment variables
- Test locally first

---

## 💰 Cost Comparison (Monthly)

| Platform | Free Tier | Paid Plan |
|----------|-----------|-----------|
| Railway | 500 hrs/month | $5+ |
| Render | Yes (spins down) | $7+ |
| Heroku | No | $7+ |
| DigitalOcean | No | $5+ |
| AWS EC2 | 12 months | $10+ |

**Recommendation for beginners:** Railway or Render (free tier)
**Recommendation for serious use:** DigitalOcean ($5/month)

---

## 🎓 Next Steps After Deployment

1. Update Android app with cloud URL
2. Test from mobile data (not WiFi)
3. Monitor logs for errors
4. Setup automated backups
5. Configure domain name (optional)
6. Add analytics (optional)

---

Your GPay Stream Alerts is now accessible from anywhere! 🚀🌍
