package com.streamalerts.gpaywatcher;

import android.app.Notification;
import android.content.Intent;
import android.os.IBinder;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import org.json.JSONObject;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class GPayNotificationListener extends NotificationListenerService {
    
    private static final String TAG = "GPayListener";
    // Replace with your webhook URL (from the server we'll create)
    private static final String WEBHOOK_URL = "http://YOUR_SERVER_IP:3000/payment";
    
    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        String packageName = sbn.getPackageName();
        
        // Check if notification is from Google Pay
        if (packageName.equals("com.google.android.apps.nbu.paisa.user")) {
            Notification notification = sbn.getNotification();
            String title = notification.extras.getString(Notification.EXTRA_TITLE);
            String text = notification.extras.getString(Notification.EXTRA_TEXT);
            
            Log.d(TAG, "GPay Notification - Title: " + title + ", Text: " + text);
            
            // Parse payment information
            PaymentInfo paymentInfo = parsePaymentNotification(title, text);
            
            if (paymentInfo != null && paymentInfo.isValid()) {
                sendToWebhook(paymentInfo);
            }
        }
    }
    
    private PaymentInfo parsePaymentNotification(String title, String text) {
        PaymentInfo info = new PaymentInfo();
        
        try {
            // Pattern for amount (₹XXX or Rs. XXX)
            Pattern amountPattern = Pattern.compile("₹\\s*([0-9,]+\\.?[0-9]*)|Rs\\.?\\s*([0-9,]+\\.?[0-9]*)");
            Matcher amountMatcher = amountPattern.matcher(text != null ? text : "");
            
            if (amountMatcher.find()) {
                String amount = amountMatcher.group(1) != null ? amountMatcher.group(1) : amountMatcher.group(2);
                info.amount = amount.replace(",", "");
            }
            
            // Pattern for sender name (received from XXX)
            Pattern namePattern = Pattern.compile("(?:from|by)\\s+([A-Za-z\\s]+)");
            Matcher nameMatcher = namePattern.matcher(text != null ? text : "");
            
            if (nameMatcher.find()) {
                info.senderName = nameMatcher.group(1).trim();
            } else if (title != null && !title.toLowerCase().contains("payment")) {
                info.senderName = title;
            }
            
            // Set the full message
            info.message = text;

            // Check if it's a received payment (credit)
            if (text != null && (text.toLowerCase().contains("received") ||
                text.toLowerCase().contains("credited") ||
                text.toLowerCase().contains("from"))) {
                info.isReceived = true;
            }
            
        } catch (Exception e) {
            Log.e(TAG, "Error parsing notification", e);
        }
        
        return info;
    }
    
    private void sendToWebhook(PaymentInfo paymentInfo) {
        new Thread(() -> {
            try {
                URL url = new URL(WEBHOOK_URL);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setDoOutput(true);
                
                JSONObject json = new JSONObject();
                json.put("amount", paymentInfo.amount);
                json.put("sender", paymentInfo.senderName);
                json.put("message", paymentInfo.message);
                json.put("timestamp", System.currentTimeMillis());
                
                OutputStream os = conn.getOutputStream();
                os.write(json.toString().getBytes());
                os.flush();
                os.close();
                
                int responseCode = conn.getResponseCode();
                Log.d(TAG, "Webhook response: " + responseCode);
                
            } catch (Exception e) {
                Log.e(TAG, "Error sending webhook", e);
            }
        }).start();
    }
    
    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        // Not needed for our use case
    }
    
    @Override
    public IBinder onBind(Intent intent) {
        return super.onBind(intent);
    }
    
    private static class PaymentInfo {
        String amount;
        String senderName;
        String message;
        boolean isReceived;

        boolean isValid() {
            return amount != null && !amount.isEmpty() &&
                   senderName != null && !senderName.isEmpty() &&
                   isReceived;
        }
    }
}
