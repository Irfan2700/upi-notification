# 📊 System Architecture

## Visual Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    GPay Stream Alerts System                     │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
│   USER RECEIVES  │        │  ANDROID DEVICE  │        │  YOUR COMPUTER   │
│   GPay PAYMENT   │───────▶│  (Notification   │───────▶│  (Webhook        │
│     ₹100         │        │   Listener)      │        │   Server)        │
└──────────────────┘        └──────────────────┘        └──────────────────┘
                                     │                            │
                                     │                            │
                                     ▼                            ▼
                            [Captures GPay         [Receives HTTP POST]
                             Notification]          [Broadcasts via
                                                      WebSocket]
                                     │                            │
                                     │                            │
                                     ▼                            ▼
                            ┌──────────────────┐        ┌──────────────────┐
                            │   Parses Data:   │        │  OBS/Streamlabs  │
                            │   - Amount       │        │  Browser Source  │
                            │   - Sender Name  │        │  (Overlay)       │
                            └──────────────────┘        └──────────────────┘
                                     │                            │
                                     │                            │
                                     └────────────────────────────┘
                                                  │
                                                  ▼
                                        ┌──────────────────┐
                                        │ LIVE STREAM WITH │
                                        │ PAYMENT ALERT!   │
                                        │      🎉💰       │
                                        └──────────────────┘
```

## Data Flow Details

```
Step 1: Payment Received
─────────────────────────
┌─────────────────────┐
│ Someone sends you   │
│ ₹100 via GPay      │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ GPay App shows      │
│ notification        │
└─────────────────────┘


Step 2: Notification Capture
─────────────────────────────
┌─────────────────────┐
│ Android System      │
│ broadcasts          │
│ notification        │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ GPayNotification    │
│ Listener intercepts │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Parses text:        │
│ "Received ₹100     │
│  from Rajesh Kumar" │
└─────────────────────┘


Step 3: Send to Server
──────────────────────
┌─────────────────────┐
│ Creates JSON:       │
│ {                   │
│   amount: "100",    │
│   sender: "Rajesh", │
│   timestamp: ...    │
│ }                   │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ HTTP POST to:       │
│ http://server:3000  │
│ /payment            │
└─────────────────────┘


Step 4: Server Processing
─────────────────────────
┌─────────────────────┐
│ Server receives     │
│ POST request        │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Validates data      │
│ (amount, sender)    │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Broadcasts via      │
│ WebSocket to all    │
│ connected overlays  │
└─────────────────────┘


Step 5: Overlay Display
───────────────────────
┌─────────────────────┐
│ Overlay (in OBS)    │
│ receives WebSocket  │
│ message             │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Creates animated    │
│ alert element       │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Shows on stream:    │
│ ┌───────────────┐  │
│ │ 💰 Payment!   │  │
│ │               │  │
│ │ ₹100          │  │
│ │ from Rajesh   │  │
│ │               │  │
│ │ Thank you! 🙏│  │
│ └───────────────┘  │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Plays sound +       │
│ shows confetti      │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Removes after       │
│ 7 seconds           │
└─────────────────────┘
```

## Network Communication

```
┌──────────────────────────────────────────────────────────┐
│                    Network Layer                          │
└──────────────────────────────────────────────────────────┘

Android Device (192.168.1.50)
    │
    │ HTTP POST
    │ Port: 3000
    │
    ▼
┌───────────────────┐
│   Your Computer   │ 
│  (192.168.1.100)  │
│                   │
│  ┌─────────────┐  │
│  │   Node.js   │  │
│  │   Server    │  │
│  └─────────────┘  │
│       │           │
│       │ WebSocket │
│       │ Port: 8080│
│       │           │
│       ▼           │
│  ┌─────────────┐  │
│  │     OBS     │  │
│  │   Browser   │  │
│  │   Source    │  │
│  └─────────────┘  │
│                   │
│  ┌─────────────┐  │
│  │  LIVE       │  │
│  │  STREAM     │  │
│  └─────────────┘  │
└───────────────────┘
```

## Component Interactions

```
┌─────────────────────────────────────────────────────────────┐
│                      Components                              │
└─────────────────────────────────────────────────────────────┘

1. GPayNotificationListener.java
   ├─ Extends: NotificationListenerService
   ├─ Listens to: com.google.android.apps.nbu.paisa.user
   ├─ Methods:
   │  ├─ onNotificationPosted() - Captures notifications
   │  ├─ parsePaymentNotification() - Extracts data
   │  └─ sendToWebhook() - HTTP POST to server
   └─ Runs in: Background (always active)

2. server.js (Node.js)
   ├─ Express Server (Port 3000)
   │  ├─ POST /payment - Receives notifications
   │  ├─ POST /test-payment - Testing endpoint
   │  ├─ GET /health - Health check
   │  └─ GET /overlay - Serves HTML
   │
   └─ WebSocket Server (Port 8080)
      ├─ Maintains connections with overlays
      ├─ Broadcasts payment data
      └─ Auto-reconnect support

3. overlay.html
   ├─ WebSocket Client
   │  ├─ Connects to: ws://server:8080
   │  └─ Listens for payment messages
   │
   ├─ Alert Renderer
   │  ├─ Creates animated alerts
   │  ├─ Plays sound
   │  └─ Shows confetti
   │
   └─ Auto Management
      ├─ Auto-reconnect on disconnect
      ├─ Queue management
      └─ Alert lifecycle (7 seconds)
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    Tech Stack Overview                       │
└─────────────────────────────────────────────────────────────┘

Backend (Server)
├─ Runtime: Node.js 14+
├─ Framework: Express.js
├─ WebSocket: ws library
├─ CORS: cors package
└─ Protocol: HTTP + WebSocket

Frontend (Overlay)
├─ HTML5
├─ CSS3
│  ├─ Animations
│  ├─ Gradients
│  └─ Flexbox
├─ JavaScript ES6+
│  ├─ WebSocket API
│  ├─ Web Audio API
│  └─ DOM Manipulation
└─ No frameworks (vanilla JS)

Mobile (Android)
├─ Language: Java
├─ SDK: Android 23+ (Marshmallow+)
├─ Services:
│  ├─ NotificationListenerService
│  └─ SharedPreferences
├─ UI: Material Design
└─ Network: HttpURLConnection
```

## Deployment Options

```
┌─────────────────────────────────────────────────────────────┐
│                   Deployment Scenarios                       │
└─────────────────────────────────────────────────────────────┘

Option 1: Local Network (Recommended for beginners)
────────────────────────────────────────────────────
┌──────────┐     ┌──────────┐     ┌──────────┐
│ Android  │────▶│ Computer │────▶│   OBS    │
│ (WiFi)   │     │ (Server) │     │ (Stream) │
└──────────┘     └──────────┘     └──────────┘
   Same WiFi Network (192.168.1.x)


Option 2: Cloud Server (Advanced)
──────────────────────────────────
┌──────────┐     ┌──────────┐     ┌──────────┐
│ Android  │────▶│  Cloud   │────▶│   OBS    │
│ (4G/5G)  │     │ (Heroku) │     │ (Stream) │
└──────────┘     └──────────┘     └──────────┘
      Internet          |        Local/Remote
                   Public URL


Option 3: Hybrid (Best of both)
────────────────────────────────
┌──────────┐     ┌──────────┐     ┌──────────┐
│ Android  │────▶│ Cloud +  │────▶│   OBS    │
│ (Mobile) │     │ Fallback │     │ (Stream) │
└──────────┘     └──────────┘     └──────────┘
                 Try local first,
                 fallback to cloud
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    Security Model                            │
└─────────────────────────────────────────────────────────────┘

Current (Basic)
───────────────
Android → HTTP → Server → WebSocket → Overlay
            │                 │
            └─────────────────┘
          No Authentication


Production (Recommended)
────────────────────────
Android → HTTPS → Server → WSS → Overlay
           │        │       │
     [API Key] [Validate] [Auth]
           │        │       │
      Rate Limit  Logging  Token


Layers:
├─ Transport: HTTPS/WSS (encrypted)
├─ Authentication: API keys
├─ Authorization: Token validation
├─ Rate Limiting: Prevent abuse
└─ Logging: Audit trail
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Error Recovery                            │
└─────────────────────────────────────────────────────────────┘

Scenario 1: Network Disconnection
──────────────────────────────────
Overlay loses connection
         │
         ▼
WebSocket.onclose triggered
         │
         ▼
Wait 3 seconds
         │
         ▼
Attempt reconnection
         │
    ┌────┴────┐
    ▼         ▼
 Success   Failure
    │         │
    │         └──▶ Retry
    │
    └──▶ Resume normal operation


Scenario 2: Server Down
────────────────────────
Android sends POST
         │
         ▼
Connection timeout
         │
         ▼
Log error (won't retry)
         │
         ▼
Wait for next payment


Scenario 3: Invalid Data
─────────────────────────
Server receives POST
         │
         ▼
Validate: amount && sender
         │
    ┌────┴────┐
    ▼         ▼
  Valid   Invalid
    │         │
    │         └──▶ Return 400 error
    │              (Don't broadcast)
    │
    └──▶ Broadcast to overlays
```

---

**Understanding this architecture will help you:**
- Debug issues more effectively
- Customize components
- Add new features
- Deploy to production
- Scale the system
