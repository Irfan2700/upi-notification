# 🔧 Complete Troubleshooting Guide

Step-by-step solutions for every common issue with GPay Stream Alerts.

## 📊 Quick Diagnostic Tool

Run this checklist first:

```
✓ Is Node.js installed? → node --version
✓ Is server running? → Check terminal for "Server running"
✓ Can access health endpoint? → http://localhost:3000/health
✓ Is Android app installed? → Check phone
✓ Is notification access enabled? → Android Settings
✓ Is OBS overlay added? → Check OBS sources
✓ Is WebSocket connected? → Check browser console (F12)
```

---

## 🚨 SCENARIO 1: Server Won't Start

### Symptom:
```
Error: Cannot find module 'express'
```

### Diagnosis:
Dependencies not installed.

### Solution:
```bash
cd your-project-folder
npm install
npm start
```

---

### Symptom:
```
Error: listen EADDRINUSE: address already in use :::3000
```

### Diagnosis:
Port 3000 is already being used by another application.

### Solution:

**Option 1: Stop the other application**
```bash
# Find process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux:
lsof -ti:3000
kill -9 <PID_NUMBER>
```

**Option 2: Use a different port**

Edit `server.js`:
```javascript
const PORT = 3001; // Change to 3001 or any free port
```

Then update all URLs accordingly.

---

### Symptom:
```
npm: command not found
```

### Diagnosis:
Node.js not installed or not in PATH.

### Solution:

**Install Node.js:**
1. Download from: https://nodejs.org/
2. Install with default options
3. Restart terminal/command prompt
4. Verify: `node --version`

---

## 🚨 SCENARIO 2: OBS Overlay Not Showing Alerts

### Symptom:
Blank overlay in OBS, no alerts appear.

### Diagnosis Steps:

**Step 1: Check if overlay is loaded**
- Right-click OBS browser source → **Properties**
- Click **"Interact"**
- Press **F12** to open developer console
- Look for errors in console

**Step 2: Check WebSocket connection**

In browser console, you should see:
```
✅ Connected to payment server
```

If you see:
```
❌ WebSocket connection failed
```

### Solutions:

**A. Server not running**
```bash
# Start server
npm start
```

**B. Wrong URL in overlay**

Edit `public/overlay.html` - line ~193:
```javascript
websocketUrl: 'ws://YOUR_ACTUAL_IP:8080'  // Fix this
```

**C. Firewall blocking WebSocket**

**Windows:**
```
Control Panel → Windows Defender Firewall → Allow an app
→ Add Node.js → Allow for Private networks
```

**Mac:**
```
System Preferences → Security & Privacy → Firewall
→ Firewall Options → Add Node.js → Allow
```

**D. Wrong port**

Ensure overlay uses port 8080 for WebSocket:
```javascript
const ws = new WebSocket('ws://localhost:8080');
```

And server creates WebSocket on 8080:
```javascript
const wss = new WebSocket.Server({ port: 8080 });
```

---

### Symptom:
Alert shows but immediately disappears.

### Diagnosis:
Duration is too short.

### Solution:

Edit `public/overlay.html` - line ~199:
```javascript
const config = {
    alertDuration: 7000,  // Increase this (milliseconds)
};
```

---

### Symptom:
Multiple alerts overlap and look messy.

### Solution:

Add queue system in `overlay.html`:

```javascript
const alertQueue = [];
let isShowingAlert = false;

function queueAlert(payment) {
    alertQueue.push(payment);
    processQueue();
}

function processQueue() {
    if (isShowingAlert || alertQueue.length === 0) return;
    
    isShowingAlert = true;
    const payment = alertQueue.shift();
    showPaymentAlert(payment);
    
    setTimeout(() => {
        isShowingAlert = false;
        processQueue();
    }, config.alertDuration + 500);
}
```

---

## 🚨 SCENARIO 3: Android App Issues

### Symptom:
Status shows "❌ Service Inactive"

### Solution:

**Step 1: Enable notification access**
1. Go to Android **Settings**
2. **Apps** → **Special App Access**
3. **Notification Access**
4. Find **"GPay Stream Alerts"**
5. Toggle **ON**
6. Confirm security warning
7. Return to app - should show "✅ Service Active"

**Step 2: If still inactive**

Reinstall the app:
1. Uninstall current version
2. Reinstall APK
3. Re-enable notification access

---

### Symptom:
App crashes on startup

### Diagnosis:
Check Android version or missing dependencies.

### Solution:

**View crash logs:**
```bash
adb logcat | grep AndroidRuntime
```

**Common fixes:**
- Ensure Android 6.0+ (API 23+)
- Reinstall with correct APK
- Clear app data and cache

---

### Symptom:
Notifications not being captured

### Diagnosis Steps:

**Step 1: Verify GPay package name**
```bash
adb shell pm list packages | grep pay
```

Should show: `com.google.android.apps.nbu.paisa.user`

**Step 2: Check logs**
```bash
adb logcat | grep GPayListener
```

Send yourself a test payment and watch logs.

**Step 3: Test with any notification**

Temporarily change package name to test if listener works:
```java
if (packageName.equals("com.android.systemui")) {  // Test with any notification
```

### Solutions:

**A. Wrong package name**

Different GPay versions have different package names:
```java
// Try these:
"com.google.android.apps.nbu.paisa.user"  // India
"com.google.android.apps.nbu.paisa.user.cashmode"  // Cash mode
```

**B. Notification format changed**

GPay may have updated notification format. Debug:
```java
Log.d(TAG, "Title: " + title);
Log.d(TAG, "Text: " + text);
```

Then update regex patterns accordingly.

**C. Permission revoked**

Re-enable notification access in Settings.

---

### Symptom:
Webhook not receiving data

### Diagnosis:

**Step 1: Check network**
```bash
# From your computer, check if Android can reach server
ping YOUR_PHONE_IP
```

**Step 2: Check server logs**

Server should log incoming requests. If nothing appears, webhook isn't reaching server.

**Step 3: Verify URL in app**

In `GPayNotificationListener.java`:
```java
private static final String WEBHOOK_URL = "http://192.168.1.100:3000/payment";
```

Must match your actual server IP and port.

### Solutions:

**A. Wrong IP address**

Find correct IP:
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
```

Use the IPv4 address (e.g., 192.168.1.100), NOT 127.0.0.1

**B. Firewall blocking**

Temporarily disable firewall to test:
```bash
# Windows
netsh advfirewall set allprofiles state off

# Mac
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate off
```

If this fixes it, add exception for Node.js.

**C. Different networks**

Ensure phone and computer on same WiFi network.

Check by pinging from phone's browser:
```
http://YOUR_SERVER_IP:3000/health
```

If this doesn't load, they're on different networks.

**D. Mobile data instead of WiFi**

Android app won't work on mobile data with local server. Solutions:
1. Connect phone to same WiFi
2. Or deploy server to cloud

---

## 🚨 SCENARIO 4: Payment Data Issues

### Symptom:
Amount showing as "undefined" or "NaN"

### Diagnosis:
Regex not matching notification format.

### Solution:

**Step 1: Log actual notification text**

In `GPayNotificationListener.java`:
```java
Log.d(TAG, "RAW NOTIFICATION - Title: " + title);
Log.d(TAG, "RAW NOTIFICATION - Text: " + text);
```

**Step 2: Update regex based on actual format**

Example notification formats:
```
"Received ₹100 from Rajesh Kumar"
"₹100 credited from Rajesh Kumar"
"Payment of Rs. 100 from Rajesh"
```

Update parsing logic:
```java
// Try multiple patterns
Pattern amountPattern1 = Pattern.compile("₹\\s*([0-9,]+\\.?[0-9]*)");
Pattern amountPattern2 = Pattern.compile("Rs\\.?\\s*([0-9,]+\\.?[0-9]*)");
Pattern amountPattern3 = Pattern.compile("([0-9,]+\\.?[0-9]*)\\s*rupees");
```

---

### Symptom:
Sender name showing as "null"

### Solution:

Broaden the name matching pattern:
```java
// Original
Pattern namePattern = Pattern.compile("(?:from|by)\\s+([A-Za-z\\s]+)");

// Enhanced (allows more characters)
Pattern namePattern = Pattern.compile("(?:from|by)\\s+([A-Za-z\\s\\.]+)");
```

---

## 🚨 SCENARIO 5: Performance Issues

### Symptom:
Server using too much CPU/RAM

### Solutions:

**A. Limit stored connections**
```javascript
const MAX_CONNECTIONS = 50;

wss.on('connection', (ws) => {
    if (clients.size >= MAX_CONNECTIONS) {
        ws.close();
        return;
    }
    clients.add(ws);
});
```

**B. Add connection timeout**
```javascript
ws.on('connection', (socket) => {
    socket.isAlive = true;
    
    socket.on('pong', () => {
        socket.isAlive = true;
    });
});

// Ping-pong to detect dead connections
setInterval(() => {
    wss.clients.forEach((ws) => {
        if (ws.isAlive === false) return ws.terminate();
        ws.isAlive = false;
        ws.ping();
    });
}, 30000);
```

---

### Symptom:
OBS performance drops when alert shows

### Solutions:

**A. Reduce confetti particles**

Edit `overlay.html`:
```javascript
const confettiCount = 25;  // Reduce from 50
```

**B. Simplify animations**

Remove or reduce CSS animations.

**C. Lower browser source FPS**

In OBS browser source properties:
- Set FPS to 30 instead of 60

---

## 🚨 SCENARIO 6: Build Issues (Android)

### Symptom:
```
Gradle sync failed
```

### Solutions:

**A. Invalidate caches**
1. Android Studio → **File** → **Invalidate Caches**
2. Select **"Invalidate and Restart"**
3. Wait for restart and sync again

**B. Check Gradle version**

In `gradle/wrapper/gradle-wrapper.properties`:
```
distributionUrl=https\://services.gradle.org/distributions/gradle-8.0-bin.zip
```

**C. Update Gradle plugin**

In project `build.gradle`:
```gradle
classpath 'com.android.tools.build:gradle:8.1.0'
```

---

### Symptom:
```
SDK not found
```

### Solution:

1. Android Studio → **Tools** → **SDK Manager**
2. Install:
   - Android SDK Platform 34
   - Android SDK Build-Tools
   - Android SDK Platform-Tools
3. Click **Apply**

---

### Symptom:
```
Failed to install app: INSTALL_FAILED_INSUFFICIENT_STORAGE
```

### Solution:

**A. Free up phone storage**

**B. Use release APK** (smaller than debug)
```bash
./gradlew assembleRelease
```

**C. Enable ProGuard** to reduce size

---

## 🚨 SCENARIO 7: Cloud Deployment Issues

### Symptom:
App works locally but not on cloud

### Solutions:

**A. Environment variables**

Ensure PORT is configurable:
```javascript
const PORT = process.env.PORT || 3000;
```

**B. WebSocket protocol**

Use `wss://` for HTTPS deployments:
```javascript
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const ws = new WebSocket(`${protocol}//${window.location.host}`);
```

**C. CORS issues**

Add proper CORS headers:
```javascript
app.use(cors({
    origin: '*',  // Or specify your domains
    credentials: true
}));
```

---

## 🛠️ Debug Tools & Commands

### Server Debugging

**Check if server is running:**
```bash
curl http://localhost:3000/health
```

**Test webhook manually:**
```bash
curl -X POST http://localhost:3000/payment \
  -H "Content-Type: application/json" \
  -d '{"amount":"100","sender":"Test","timestamp":1234567890}'
```

**Check server logs:**
```bash
# Just run the server and watch terminal output
npm start
```

### Android Debugging

**View all logs:**
```bash
adb logcat
```

**Filter for app logs:**
```bash
adb logcat | grep GPayListener
```

**Clear logs before test:**
```bash
adb logcat -c
adb logcat | grep GPayListener
```

**Check if app is running:**
```bash
adb shell ps | grep gpaywatcher
```

**Check notification listener status:**
```bash
adb shell settings get secure enabled_notification_listeners
```

### Network Debugging

**Check if port is open:**
```bash
# Windows
netstat -an | findstr :3000

# Mac/Linux
lsof -i :3000
```

**Test from Android device:**

Use browser on phone: `http://YOUR_IP:3000/health`

**Scan network:**
```bash
# Find all devices on network
# Windows
arp -a

# Mac/Linux
arp -scan
```

---

## 📝 Logging Best Practices

### Add detailed logging to server.js:

```javascript
// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Error logging
app.use((err, req, res, next) => {
    console.error(`ERROR: ${err.message}`);
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
});

// WebSocket logging
wss.on('connection', (ws) => {
    console.log('New overlay connected. Total:', clients.size);
    
    ws.on('close', () => {
        console.log('Overlay disconnected. Total:', clients.size);
    });
});
```

### Add logging to Android app:

```java
private static final String TAG = "GPayListener";

Log.d(TAG, "Notification received from: " + packageName);
Log.d(TAG, "Title: " + title);
Log.d(TAG, "Text: " + text);
Log.d(TAG, "Parsed amount: " + paymentInfo.amount);
Log.d(TAG, "Parsed sender: " + paymentInfo.senderName);
Log.d(TAG, "Sending to webhook: " + WEBHOOK_URL);
```

---

## 🔄 When All Else Fails

### Nuclear Option: Fresh Start

**Server:**
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

**Android:**
1. Uninstall app completely
2. Clear Android Studio cache
3. Clean project
4. Rebuild APK
5. Reinstall

**OBS:**
1. Remove browser source
2. Restart OBS
3. Re-add browser source with correct URL

---

## 📞 Getting Help

### Before Asking for Help

Provide this information:

1. **What are you trying to do?**
2. **What's happening instead?**
3. **Error messages** (exact text)
4. **Server logs**
5. **Android logcat** (if relevant)
6. **Browser console** (if relevant)
7. **What you've already tried**

### Useful Debug Commands

```bash
# System info
node --version
npm --version
java --version

# Server status
curl http://localhost:3000/health

# Network info
ipconfig  # Windows
ifconfig  # Mac/Linux

# Android info
adb devices
adb logcat | grep GPayListener
```

---

## ✅ Prevention Tips

1. **Test incrementally** - Don't change everything at once
2. **Keep backups** - Save working versions
3. **Read logs** - They tell you what's wrong
4. **Use version control** - Git is your friend
5. **Document changes** - Know what you modified
6. **Test locally first** - Before deploying to cloud

---

**Remember:** Most issues are simple fixes. Stay calm, read error messages carefully, and debug systematically! 🔧✨
