# 📋 Quick Reference Cheat Sheet

Everything you need at a glance!

## 🚀 Quick Start Commands

```bash
# Setup server
npm install
npm start

# Build Android APK
./gradlew assembleDebug

# Test server
node test.js

# View Android logs
adb logcat | grep GPayListener
```

---

## 🌐 Default URLs

| Service | URL |
|---------|-----|
| Health Check | http://localhost:3000/health |
| Overlay | http://localhost:3000/overlay |
| Test Payment | POST http://localhost:3000/test-payment |
| Payment Webhook | POST http://localhost:3000/payment |
| WebSocket | ws://localhost:8080 |

---

## 📱 Android Configuration

### Webhook URL Format
```
http://YOUR_IP:3000/payment
```

### GPay Package Name
```
com.google.android.apps.nbu.paisa.user
```

### Enable Notification Access
```
Settings → Apps → Special Access → Notification Access
```

---

## 🎨 Common Customizations

### Change Alert Position
```css
/* overlay.html - line ~32 */
#alert-container {
    top: 50px;      /* or bottom: 50px; */
    right: 50px;    /* or left: 50px; */
}
```

### Change Alert Duration
```javascript
/* overlay.html - line ~199 */
alertDuration: 7000,  // milliseconds
```

### Change Colors
```css
/* overlay.html - line ~42 */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Disable Confetti
```javascript
/* overlay.html - line ~200 */
confettiEnabled: false,
```

---

## 🔧 Troubleshooting Quick Fixes

### Server won't start
```bash
rm -rf node_modules
npm install
npm start
```

### Port already in use
```bash
# Windows: Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### OBS overlay not showing
1. Check: http://YOUR_IP:3000/health
2. Right-click source → Properties → Refresh cache
3. Check browser console (F12 in Interact mode)

### Android notifications not captured
```bash
# View logs
adb logcat | grep GPayListener

# Check notification access
adb shell settings get secure enabled_notification_listeners
```

### Webhook not receiving
1. Verify IP address (not 127.0.0.1)
2. Check firewall settings
3. Ensure same WiFi network
4. Test: `curl http://YOUR_IP:3000/health`

---

## 📊 File Locations

### Server Files
```
project/
├── server.js              # Main server
├── package.json          # Dependencies
├── test.js               # Test script
└── public/
    └── overlay.html      # OBS overlay
```

### Android Files
```
app/src/main/
├── java/.../
│   ├── GPayNotificationListener.java  # Service
│   └── MainActivity.java              # UI
├── res/layout/
│   └── activity_main.xml             # Layout
└── AndroidManifest.xml               # Config
```

---

## 🎯 Key Configuration Points

### Server (server.js)
```javascript
const PORT = 3000;                    // HTTP port
const wss = new WebSocket.Server({ port: 8080 }); // WS port
```

### Android (GPayNotificationListener.java)
```java
private static final String WEBHOOK_URL = "http://YOUR_IP:3000/payment";
```

### Overlay (public/overlay.html)
```javascript
websocketUrl: 'ws://localhost:8080',
alertDuration: 7000,
soundEnabled: true,
confettiEnabled: true
```

---

## 🔐 Security Additions

### Add API Key Authentication
```javascript
// server.js
const API_KEY = 'your-secret-key';

app.post('/payment', (req, res) => {
    if (req.headers['x-api-key'] !== API_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    // ... process payment
});
```

```java
// GPayNotificationListener.java
conn.setRequestProperty("X-API-Key", "your-secret-key");
```

### Add Rate Limiting
```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10
});
app.use('/payment', limiter);
```

---

## 🌐 Network Commands

### Find Your IP
```bash
# Windows
ipconfig

# Mac
ifconfig | grep "inet "

# Linux
hostname -I
```

### Test Connection
```bash
# From computer
curl http://localhost:3000/health

# From phone browser
http://YOUR_IP:3000/health

# Test webhook
curl -X POST http://localhost:3000/test-payment \
  -H "Content-Type: application/json" \
  -d '{"amount":"100","sender":"Test"}'
```

### Check Ports
```bash
# Windows
netstat -an | findstr :3000

# Mac/Linux
lsof -i :3000
```

---

## 📱 Android ADB Commands

```bash
# List devices
adb devices

# Install APK
adb install app-debug.apk

# Uninstall app
adb uninstall com.streamalerts.gpaywatcher

# View logs
adb logcat | grep GPayListener

# Clear logs
adb logcat -c

# Check app running
adb shell ps | grep gpaywatcher

# Notification access status
adb shell settings get secure enabled_notification_listeners
```

---

## 🎨 Popular Color Schemes

```css
/* Purple (Default) */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Red/Orange */
background: linear-gradient(135deg, #f12711 0%, #f5af19 100%);

/* Blue */
background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);

/* Green */
background: linear-gradient(135deg, #56ab2f 0%, #a8e063 100%);

/* Pink */
background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);

/* Gold */
background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
```

---

## ☁️ Cloud Deployment Quick Commands

### Railway
```bash
# Auto-deploys from GitHub
# Just push to main branch
git push origin main
```

### Heroku
```bash
heroku create your-app-name
git push heroku main
heroku logs --tail
```

### DigitalOcean
```bash
# SSH into server
ssh root@YOUR_IP

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Start with PM2
pm2 start server.js
pm2 save
```

---

## 🎓 Useful npm Scripts

Add to `package.json`:
```json
"scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "node test.js"
}
```

Then use:
```bash
npm start      # Production
npm run dev    # Development with auto-reload
npm test       # Run tests
```

---

## 🎬 OBS Setup Quick Reference

### Add Browser Source
1. Sources → Add → Browser
2. URL: `http://YOUR_IP:3000/overlay`
3. Width: 1920
4. Height: 1080
5. ☑ Shutdown source when not visible

### Troubleshoot OBS Overlay
1. Right-click source → Properties
2. Click "Refresh cache of current page"
3. Right-click → Interact
4. Press F12 → Check console for errors

---

## 🔔 Notification Format Examples

GPay notifications that app can parse:
```
"Received ₹100 from Rajesh Kumar"
"₹500 credited from Priya Sharma"
"Payment of Rs. 250 from Amit Patel"
"You received ₹1000 from Sneha Reddy"
```

---

## 📊 Performance Tips

```javascript
// Reduce confetti count
const confettiCount = 25;  // Instead of 50

// Shorter duration
alertDuration: 5000,  // Instead of 7000

// Disable animations
confettiEnabled: false,
soundEnabled: false,
```

---

## 🆘 Emergency Commands

### Stop Everything
```bash
# Stop server
Ctrl + C

# Kill all node processes
# Windows
taskkill /IM node.exe /F

# Mac/Linux
killall node
```

### Reset Everything
```bash
# Server
rm -rf node_modules package-lock.json
npm install

# Android
./gradlew clean
./gradlew assembleDebug
```

---

## 📞 Quick Links

| Resource | Link |
|----------|------|
| Node.js | https://nodejs.org/ |
| Android Studio | https://developer.android.com/studio |
| OBS Studio | https://obsproject.com/ |
| Streamlabs | https://streamlabs.com/ |

---

## 💾 Backup Checklist

Before making changes, backup:
- [ ] `server.js`
- [ ] `public/overlay.html`
- [ ] `GPayNotificationListener.java`
- [ ] Your Android keystore (release builds)
- [ ] `.env` file (if using)

---

## ✅ Pre-Stream Checklist

- [ ] Server is running
- [ ] OBS overlay visible
- [ ] Android app shows "Active"
- [ ] Tested with fake payment
- [ ] Network connection stable
- [ ] Backup plan ready

---

## 🎯 Quick Test Sequence

```bash
# 1. Start server
npm start

# 2. Test health
curl http://localhost:3000/health

# 3. Send test payment
node test.js

# 4. Check OBS
# Alert should appear

# 5. Send real ₹1 payment
# Verify end-to-end
```

---

## 📝 Version Numbers to Remember

```
Node.js: 18.x or higher
Android SDK: 34 (Android 14)
Min Android: 23 (Android 6.0)
Gradle: 8.0
```

---

## 🎊 Success Indicators

You're good to go when you see:
- ✅ Server logs: "Server running on port 3000"
- ✅ Server logs: "WebSocket Server running on port 8080"
- ✅ Health check returns: `{"status":"ok"}`
- ✅ Android app: "✅ Service Active"
- ✅ OBS console: "✅ Connected to payment server"
- ✅ Test alert appears on overlay

---

**Print this page and keep it handy while setting up! 📄**
