const express = require('express');
const cors = require('cors');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Load configuration
let config = JSON.parse(fs.readFileSync('config.json', 'utf8'));

// Store connected clients
const clients = new Set();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        connectedClients: clients.size,
        timestamp: Date.now()
    });
});

app.get('/config', (req, res) => {
    res.json(config);
});

app.post('/settings', express.json(), (req, res) => {
    const newConfig = req.body;
    config = { ...config, ...newConfig };
    fs.writeFileSync('config.json', JSON.stringify(config, null, 2));
    res.json({ success: true, message: 'Settings updated successfully' });
});

app.post('/payment', (req, res) => {
    const { amount, sender, message, timestamp } = req.body;

    console.log('Payment received:', { amount, sender, message, timestamp });

    // Validate data
    if (!amount || !sender) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Broadcast to all connected overlays
    const paymentData = {
        amount: parseFloat(amount),
        sender: sender,
        message: message,
        timestamp: timestamp || Date.now(),
        type: 'payment'
    };

    broadcastPayment(paymentData);

    res.json({ success: true, message: 'Payment notification sent' });
});

app.post('/test-payment', (req, res) => {
    const testPayment = {
        amount: req.body.amount || 100,
        sender: req.body.sender || 'Test User',
        timestamp: Date.now(),
        type: 'payment'
    };

    broadcastPayment(testPayment);
    res.json({ success: true, message: 'Test payment sent' });
});

app.post('/shutdown', (req, res) => {
    res.json({ message: 'Server shutting down...' });
    setTimeout(() => process.exit(0), 1000);
});

// Legacy routes
app.get('/settings', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'settings.html'));
});

// Streaming overlay endpoint for OBS/Streamlabs
app.get('/overlay', (req, res) => {
    // Load current config
    let config;
    try {
        config = JSON.parse(fs.readFileSync('config.json', 'utf8'));
    } catch (error) {
        config = {
            websocketUrl: 'ws://localhost:8080',
            alertDuration: 7000,
            soundEnabled: true,
            confettiEnabled: true,
            thankYouMessage: 'Thank you for your support! 🙏'
        };
    }

    // Generate dynamic overlay HTML with current settings
    const overlayHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=1920, height=1080">
    <title>UPI Payment Overlay</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            background: transparent;
            overflow: hidden;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        #alert-container {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 450px;
            z-index: 9999;
        }

        .payment-alert {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 15px;
            padding: 25px;
            margin-bottom: 15px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            position: relative;
            overflow: hidden;
            max-width: 450px;
            width: 90%;
            animation: slideIn 0.5s ease-out;
            transform: scale(1);
            opacity: 1;
        }

        .payment-alert::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
            animation: shimmer 2s infinite;
        }

        @keyframes slideIn {
            from {
                transform: scale(0.8);
                opacity: 0;
            }
            to {
                transform: scale(1);
                opacity: 1;
            }
        }

        @keyframes slideOut {
            to {
                transform: scale(0.8);
                opacity: 0;
            }
        }

        @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }

        .alert-header {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
            position: relative;
            z-index: 1;
        }

        .upi-icon {
            width: 50px;
            height: 50px;
            background: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 15px;
            font-size: 28px;
        }

        .alert-title {
            font-size: 18px;
            color: white;
            font-weight: 600;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .alert-content {
            position: relative;
            z-index: 1;
        }

        .amount {
            font-size: 48px;
            font-weight: bold;
            color: #fff;
            text-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
            margin-bottom: 10px;
            letter-spacing: 1px;
            text-align: center;
        }

        .sender-label {
            font-size: 14px;
            color: rgba(255, 255, 255, 0.7);
            text-transform: uppercase;
            letter-spacing: 1px;
            text-align: center;
        }

        .sender {
            font-size: 20px;
            color: rgba(255, 255, 255, 0.95);
            margin-bottom: 8px;
            text-align: center;
        }

        .message {
            font-size: 16px;
            color: rgba(255, 255, 255, 0.85);
            margin-bottom: 8px;
            font-style: italic;
            text-align: center;
        }

        .thank-you {
            margin-top: 12px;
            font-size: 16px;
            color: rgba(255, 255, 255, 0.9);
            font-style: italic;
            text-align: center;
        }

        .confetti {
            position: fixed;
            width: 10px;
            height: 10px;
            background: #f0f;
            position: absolute;
            animation: confetti-fall 3s linear;
            z-index: 10000;
        }

        @keyframes confetti-fall {
            to {
                transform: translateY(100vh) rotate(360deg);
                opacity: 0;
            }
        }

        .sound-wave {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
            position: absolute;
            top: 15px;
            right: 15px;
        }

        .sound-bar {
            width: 3px;
            height: 20px;
            background: rgba(255, 255, 255, 0.6);
            border-radius: 3px;
            animation: wave 0.8s ease-in-out infinite;
        }

        .sound-bar:nth-child(2) { animation-delay: 0.1s; }
        .sound-bar:nth-child(3) { animation-delay: 0.2s; }
        .sound-bar:nth-child(4) { animation-delay: 0.3s; }

        @keyframes wave {
            0%, 100% { height: 10px; }
            50% { height: 25px; }
        }
    </style>
</head>
<body>
    <div id="alert-container"></div>

    <script>
        const config = ${JSON.stringify(config)};

        let ws;
        let reconnectInterval;

        function connectWebSocket() {
            try {
                ws = new WebSocket(config.websocketUrl);

                ws.onopen = () => {
                    console.log('✅ Connected to payment server');
                    clearInterval(reconnectInterval);
                };

                ws.onmessage = (event) => {
                    try {
                        const payment = JSON.parse(event.data);
                        showPaymentAlert(payment);
                    } catch (error) {
                        console.error('Error parsing payment data:', error);
                    }
                };

                ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                };

                ws.onclose = () => {
                    console.log('❌ Disconnected from payment server. Reconnecting...');
                    reconnectInterval = setInterval(() => {
                        connectWebSocket();
                    }, 3000);
                };
            } catch (error) {
                console.error('Connection error:', error);
            }
        }

        function showPaymentAlert(payment) {
            const container = document.getElementById('alert-container');

            const alert = document.createElement('div');
            alert.className = 'payment-alert';

            const messageHtml = payment.message ? '<div class="message">' + payment.message + '</div>' : '';

            alert.innerHTML =
                '<div class="sound-wave">' +
                    '<div class="sound-bar"></div>' +
                    '<div class="sound-bar"></div>' +
                    '<div class="sound-bar"></div>' +
                    '<div class="sound-bar"></div>' +
                '</div>' +
                '<div class="alert-header">' +
                    '<div class="upi-icon">💰</div>' +
                    '<div class="alert-title">UPI Payment Received!</div>' +
                '</div>' +
                '<div class="alert-content">' +
                    '<div class="amount">₹' + payment.amount + '</div>' +
                    '<div class="sender-label">From</div>' +
                    '<div class="sender">' + payment.sender + '</div>' +
                    messageHtml +
                    '<div class="thank-you">' + (config.thankYouMessage || 'Thank you for your support! 🙏') + '</div>' +
                '</div>';

            container.appendChild(alert);

            if (config.soundEnabled) {
                playAlertSound();
            }

            if (config.confettiEnabled) {
                createConfetti();
            }

            setTimeout(() => {
                alert.style.animation = 'slideOut 0.5s ease-in forwards';
                setTimeout(() => {
                    alert.remove();
                }, 500);
            }, config.alertDuration);
        }

        function playAlertSound() {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        }

        function createConfetti() {
            const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa07a', '#98d8c8', '#f7dc6f', '#bb8fce'];
            const confettiCount = 50;

            for (let i = 0; i < confettiCount; i++) {
                setTimeout(() => {
                    const confetti = document.createElement('div');
                    confetti.className = 'confetti';
                    confetti.style.left = Math.random() * window.innerWidth + 'px';
                    confetti.style.top = '-10px';
                    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
                    confetti.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';

                    document.body.appendChild(confetti);

                    setTimeout(() => confetti.remove(), 3000);
                }, i * 30);
            }
        }

        connectWebSocket();
    </script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.send(overlayHtml);
});

// Serve Angular static files from root
app.use(express.static(path.join(__dirname, 'angular-app', 'dist', 'angular-app', 'browser')));

// Serve Angular app for all other routes (SPA fallback)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'angular-app', 'dist', 'angular-app', 'browser', 'index.html'));
});



// Serve dashboard
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Serve Angular static files for /app routes (if needed)
app.use('/app', express.static('server-dev-build'));

// Serve Angular app for /app routes (if needed)
app.get('/app', (req, res) => {
    res.sendFile(path.join(__dirname, 'server-dev-build', 'index.html'));
});

app.get('/app/*', (req, res) => {
    res.sendFile(path.join(__dirname, 'server-dev-build', 'index.html'));
});

// Serve static files from public
app.use(express.static('public'));

// Function to broadcast payment to all connected clients
function broadcastPayment(paymentData) {
    const message = JSON.stringify(paymentData);
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
    console.log(`Broadcasted payment to ${clients.size} clients:`, paymentData);
}

// Create WebSocket server after HTTP server
const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
    console.log('New overlay client connected');
    clients.add(ws);

    ws.on('close', () => {
        console.log('Overlay client disconnected');
        clients.delete(ws);
    });

    ws.on('error', (error) => {
        console.error('WebSocket client error:', error);
        clients.delete(ws);
    });
});

wss.on('error', (error) => {
    console.error('WebSocket server error:', error);
});

app.listen(PORT, () => {
    console.log(`✅ HTTP Server running on http://localhost:${PORT}`);
    console.log(`✅ WebSocket Server running on ws://localhost:8080`);
    console.log(`\nEndpoints:`);
    console.log(`- POST http://localhost:${PORT}/payment - Receive payment notifications`);
    console.log(`- POST http://localhost:${PORT}/test-payment - Send test payment`);
    console.log(`- GET  http://localhost:${PORT}/ - Angular Dashboard`);
    console.log(`- GET  http://localhost:${PORT}/overlay - Streaming overlay (for OBS/Streamlabs)`);
    console.log(`- GET  http://localhost:${PORT}/overlay-config - Overlay configuration (Angular app)`);
    console.log(`- GET  http://localhost:${PORT}/settings - Settings page`);
    console.log(`- GET  http://localhost:${PORT}/health - Health check`);
});
