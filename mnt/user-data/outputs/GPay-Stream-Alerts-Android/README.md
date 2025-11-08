# 📱 GPay Stream Alerts - Android App

Android notification listener app that captures GPay payment notifications and sends them to your webhook server for display on live streams.

## 🎯 What This App Does

This app runs in the background on your Android device and:
1. ✅ Listens for Google Pay (GPay) payment notifications
2. ✅ Extracts payment amount and sender name
3. ✅ Sends data to your webhook server via HTTP POST
4. ✅ Works automatically in the background

## 🚀 Quick Start

### 1. Build the APK
See [BUILD_INSTRUCTIONS.md](BUILD_INSTRUCTIONS.md) for detailed build steps.

**TL;DR:**
```bash
# Open in Android Studio
# Or build via command line:
./gradlew app:assembleDebug
```

### 2. Install on Your Phone
- Transfer APK to phone
- Enable "Install from Unknown Sources"
- Install the APK

### 3. Configure
1. Open the app
2. Enter your server URL: `http://YOUR_IP:3000/payment`
3. Tap "Save Configuration"
4. Enable Notification Listener in Settings

### 4. Test
Send yourself ₹1 via GPay and check if the webhook receives it!

## 📋 Requirements

- **Android Version:** 6.0 (Marshmallow) or higher
- **Google Pay:** Must be installed
- **Network:** WiFi or mobile data
- **Server:** Webhook server running (from main project)

## 🔧 Configuration

### Server URL Format
```
http://YOUR_SERVER_IP:PORT/payment
```

**Examples:**
- Local network: `http://192.168.1.100:3000/payment`
- Cloud server: `http://yourserver.com:3000/payment`

### GPay Package Name
The app listens to notifications from:
```
com.google.android.apps.nbu.paisa.user
```

This is the Google Pay app package name for India.

## 🎨 Features

- ✅ Automatic notification capture
- ✅ Background service (always running)
- ✅ Configurable webhook URL
- ✅ Service status indicator
- ✅ Easy enable/disable toggle
- ✅ Minimal battery usage
- ✅ No root required

## 📁 Project Structure

```
app/
├── src/main/
│   ├── java/com/streamalerts/gpaywatcher/
│   │   ├── GPayNotificationListener.java  # Core notification service
│   │   └── MainActivity.java              # Configuration UI
│   ├── res/
│   │   ├── layout/
│   │   │   └── activity_main.xml         # UI layout
│   │   ├── values/
│   │   │   ├── strings.xml               # App strings
│   │   │   ├── colors.xml                # Color definitions
│   │   │   └── themes.xml                # App theme
│   │   ├── drawable/                     # Icons and drawables
│   │   └── mipmap-*/                     # Launcher icons
│   └── AndroidManifest.xml               # App configuration
├── build.gradle                          # App build config
└── proguard-rules.pro                    # ProGuard rules
```

## 🔍 How It Works

### 1. Notification Capture
```java
@Override
public void onNotificationPosted(StatusBarNotification sbn) {
    // Check if notification is from GPay
    if (packageName.equals("com.google.android.apps.nbu.paisa.user")) {
        // Extract payment details
        parsePaymentNotification(title, text);
    }
}
```

### 2. Data Parsing
Extracts information from notification text:
- Amount: `₹100` or `Rs. 100`
- Sender: `from Rajesh Kumar`
- Type: Checks for keywords like "received", "credited"

### 3. Webhook POST
Sends JSON to your server:
```json
{
  "amount": "100",
  "sender": "Rajesh Kumar",
  "timestamp": 1234567890
}
```

## 🛡️ Permissions

### Required Permissions

1. **INTERNET**
   - To send HTTP requests to webhook server
   
2. **ACCESS_NETWORK_STATE**
   - To check network connectivity

3. **BIND_NOTIFICATION_LISTENER_SERVICE**
   - To listen for system notifications
   - User must grant this manually in Settings

## 🐛 Troubleshooting

### Notifications Not Being Captured

**Check:**
1. Is notification access enabled?
   - Settings → Apps → Special Access → Notification Access
2. Is the app running?
   - Should show in running services
3. Is GPay package name correct?
   - Use `adb shell pm list packages | grep gpay`

**Debug:**
```bash
adb logcat | grep GPayListener
```

### Webhook Not Receiving Data

**Check:**
1. Is server URL correct?
2. Is server running and accessible?
3. Check firewall settings
4. Try accessing server URL from browser

**Debug:**
```bash
# Check app logs
adb logcat | grep GPayListener

# Test webhook manually
curl -X POST http://YOUR_IP:3000/payment \
  -H "Content-Type: application/json" \
  -d '{"amount":"100","sender":"Test"}'
```

### App Crashes

**Debug:**
```bash
# View crash logs
adb logcat | grep AndroidRuntime

# Or view all logs
adb logcat
```

## 🔋 Battery Optimization

The app runs as a background service. To prevent Android from killing it:

1. **Disable Battery Optimization:**
   - Settings → Apps → GPay Stream Alerts
   - Battery → Unrestricted

2. **Auto-start Permission:**
   - Some phones (Xiaomi, Oppo) need this
   - Settings → Permissions → Auto-start

## 📊 Data Usage

Minimal data usage:
- Each payment notification: ~500 bytes
- 100 payments: ~50 KB
- Monthly estimate: <1 MB (even with heavy use)

## 🔒 Privacy & Security

- **No data storage:** App doesn't store any payment data
- **Direct connection:** Sends directly to your server
- **Local network:** Works on local WiFi without internet
- **Open source:** All code is visible and auditable

## 🔄 Updates

To update the app:

1. Increment version in `app/build.gradle`
2. Build new APK
3. Install over existing app (or uninstall first)
4. Re-enable notification access if needed

## 🎓 Development

### Building from Source
See [BUILD_INSTRUCTIONS.md](BUILD_INSTRUCTIONS.md)

### Testing
```bash
# Install debug build
./gradlew installDebug

# View logs
adb logcat | grep GPayListener

# Test notification manually (if you have test app)
adb shell am broadcast -a com.test.notification
```

### Modifying

**Change server URL default:**
Edit `GPayNotificationListener.java` line ~11

**Change UI:**
Edit `app/src/main/res/layout/activity_main.xml`

**Change app name:**
Edit `app/src/main/res/values/strings.xml`

## 📱 Compatibility

### Tested On:
- ✅ Android 13 (Tiramisu)
- ✅ Android 12 (Snow Cone)
- ✅ Android 11 (Red Velvet Cake)
- ✅ Android 10 (Quince Tart)

### Should Work On:
- Android 9 (Pie)
- Android 8 (Oreo)
- Android 7 (Nougat)
- Android 6 (Marshmallow)

## 🌟 Tips

1. **Keep app updated:** Check for latest version regularly
2. **Test regularly:** Send test payments to ensure it's working
3. **Monitor logs:** Use `adb logcat` to debug issues
4. **Battery:** Disable optimization for reliable operation
5. **Backup:** Keep your keystore file safe (for release builds)

## 📞 Support

**App not working?**
1. Check BUILD_INSTRUCTIONS.md
2. Check Troubleshooting section above
3. Verify all permissions are granted
4. Check logcat for errors

**Build issues?**
1. See BUILD_INSTRUCTIONS.md
2. Update Android Studio
3. Sync Gradle files
4. Clean and rebuild project

## 🎉 Success Checklist

- [ ] APK built successfully
- [ ] App installed on phone
- [ ] Notification access enabled
- [ ] Server URL configured
- [ ] Service shows as "Active"
- [ ] Test payment notification captured
- [ ] Webhook receives data
- [ ] Alert shows on stream

## 📝 License

MIT License - Free to use and modify

---

**Ready to build?** Follow [BUILD_INSTRUCTIONS.md](BUILD_INSTRUCTIONS.md)

**Need the full system?** Go back to main project folder for server and overlay setup.

**Happy Streaming! 🎮📺💰**
