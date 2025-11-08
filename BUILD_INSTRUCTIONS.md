# 🔨 Building GPay Stream Alerts Android App

Complete guide to build the Android APK from source.

## 📋 Prerequisites

### Required Software

1. **Android Studio** (Recommended - Easiest Method)
   - Download: https://developer.android.com/studio
   - Version: Android Studio Flamingo or newer

2. **Java Development Kit (JDK)**
   - JDK 17 or newer
   - Usually included with Android Studio
   - Standalone: https://adoptium.net/

3. **Android SDK**
   - Automatically installed with Android Studio
   - Required SDK version: 34 (Android 14)

---

## 🚀 Method 1: Build with Android Studio (Easiest)

### Step 1: Install Android Studio

1. Download Android Studio from: https://developer.android.com/studio
2. Run the installer
3. Follow the setup wizard
4. Install Android SDK (default options are fine)

### Step 2: Open the Project

1. Launch Android Studio
2. Click **"Open an Existing Project"**
3. Navigate to and select the `GPay-Stream-Alerts-Android` folder
4. Click **"OK"**

### Step 3: Wait for Gradle Sync

- Android Studio will automatically sync Gradle dependencies
- This may take 2-5 minutes on first build
- Wait for "Gradle sync finished" message at the bottom

**If you see errors:**
- Click **"File"** → **"Sync Project with Gradle Files"**
- Or click **"Build"** → **"Clean Project"** then **"Build"** → **"Rebuild Project"**

### Step 4: Configure Webhook URL

1. Open `app/src/main/java/com/streamalerts/gpaywatcher/GPayNotificationListener.java`
2. Find line ~11:
   ```java
   private static final String WEBHOOK_URL = "http://YOUR_SERVER_IP:3000/payment";
   ```
3. Replace `YOUR_SERVER_IP` with your actual server IP
   - Example: `"http://192.168.1.100:3000/payment"`
4. Save the file (Ctrl+S / Cmd+S)

### Step 5: Build the APK

#### Option A: Build Debug APK (For Testing)
1. Click **"Build"** menu → **"Build Bundle(s) / APK(s)"** → **"Build APK(s)"**
2. Wait for build to complete (1-3 minutes)
3. Click **"locate"** in the notification at bottom-right
4. APK location: `app/build/outputs/apk/debug/app-debug.apk`

#### Option B: Build Release APK (For Production)
1. Click **"Build"** menu → **"Generate Signed Bundle / APK"**
2. Select **"APK"** → **"Next"**
3. **Create a new keystore** (first time only):
   - Click **"Create new..."**
   - Choose location and name (e.g., `gpay-stream-alerts.jks`)
   - Set passwords (remember these!)
   - Fill in certificate details
   - Click **"OK"**
4. Click **"Next"** → Select **"release"** → **"Finish"**
5. APK location: `app/build/outputs/apk/release/app-release.apk`

### Step 6: Install APK on Your Phone

1. Transfer the APK to your Android device:
   - USB cable
   - Google Drive
   - Email it to yourself
   - ADB (see below)

2. On your phone:
   - Enable **"Install from Unknown Sources"** in Settings
   - Tap the APK file to install

---

## 🖥️ Method 2: Build via Command Line

### For Windows:

```cmd
cd GPay-Stream-Alerts-Android

REM Clean build
gradlew.bat clean

REM Build debug APK
gradlew.bat assembleDebug

REM Build release APK (unsigned)
gradlew.bat assembleRelease
```

### For Mac/Linux:

```bash
cd GPay-Stream-Alerts-Android

# Clean build
./gradlew clean

# Build debug APK
./gradlew assembleDebug

# Build release APK (unsigned)
./gradlew assembleRelease
```

**Output locations:**
- Debug: `app/build/outputs/apk/debug/app-debug.apk`
- Release: `app/build/outputs/apk/release/app-release.apk`

---

## 📱 Installing APK on Android Device

### Method 1: USB Installation with ADB

1. **Enable Developer Options** on your Android device:
   - Go to **Settings** → **About Phone**
   - Tap **"Build Number"** 7 times
   - Go back to **Settings** → **Developer Options**
   - Enable **"USB Debugging"**

2. **Connect device** to computer via USB

3. **Install APK:**
   ```bash
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```

### Method 2: Manual Transfer

1. Copy APK to phone via USB, Google Drive, or email
2. On phone, go to **Settings** → **Security**
3. Enable **"Install from Unknown Sources"**
4. Use file manager to locate and tap the APK
5. Tap **"Install"**

---

## ⚙️ Configuration After Installation

### Step 1: Grant Notification Access

1. Open **Settings** on your Android device
2. Go to **Apps & Notifications** → **Special App Access**
3. Select **"Notification Access"**
4. Find **"GPay Stream Alerts"** and toggle it ON
5. Confirm the security warning

### Step 2: Configure Server URL

1. Open **GPay Stream Alerts** app
2. In the **Server Configuration** section:
   - Enter your webhook URL: `http://YOUR_IP:3000/payment`
   - Example: `http://192.168.1.100:3000/payment`
3. Tap **"Save Configuration"**

### Step 3: Enable the Service

1. In the app, toggle **"Enable Notification Listener"** switch to ON
2. You'll be taken to Notification Access settings
3. Enable the permission
4. Return to the app
5. Status should show: **"✅ Service Active"**

---

## 🧪 Testing the App

### Test 1: Check Service Status
- Open the app
- Status should show **"✅ Service Active"**
- If not, toggle the switch again

### Test 2: Verify Notification Capture
1. Send yourself a test payment via GPay (₹1)
2. Check your server logs for incoming webhook
3. Should see POST request with payment data

### Test 3: Check Logcat (Developers)
```bash
adb logcat | grep GPayListener
```
You should see log messages when GPay notifications arrive.

---

## 🐛 Troubleshooting Build Issues

### Issue: "Gradle sync failed"

**Solution:**
1. Click **"File"** → **"Invalidate Caches"** → **"Invalidate and Restart"**
2. Wait for Android Studio to restart
3. Try sync again

### Issue: "SDK not found"

**Solution:**
1. Click **"Tools"** → **"SDK Manager"**
2. Install **Android SDK Platform 34**
3. Install **Android SDK Build-Tools**
4. Click **"Apply"** and wait for installation

### Issue: "Java version mismatch"

**Solution:**
1. Click **"File"** → **"Project Structure"**
2. Under **"SDK Location"**, verify JDK location
3. Download JDK 17 if needed: https://adoptium.net/

### Issue: "Build failed with errors"

**Solution:**
1. Check **"Build"** tab at bottom of Android Studio
2. Read error messages carefully
3. Try **"Build"** → **"Clean Project"**
4. Then **"Build"** → **"Rebuild Project"**

### Issue: "APK not installing on phone"

**Solution:**
1. Uninstall previous version if any
2. Enable **"Install from Unknown Sources"**
3. Check if phone has enough storage
4. Try debug APK instead of release

---

## 📝 Build Variants

### Debug APK
- **Purpose:** Testing and development
- **Signature:** Debug certificate (auto-generated)
- **Size:** Larger (includes debug symbols)
- **ProGuard:** Disabled
- **Installation:** Easier (no signing required)

### Release APK
- **Purpose:** Production/distribution
- **Signature:** Your keystore (required)
- **Size:** Smaller (optimized)
- **ProGuard:** Enabled (code obfuscation)
- **Installation:** Requires proper signing

---

## 🔐 Signing Your APK (Release Only)

### Create Keystore (First Time)

```bash
keytool -genkey -v -keystore gpay-stream-alerts.jks -keyalg RSA -keysize 2048 -validity 10000 -alias gpay-alerts-key
```

Answer the prompts and remember your passwords!

### Sign APK Manually

```bash
# Build unsigned APK first
./gradlew assembleRelease

# Sign it
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore gpay-stream-alerts.jks app/build/outputs/apk/release/app-release-unsigned.apk gpay-alerts-key

# Zipalign (optimize)
zipalign -v 4 app/build/outputs/apk/release/app-release-unsigned.apk app-release-signed.apk
```

---

## 📦 APK Size Optimization

Your APK will be approximately:
- **Debug:** 3-5 MB
- **Release:** 2-3 MB

To reduce size further:
1. Enable ProGuard (already enabled in release builds)
2. Remove unused resources
3. Use vector drawables instead of PNGs

---

## 🔄 Updating the App

When you make changes:

1. Increment version in `app/build.gradle`:
   ```gradle
   versionCode 2  // increment by 1
   versionName "1.1"  // update version string
   ```

2. Build new APK

3. Uninstall old version from phone (or install over it)

4. Install new APK

---

## 📊 Build Verification

After building, verify your APK:

### Check APK Size
```bash
ls -lh app/build/outputs/apk/debug/app-debug.apk
```
Should be 2-5 MB

### Inspect APK Contents
```bash
unzip -l app/build/outputs/apk/debug/app-debug.apk
```

### Check Permissions
```bash
aapt dump badging app/build/outputs/apk/debug/app-debug.apk | grep permission
```
Should show:
- android.permission.INTERNET
- android.permission.ACCESS_NETWORK_STATE

---

## 🌟 Quick Reference Commands

```bash
# Clean project
./gradlew clean

# Build debug APK
./gradlew assembleDebug

# Build release APK
./gradlew assembleRelease

# Install debug APK via ADB
adb install -r app/build/outputs/apk/debug/app-debug.apk

# View app logs
adb logcat | grep GPayListener

# Check connected devices
adb devices

# Uninstall app
adb uninstall com.streamalerts.gpaywatcher
```

---

## 🎯 Next Steps After Building

1. ✅ Install APK on your Android device
2. ✅ Grant notification access permission
3. ✅ Configure server URL in the app
4. ✅ Enable notification listener service
5. ✅ Test with a real GPay payment (₹1)
6. ✅ Check if webhook receives the payment data
7. ✅ Verify alert appears on your stream overlay

---

## 📞 Getting Help

**Common Resources:**
- Android Studio Issues: https://developer.android.com/studio/intro
- Gradle Documentation: https://gradle.org/guides/
- ADB Commands: https://developer.android.com/studio/command-line/adb

**If Build Fails:**
1. Read error message carefully
2. Check Troubleshooting section above
3. Google the specific error message
4. Check Android Studio logs

---

## ✨ Success!

Once you have the APK installed and configured, you're ready to start receiving payment notifications on your live stream!

**Remember:**
- Keep your keystore file safe (for release builds)
- Test thoroughly before going live
- Check logs if notifications aren't working
- Ensure your server is running and accessible

**Happy Streaming! 🎮📺💰**
