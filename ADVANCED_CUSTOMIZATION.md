# 🎨 Advanced Customization Examples

Ready-to-use code snippets to enhance your GPay Stream Alerts.

## 📊 1. Tiered Alert Styling (Based on Amount)

Show different alert styles based on donation amount.

### overlay.html - Add after line 198:

```javascript
function showPaymentAlert(payment) {
    const container = document.getElementById('alert-container');
    const alert = document.createElement('div');
    
    // Determine tier based on amount
    let tier = 'bronze';
    let emoji = '💰';
    let gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    
    if (payment.amount >= 1000) {
        tier = 'platinum';
        emoji = '💎';
        gradient = 'linear-gradient(135deg, #E0E0E0 0%, #FFFFFF 50%, #E0E0E0 100%)';
    } else if (payment.amount >= 500) {
        tier = 'gold';
        emoji = '🏆';
        gradient = 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)';
    } else if (payment.amount >= 100) {
        tier = 'silver';
        emoji = '🌟';
        gradient = 'linear-gradient(135deg, #C0C0C0 0%, #E0E0E0 100%)';
    }
    
    alert.className = `payment-alert ${tier}-tier`;
    alert.style.background = gradient;
    
    alert.innerHTML = `
        <div class="alert-header">
            <div class="upi-icon">${emoji}</div>
            <div class="alert-title">${tier.toUpperCase()} DONATION!</div>
        </div>
        <div class="alert-content">
            <div class="amount">₹${payment.amount}</div>
            <div class="sender-label">From</div>
            <div class="sender">${payment.sender}</div>
            <div class="thank-you">Thank you for your ${tier} support! 🙏</div>
        </div>
    `;
    
    container.appendChild(alert);
    
    // Play different sounds for different tiers
    playTierSound(tier);
    
    // More confetti for higher tiers
    createConfetti(tier === 'platinum' ? 150 : tier === 'gold' ? 100 : 50);
    
    // Remove after duration
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.5s ease-in forwards';
        setTimeout(() => alert.remove(), 500);
    }, config.alertDuration);
}

function playTierSound(tier) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Different frequencies for different tiers
    const frequencies = {
        bronze: 600,
        silver: 750,
        gold: 900,
        platinum: 1200
    };
    
    oscillator.frequency.value = frequencies[tier];
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}
```

---

## 🎯 2. Goal Tracker Overlay

Display a donation goal progress bar.

### Create new file: public/goal-tracker.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Goal Tracker</title>
    <style>
        body {
            background: transparent;
            margin: 0;
            padding: 20px;
            font-family: 'Segoe UI', Arial, sans-serif;
        }
        
        .goal-container {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 15px;
            padding: 20px;
            width: 400px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        .goal-header {
            color: white;
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 15px;
            text-align: center;
        }
        
        .progress-bar {
            background: rgba(255, 255, 255, 0.3);
            border-radius: 20px;
            height: 30px;
            overflow: hidden;
            margin-bottom: 10px;
        }
        
        .progress-fill {
            background: linear-gradient(90deg, #4CAF50 0%, #8BC34A 100%);
            height: 100%;
            width: 0%;
            transition: width 1s ease-in-out;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
        }
        
        .goal-info {
            display: flex;
            justify-content: space-between;
            color: white;
            font-size: 16px;
        }
        
        .latest-donation {
            margin-top: 15px;
            padding-top: 15px;
            border-top: 2px solid rgba(255, 255, 255, 0.3);
            color: white;
            text-align: center;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="goal-container">
        <div class="goal-header">🎯 DONATION GOAL</div>
        <div class="progress-bar">
            <div class="progress-fill" id="progressFill">0%</div>
        </div>
        <div class="goal-info">
            <span>₹<span id="currentAmount">0</span></span>
            <span>Goal: ₹<span id="goalAmount">5000</span></span>
        </div>
        <div class="latest-donation" id="latestDonation">
            Waiting for donations...
        </div>
    </div>

    <script>
        const GOAL_AMOUNT = 5000; // Change this to your goal
        let currentTotal = 0;
        
        const ws = new WebSocket('ws://localhost:8080');
        
        ws.onmessage = (event) => {
            const payment = JSON.parse(event.data);
            updateGoal(payment);
        };
        
        function updateGoal(payment) {
            currentTotal += parseFloat(payment.amount);
            const percentage = Math.min((currentTotal / GOAL_AMOUNT) * 100, 100);
            
            document.getElementById('currentAmount').textContent = currentTotal.toFixed(0);
            document.getElementById('progressFill').style.width = percentage + '%';
            document.getElementById('progressFill').textContent = percentage.toFixed(1) + '%';
            
            document.getElementById('latestDonation').innerHTML = 
                `Latest: <strong>₹${payment.amount}</strong> from <strong>${payment.sender}</strong>`;
            
            // Celebration when goal reached
            if (percentage >= 100) {
                celebrate();
            }
        }
        
        function celebrate() {
            const container = document.querySelector('.goal-container');
            container.style.animation = 'pulse 0.5s ease-in-out 3';
            document.querySelector('.goal-header').textContent = '🎉 GOAL REACHED! 🎉';
        }
        
        // Load saved progress from localStorage
        const saved = localStorage.getItem('donationTotal');
        if (saved) {
            currentTotal = parseFloat(saved);
            updateGoal({amount: 0, sender: ''});
        }
        
        // Save progress
        setInterval(() => {
            localStorage.setItem('donationTotal', currentTotal);
        }, 5000);
    </script>
</body>
</html>
```

**Add to OBS:** Use URL `http://YOUR_IP:3000/goal-tracker.html`

---

## 🔊 3. Text-to-Speech Announcements

Announce donations with voice.

### overlay.html - Add this function:

```javascript
function announceDonation(payment) {
    if (!window.speechSynthesis) {
        console.log('Text-to-speech not supported');
        return;
    }
    
    // Cancel any ongoing speech
    speechSynthesis.cancel();
    
    let message = '';
    const amount = parseFloat(payment.amount);
    
    // Custom messages based on amount
    if (amount >= 1000) {
        message = `Wow! Mega donation of ${amount} rupees from ${payment.sender}! Thank you so much!`;
    } else if (amount >= 500) {
        message = `Amazing! ${payment.sender} just donated ${amount} rupees!`;
    } else if (amount >= 100) {
        message = `Thank you ${payment.sender} for ${amount} rupees!`;
    } else {
        message = `${payment.sender} donated ${amount} rupees. Thank you!`;
    }
    
    const utterance = new SpeechSynthesisUtterance(message);
    
    // Voice settings
    utterance.rate = 1.0;  // Speed (0.1 to 10)
    utterance.pitch = 1.0; // Pitch (0 to 2)
    utterance.volume = 0.8; // Volume (0 to 1)
    
    // Use specific voice if available
    const voices = speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en-IN')) || 
                        voices.find(v => v.lang.startsWith('en-'));
    if (englishVoice) {
        utterance.voice = englishVoice;
    }
    
    speechSynthesis.speak(utterance);
}

// Call this in showPaymentAlert function
function showPaymentAlert(payment) {
    // ... existing code ...
    
    // Add TTS announcement
    announceDonation(payment);
    
    // ... rest of code ...
}
```

---

## 📊 4. Top Donors Leaderboard

Show top donors on stream.

### Create new file: public/leaderboard.html

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Top Donors</title>
    <style>
        body {
            background: transparent;
            margin: 0;
            padding: 20px;
            font-family: 'Segoe UI', Arial, sans-serif;
        }
        
        .leaderboard {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 15px;
            padding: 20px;
            width: 350px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        .leaderboard-title {
            color: white;
            font-size: 24px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .donor {
            background: rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            padding: 12px;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            transition: transform 0.3s;
        }
        
        .donor:hover {
            transform: scale(1.05);
        }
        
        .donor-rank {
            font-size: 24px;
            font-weight: bold;
            color: white;
            width: 40px;
        }
        
        .donor-info {
            flex: 1;
            color: white;
        }
        
        .donor-name {
            font-size: 16px;
            font-weight: bold;
        }
        
        .donor-amount {
            font-size: 20px;
            font-weight: bold;
            color: #FFD700;
        }
        
        .medal {
            font-size: 30px;
        }
    </style>
</head>
<body>
    <div class="leaderboard">
        <div class="leaderboard-title">🏆 TOP DONORS</div>
        <div id="donorList"></div>
    </div>

    <script>
        const donors = {};
        const ws = new WebSocket('ws://localhost:8080');
        
        ws.onmessage = (event) => {
            const payment = JSON.parse(event.data);
            updateLeaderboard(payment);
        };
        
        function updateLeaderboard(payment) {
            const sender = payment.sender;
            const amount = parseFloat(payment.amount);
            
            if (donors[sender]) {
                donors[sender] += amount;
            } else {
                donors[sender] = amount;
            }
            
            displayLeaderboard();
            saveToLocalStorage();
        }
        
        function displayLeaderboard() {
            const sorted = Object.entries(donors)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5); // Top 5
            
            const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
            
            const html = sorted.map(([name, amount], index) => `
                <div class="donor">
                    <div class="donor-rank medal">${medals[index]}</div>
                    <div class="donor-info">
                        <div class="donor-name">${name}</div>
                    </div>
                    <div class="donor-amount">₹${amount.toFixed(0)}</div>
                </div>
            `).join('');
            
            document.getElementById('donorList').innerHTML = html;
        }
        
        function saveToLocalStorage() {
            localStorage.setItem('topDonors', JSON.stringify(donors));
        }
        
        function loadFromLocalStorage() {
            const saved = localStorage.getItem('topDonors');
            if (saved) {
                Object.assign(donors, JSON.parse(saved));
                displayLeaderboard();
            }
        }
        
        // Load on startup
        loadFromLocalStorage();
        
        // Reset button (optional)
        window.resetLeaderboard = function() {
            if (confirm('Reset leaderboard?')) {
                Object.keys(donors).forEach(key => delete donors[key]);
                displayLeaderboard();
                localStorage.removeItem('topDonors');
            }
        };
    </script>
</body>
</html>
```

---

## 🎬 5. Alert with GIF Support

Show custom GIFs based on donation amount.

### overlay.html modification:

```javascript
function showPaymentAlert(payment) {
    const container = document.getElementById('alert-container');
    const alert = document.createElement('div');
    alert.className = 'payment-alert';
    
    // Select GIF based on amount
    let gifUrl = '';
    if (payment.amount >= 1000) {
        gifUrl = 'https://media.giphy.com/media/kyLYXonQYYfwYDIeZl/giphy.gif'; // Celebration
    } else if (payment.amount >= 500) {
        gifUrl = 'https://media.giphy.com/media/3oz8xAFtqoOUUrsh7W/giphy.gif'; // Party
    } else {
        gifUrl = 'https://media.giphy.com/media/g9582DNuQppxC/giphy.gif'; // Thank you
    }
    
    alert.innerHTML = `
        <div class="alert-header">
            <div class="upi-icon">💰</div>
            <div class="alert-title">UPI Payment Received!</div>
        </div>
        <div class="alert-content">
            <div class="amount">₹${payment.amount}</div>
            <div class="sender-label">From</div>
            <div class="sender">${payment.sender}</div>
            ${gifUrl ? `<img src="${gifUrl}" style="width: 200px; height: 150px; border-radius: 10px; margin-top: 10px;">` : ''}
            <div class="thank-you">Thank you for your support! 🙏</div>
        </div>
    `;
    
    container.appendChild(alert);
    
    // ... rest of code ...
}
```

---

## 💾 6. Database Integration (SQLite)

Log all donations to a database.

### Install SQLite:
```bash
npm install better-sqlite3
```

### server.js - Add database logging:

```javascript
const Database = require('better-sqlite3');
const db = new Database('donations.db');

// Create table
db.exec(`
    CREATE TABLE IF NOT EXISTS donations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        sender TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

app.post('/payment', (req, res) => {
    const { amount, sender, timestamp } = req.body;
    
    if (!amount || !sender) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Save to database
    const stmt = db.prepare('INSERT INTO donations (amount, sender, timestamp) VALUES (?, ?, ?)');
    stmt.run(amount, sender, timestamp);
    
    // Broadcast to overlays
    const paymentData = {
        amount: parseFloat(amount),
        sender: sender,
        timestamp: timestamp || Date.now(),
        type: 'payment'
    };
    
    broadcastPayment(paymentData);
    
    res.json({ success: true, message: 'Payment saved and broadcasted' });
});

// Add endpoint to get statistics
app.get('/stats', (req, res) => {
    const stats = {
        total: db.prepare('SELECT SUM(amount) as total FROM donations').get().total || 0,
        count: db.prepare('SELECT COUNT(*) as count FROM donations').get().count,
        average: db.prepare('SELECT AVG(amount) as avg FROM donations').get().avg || 0,
        topDonor: db.prepare(`
            SELECT sender, SUM(amount) as total 
            FROM donations 
            GROUP BY sender 
            ORDER BY total DESC 
            LIMIT 1
        `).get()
    };
    
    res.json(stats);
});
```

---

## 🌈 7. Rainbow Animation Effect

Add a rainbow effect for large donations.

### overlay.html - Add CSS:

```css
@keyframes rainbow {
    0% { border-color: red; }
    14% { border-color: orange; }
    28% { border-color: yellow; }
    42% { border-color: green; }
    57% { border-color: blue; }
    71% { border-color: indigo; }
    85% { border-color: violet; }
    100% { border-color: red; }
}

.rainbow-alert {
    border: 5px solid;
    animation: rainbow 2s linear infinite;
}
```

### JavaScript:

```javascript
function showPaymentAlert(payment) {
    // ... existing code ...
    
    if (payment.amount >= 1000) {
        alert.classList.add('rainbow-alert');
    }
    
    // ... rest of code ...
}
```

---

## 📱 8. Mobile-Friendly Admin Panel

Create a simple admin panel to monitor donations.

### Create: public/admin.html

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: Arial, sans-serif;
            background: #f5f5f5;
            padding: 20px;
        }
        
        .dashboard {
            max-width: 800px;
            margin: 0 auto;
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        
        .stat-value {
            font-size: 32px;
            font-weight: bold;
            color: #667eea;
        }
        
        .stat-label {
            color: #666;
            margin-top: 5px;
        }
        
        .recent-donations {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        
        .donation-item {
            padding: 15px;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .donation-item:last-child {
            border-bottom: none;
        }
        
        h2 {
            margin-bottom: 15px;
            color: #333;
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <h1 style="margin-bottom: 20px;">💰 Donation Dashboard</h1>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-value" id="totalAmount">₹0</div>
                <div class="stat-label">Total Donations</div>
            </div>
            <div class="stat-card">
                <div class="stat-value" id="donationCount">0</div>
                <div class="stat-label">Number of Donations</div>
            </div>
            <div class="stat-card">
                <div class="stat-value" id="avgDonation">₹0</div>
                <div class="stat-label">Average Donation</div>
            </div>
        </div>
        
        <div class="recent-donations">
            <h2>Recent Donations</h2>
            <div id="recentList"></div>
        </div>
    </div>

    <script>
        let totalAmount = 0;
        let donationCount = 0;
        const recentDonations = [];
        
        const ws = new WebSocket('ws://localhost:8080');
        
        ws.onmessage = (event) => {
            const payment = JSON.parse(event.data);
            addDonation(payment);
        };
        
        function addDonation(payment) {
            totalAmount += parseFloat(payment.amount);
            donationCount++;
            recentDonations.unshift(payment);
            
            if (recentDonations.length > 10) {
                recentDonations.pop();
            }
            
            updateDisplay();
        }
        
        function updateDisplay() {
            document.getElementById('totalAmount').textContent = '₹' + totalAmount.toFixed(0);
            document.getElementById('donationCount').textContent = donationCount;
            document.getElementById('avgDonation').textContent = 
                '₹' + (totalAmount / donationCount).toFixed(0);
            
            const html = recentDonations.map(d => `
                <div class="donation-item">
                    <div>
                        <strong>${d.sender}</strong>
                        <div style="color: #666; font-size: 12px;">
                            ${new Date(d.timestamp).toLocaleString()}
                        </div>
                    </div>
                    <div style="font-size: 20px; font-weight: bold; color: #4CAF50;">
                        ₹${d.amount}
                    </div>
                </div>
            `).join('');
            
            document.getElementById('recentList').innerHTML = html || 
                '<div style="text-align: center; color: #999;">No donations yet</div>';
        }
    </script>
</body>
</html>
```

**Access at:** `http://YOUR_IP:3000/admin.html`

---

These examples should give you plenty of ideas for customization! Mix and match them to create your perfect donation alert system. 🚀
