# 🚀 QUICK START GUIDE

Get your GPay payment alerts running in 15 minutes!

## Step 1: Start the Server (5 minutes)

```bash
# Navigate to your project folder
cd gpay-alerts

# Install dependencies (first time only)
npm install

# Start the server
npm start
```

✅ You should see:
```
✅ HTTP Server running on http://localhost:3000
✅ WebSocket Server running on ws://localhost:8080
```

## Step 2: Find Your Computer's IP (1 minute)

**Windows:**
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter
Example: `192.168.1.100`

**Mac/Linux:**
```bash
ifconfig
```
Look for "inet" under your active network (en0 or wlan0)

⚠️ **Important:** Write down this IP address!

## Step 3: Test the Server (2 minutes)

Open your browser and go to:
```
http://YOUR_IP:3000/health
```

Replace `YOUR_IP` with your actual IP address.

You should see:
```json
{
  "status": "ok",
  "connectedClients": 0,
  "timestamp": 1234567890
}
```

## Step 4: Add to OBS/Streamlabs (3 minutes)

### OBS Studio:
1. **Sources** → **Add** → **Browser**
2. **URL:** `http://YOUR_IP:3000/overlay`
3. **Width:** `1920`
4. **Height:** `1080`
5. ✅ Check "Shutdown source when not visible"
6. Click **OK**

### Streamlabs:
1. **Sources** → **Add Source** → **Browser Source**
2. **URL:** `http://YOUR_IP:3000/overlay`
3. **Width:** `1920`
4. **Height:** `1080`
5. Click **Done**

## Step 5: Test with Fake Payment (2 minutes)

Run the test script:
```bash
node test.js
```

Follow the prompts:
1. Press Enter for default host (localhost)
2. Press Enter for default port (3000)
3. Choose option **1** (single test payment)
4. Enter amount: `100`
5. Enter sender: `Test User`

🎉 You should see an alert on your overlay!

## Step 6: Setup Android App (Optional - 2 minutes)

### Method A: Use Tasker (Easier)

1. Install **Tasker** from Play Store
2. Create Profile:
   - **Event** → **Plugin** → **AutoNotification** → **Intercept**
   - Package: `com.google.android.apps.nbu.paisa.user`
3. Create Task:
   - **Net** → **HTTP POST**
   - Server: `YOUR_IP:3000`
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

### Method B: Build Android App (For Developers)

See main README.md for detailed instructions.

## Step 7: Enable Notification Access (1 minute)

1. **Android Settings** → **Apps** → **Special Access**
2. **Notification Access**
3. Enable for **Tasker** (or your app)

## Step 8: Test with Real Payment! (1 minute)

Send yourself ₹1 via Google Pay from another account.

🎊 Watch the magic happen on your stream!

---

## 🎯 Common Issues

### "Can't connect to server"
- Check if server is running (`npm start`)
- Verify your IP address
- Make sure firewall isn't blocking ports 3000 and 8080

### "Alert not showing in OBS"
- Right-click browser source → **Properties**
- Click **Refresh cache of current page**
- Make sure URL is correct

### "Android not sending notifications"
- Check notification access is enabled
- Test with `adb logcat | grep GPayListener`
- Verify webhook URL in code/Tasker

---

## 🎨 Quick Customizations

### Change Alert Position
Edit `public/overlay.html` - Line 32:
```css
#alert-container {
    top: 50px;      /* Change this */
    right: 50px;    /* Or this */
}
```

### Change Colors
Edit `public/overlay.html` - Line 42:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

Try these:
- Red/Pink: `#f12711 0%, #f5af19 100%`
- Green: `#56ab2f 0%, #a8e063 100%`
- Blue: `#4facfe 0%, #00f2fe 100%`

### Change Duration
Edit `public/overlay.html` - Line 199:
```javascript
alertDuration: 7000,  // 7 seconds
```

---

## ✅ You're Done!

Your payment notification system is ready! 🎉

**Next Steps:**
- Customize the design to match your brand
- Add sound notifications
- Set up cloud hosting for remote access
- Add payment analytics

**Need Help?**
Check the full README.md for detailed troubleshooting.

---

## 📱 Quick Test Checklist

- [ ] Server starts without errors
- [ ] Can access http://YOUR_IP:3000/health in browser
- [ ] OBS/Streamlabs shows the overlay
- [ ] Test script shows alert on overlay
- [ ] Android notification access enabled
- [ ] Real GPay payment triggers alert

If all boxes are checked, you're good to go! 🚀

---

**Happy Streaming! 🎮📺💰**
