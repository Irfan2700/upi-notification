#!/usr/bin/env node

/**
 * Test Script for GPay Stream Alerts
 * This script helps you test the payment notification system
 */

const readline = require('readline');
const http = require('http');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('\n🧪 GPay Stream Alerts - Test Script\n');
console.log('='.repeat(50));

// Configuration
let serverHost = 'localhost';
let serverPort = 3000;

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function sendTestPayment(amount, sender) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            amount: amount,
            sender: sender
        });

        const options = {
            hostname: serverHost,
            port: serverPort,
            path: '/test-payment',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    resolve(JSON.parse(body));
                } else {
                    reject(new Error(`Server returned ${res.statusCode}`));
                }
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function checkServerHealth() {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: serverHost,
            port: serverPort,
            path: '/health',
            method: 'GET'
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    resolve(JSON.parse(body));
                } else {
                    reject(new Error(`Server returned ${res.statusCode}`));
                }
            });
        });

        req.on('error', reject);
        req.end();
    });
}

async function main() {
    try {
        // Get server details
        const host = await question(`Enter server host (default: ${serverHost}): `);
        if (host.trim()) serverHost = host.trim();

        const port = await question(`Enter server port (default: ${serverPort}): `);
        if (port.trim()) serverPort = parseInt(port.trim());

        console.log('\n📡 Checking server health...');
        
        try {
            const health = await checkServerHealth();
            console.log('✅ Server is running!');
            console.log(`   Status: ${health.status}`);
            console.log(`   Connected Overlays: ${health.connectedClients}`);
            console.log(`   Server Time: ${new Date(health.timestamp).toLocaleString()}`);
        } catch (error) {
            console.log('❌ Server is not responding!');
            console.log(`   Error: ${error.message}`);
            console.log('\n💡 Make sure your server is running with: npm start');
            process.exit(1);
        }

        console.log('\n' + '='.repeat(50));
        console.log('Test Menu:');
        console.log('1. Send single test payment');
        console.log('2. Send multiple test payments');
        console.log('3. Send random payments (stress test)');
        console.log('4. Exit');
        console.log('='.repeat(50) + '\n');

        const choice = await question('Select option (1-4): ');

        switch (choice.trim()) {
            case '1':
                await testSinglePayment();
                break;
            case '2':
                await testMultiplePayments();
                break;
            case '3':
                await stressTest();
                break;
            case '4':
                console.log('👋 Goodbye!');
                process.exit(0);
                break;
            default:
                console.log('❌ Invalid option');
                process.exit(1);
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        rl.close();
    }
}

async function testSinglePayment() {
    const amount = await question('Enter amount (₹): ');
    const sender = await question('Enter sender name: ');

    console.log('\n📤 Sending test payment...');
    
    try {
        const result = await sendTestPayment(amount, sender);
        console.log('✅ Payment sent successfully!');
        console.log('   Check your OBS/Streamlabs overlay for the alert');
    } catch (error) {
        console.log('❌ Failed to send payment');
        console.log(`   Error: ${error.message}`);
    }
}

async function testMultiplePayments() {
    const count = await question('How many test payments? ');
    const numPayments = parseInt(count);

    if (isNaN(numPayments) || numPayments < 1) {
        console.log('❌ Invalid number');
        return;
    }

    const names = [
        'Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Sneha Reddy',
        'Vikram Singh', 'Ananya Gupta', 'Rahul Mehta', 'Divya Joshi',
        'Arjun Verma', 'Kavya Nair', 'Rohan Das', 'Meera Kapoor'
    ];

    console.log(`\n📤 Sending ${numPayments} test payments...`);
    console.log('⏱️  Spacing them 3 seconds apart\n');

    for (let i = 0; i < numPayments; i++) {
        const amount = Math.floor(Math.random() * 500) + 50; // ₹50-550
        const sender = names[Math.floor(Math.random() * names.length)];

        try {
            await sendTestPayment(amount, sender);
            console.log(`✅ Payment ${i + 1}/${numPayments}: ₹${amount} from ${sender}`);
        } catch (error) {
            console.log(`❌ Payment ${i + 1} failed:`, error.message);
        }

        // Wait 3 seconds before next payment
        if (i < numPayments - 1) {
            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }

    console.log('\n✅ All test payments sent!');
}

async function stressTest() {
    const duration = await question('Test duration in seconds (default: 30): ');
    const seconds = parseInt(duration) || 30;

    console.log(`\n🔥 Starting stress test for ${seconds} seconds...`);
    console.log('💡 This will send random payments every 2-5 seconds\n');

    const names = [
        'Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Sneha Reddy',
        'Vikram Singh', 'Ananya Gupta', 'Rahul Mehta', 'Divya Joshi',
        'Arjun Verma', 'Kavya Nair', 'Rohan Das', 'Meera Kapoor',
        'Sanjay Rao', 'Pooja Iyer', 'Karthik Bhat', 'Ritu Malhotra'
    ];

    const startTime = Date.now();
    let count = 0;

    while ((Date.now() - startTime) < (seconds * 1000)) {
        const amount = Math.floor(Math.random() * 1000) + 10; // ₹10-1010
        const sender = names[Math.floor(Math.random() * names.length)];

        try {
            await sendTestPayment(amount, sender);
            count++;
            console.log(`✅ ${count}. ₹${amount} from ${sender}`);
        } catch (error) {
            console.log(`❌ Failed:`, error.message);
        }

        // Random delay between 2-5 seconds
        const delay = Math.floor(Math.random() * 3000) + 2000;
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    console.log(`\n🏁 Stress test complete!`);
    console.log(`   Total payments sent: ${count}`);
    console.log(`   Duration: ${seconds} seconds`);
}

// Run the script
main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
