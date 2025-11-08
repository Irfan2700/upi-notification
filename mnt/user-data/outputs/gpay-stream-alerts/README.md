# GPay UPI Payment Stream Alerts for YouTube/Streamlabs

Display real-time GPay UPI payment notifications on your live stream with animated alerts!

## 🎯 System Overview

```
GPay Notification (Android) → Android App → Webhook Server → Streamlabs Overlay
```

## 📋 Requirements

### Server (Computer/VPS)
- Node.js 14+ installed
- Public IP or Local Network access
- Ports 3000 and 8080 open

### Android Device
- Android 6.0+ (For notification access)
- Google Pay installed
- WiFi/Mobile data connection

### Streaming Setup
- OBS Studio or Streamlabs Desktop
- Browser source capability

---

## 🚀 Installation Guide

### Part 1: Setup Webhook Server

#### Step 1: Install Node.js
Download from: https://nodejs.org/

#### Step 2: Create Project Folder
```bash
mkdir gpay-alerts
cd gpay-alerts
```

#### Step 3: Create Files
Copy these files to your folder:
- `server.js`
- `package.json`
- Create a `public` folder and add `overlay.html` inside it

#### Step 4: Install Dependencies
```bash
npm install
```

#### Step 5: Start Server
```bash
npm start
```

You should see:
```
✅ HTTP Server running on http://localhost:3000
✅ WebSocket Server running on ws://localhost:8080
```

#### Step 6: Find Your IP Address
**Windows:** Open CMD and type `ipconfig`
**Mac/Linux:** Open Terminal and type `ifconfig`

Look for your local IP (e.g., 192.168.1.100)

---

### Part 2: Setup Android App

#### Option A: Build from Source (Developers)

1. **Install Android Studio**
   - Download from: https://developer.android.com/studio

2. **Create New Project**
   - Select "Empty Activity"
   - Package name: `com.streamalerts.gpaywatcher`
   - Language: Java

3. **Add Files**
   - Copy `GPayNotificationListener.java` to `app/src/main/java/com/streamalerts/gpaywatcher/`
   - Copy `MainActivity.java` to the same folder
   - Update `AndroidManifest.xml`

4. **Update Server URL**
   In `GPayNotificationListener.java`, change:
   ```java
   private static final String WEBHOOK_URL = "http://YOUR_SERVER_IP:3000/payment";
   ```
   Replace `YOUR_SERVER_IP` with your actual IP (e.g., `http://192.168.1.100:3000/payment`)

5. **Build APK**
   - Build → Build Bundle(s) / APK(s) → Build APK(s)
   - Install on your Android device

#### Option B: Quick Setup (Using Tasker - Alternative)

If you don't want to build an app, you can use **Tasker + AutoNotification**:

1. Install **Tasker** and **AutoNotification** from Play Store
2. Create a Profile:
   - Event → Plugin → AutoNotification → Intercept
   - Configuration: Package: `com.google.android.apps.nbu.paisa.user`
3. Add Task:
   - Net → HTTP POST
   - Server:Port: `YOUR_SERVER_IP:3000`
   - Path: `/payment`
   - Content Type: `application/json`
   - Data: 
     ```json
     {
       "amount": "%antext",
       "sender": "%antitle",
       "timestamp": "%TIMES"
     }
     ```

---

### Part 3: Enable Notification Access

1. Open **Settings** on your Android device
2. Go to **Apps & Notifications** → **Special App Access**
3. Select **Notification Access**
4. Enable for **GPay Stream Alerts** (or **Tasker** if using that method)

---

### Part 4: Setup Streamlabs/OBS

#### For Streamlabs Desktop:

1. **Add Browser Source**
   - Sources → Add Source → Browser Source
   - Name it "GPay Alerts"

2. **Configure Source**
   - URL: `http://YOUR_SERVER_IP:3000/overlay`
   - Width: `1920`
   - Height: `1080`
   - ✅ Enable "Shutdown source when not visible"
   - ✅ Enable "Refresh browser when scene becomes active"

3. **Position**
   - Resize and position the source where you want alerts to appear
   - Usually top-right corner works best

#### For OBS Studio:

Same steps as above:
1. Sources → Add → Browser
2. URL: `http://YOUR_SERVER_IP:3000/overlay`
3. Width: 1920, Height: 1080
4. Check "Shutdown source when not visible"

---

## 🧪 Testing

### Test 1: Server Test
Open browser and go to: `http://YOUR_SERVER_IP:3000/health`

Should show:
```json
{
  "status": "ok",
  "connectedClients": 1,
  "timestamp": 1234567890
}
```

### Test 2: Manual Payment Test
Use this curl command or Postman:
```bash
curl -X POST http://YOUR_SERVER_IP:3000/test-payment \
  -H "Content-Type: application/json" \
  -d '{"amount": "100", "sender": "Test User"}'
```

You should see an alert appear on your overlay!

### Test 3: Real GPay Test
Send yourself ₹1 via GPay from another account and watch the magic! 🎉

---

## 🎨 Customization

### Change Alert Position
Edit `overlay.html`:
```css
#alert-container {
    top: 50px;      /* Distance from top */
    right: 50px;    /* Distance from right */
    /* Or use left, bottom */
}
```

### Change Colors
```css
.payment-alert {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    /* Change to your brand colors */
}
```

### Change Alert Duration
In `overlay.html`:
```javascript
const config = {
    alertDuration: 7000,  // milliseconds (7 seconds)
    soundEnabled: true,
    confettiEnabled: true
};
```

### Add Custom Sound
1. Place an audio file (e.g., `notification.mp3`) in the `public` folder
2. Uncomment this line in `overlay.html`:
```html
<source src="notification.mp3" type="audio/mpeg">
```

---

## 🔧 Troubleshooting

### Alerts Not Showing?

**Check 1: Server Running?**
```bash
curl http://YOUR_SERVER_IP:3000/health
```

**Check 2: Overlay Connected?**
Open browser console in OBS browser source properties:
- Should see: "✅ Connected to payment server"

**Check 3: Notification Listener Active?**
- Android Settings → Notification Access → Verify enabled
- Try disabling and re-enabling

**Check 4: Firewall?**
Make sure ports 3000 and 8080 are not blocked by firewall

**Check 5: Correct IP?**
- Use `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Don't use 127.0.0.1 or localhost - use actual IP

### Android App Issues

**Problem:** Notifications not being captured
- **Solution:** Check if GPay package name is correct: `com.google.android.apps.nbu.paisa.user`
- Test with another notification to see if listener works

**Problem:** Webhook not sending
- **Solution:** Check network connectivity
- Verify server URL in code
- Check logcat for errors: `adb logcat | grep GPayListener`

---

## 📱 Alternative Methods

### Method 1: IFTTT (Easier but Limited)
1. Use IFTTT with Android SMS trigger
2. Connect to Webhooks
3. Send to your server endpoint

### Method 2: Python Script (Desktop Only)
If you have GPay on BlueStacks/emulator:
```python
# Monitor notifications via ADB
import subprocess
import requests

# Code to parse notifications and send to webhook
```

---

## 🌐 Cloud Deployment (Optional)

### Deploy Server to Cloud

**Heroku:**
```bash
heroku create gpay-alerts
git push heroku main
```

**Railway:**
1. Connect GitHub repo
2. Deploy automatically

**DigitalOcean/AWS:**
- Use cheapest VPS ($5/month)
- Install Node.js
- Run server with PM2

Then update Android app URL to your cloud server URL.

---

## 📊 Features

✅ Real-time payment notifications
✅ Beautiful animated alerts
✅ Confetti effects
✅ Sound notifications
✅ Auto-reconnect on disconnect
✅ Customizable design
✅ Works with any streaming software
✅ No external API required

---

## 🔒 Security Notes

⚠️ **Important:**
- Only use this on your local/trusted network
- Don't expose webhook publicly without authentication
- Add rate limiting for production use
- Consider adding API key validation

For production, add this to server.js:
```javascript
const API_KEY = 'your-secret-key';

app.post('/payment', (req, res) => {
    if (req.headers['x-api-key'] !== API_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    // ... rest of code
});
```

---

## 📝 Additional Resources

- **GPay Package Names:** 
  - India: `com.google.android.apps.nbu.paisa.user`
  - Global: `com.google.android.apps.nbu.paisa.user`

- **Test Notifications:** Use notification testing apps from Play Store

- **Debugging:** Use `adb logcat` to see Android logs

---

## 💡 Pro Tips

1. **Battery Optimization:** Disable battery optimization for the app to ensure notifications are always captured

2. **Multiple Overlays:** You can have different styled overlays for different alert amounts

3. **Text-to-Speech:** Add TTS to announce donor names:
```javascript
const utterance = new SpeechSynthesisUtterance(`Thank you ${payment.sender} for ${payment.amount} rupees`);
speechSynthesis.speak(utterance);
```

4. **Database:** Add SQLite/MongoDB to log all payments

5. **Analytics:** Track total donations, top donors, etc.

---

## 🤝 Support

If you encounter issues:
1. Check all steps carefully
2. Verify network connectivity
3. Check firewall settings
4. Look at server logs for errors
5. Test with manual API calls first

---

## 📜 License

MIT License - Feel free to modify and use for your streams!

---

## 🎉 You're All Set!

Start streaming and watch those donations appear in style! 💸✨

**Happy Streaming! 🎮📺**
