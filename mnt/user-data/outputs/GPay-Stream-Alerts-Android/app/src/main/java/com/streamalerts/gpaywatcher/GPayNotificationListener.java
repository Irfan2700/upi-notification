package com.streamalerts.gpaywatcher;

import android.app.Notification;
import android.content.SharedPreferences;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import okhttp3.Call;
import okhttp3.Callback;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import org.json.JSONObject;

public class GPayNotificationListener extends NotificationListenerService {

    private static final String TAG = "GPayListener";
    private static final String G_PAY_PACKAGE = "com.google.android.apps.nbu.paisa.user";
    private static final String PREFS_NAME = "GPayWatcherPrefs";
    private static final String SERVER_URL_KEY = "server_url";

    private OkHttpClient httpClient;
    private Pattern amountPattern;
    private Pattern senderPattern;

    @Override
    public void onCreate() {
        super.onCreate();
        httpClient = new OkHttpClient();
        // Patterns for parsing Indian payment notifications
        amountPattern = Pattern.compile("(?:₹|Rs\\.?)\\s*([0-9,]+(?:\\.[0-9]{2})?)");
        senderPattern = Pattern.compile("(?:from|by)\\s+([A-Za-z\\s]+)");
        Log.d(TAG, "GPay Notification Listener started");
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        String packageName = sbn.getPackageName();

        // Only process GPay notifications
        if (!G_PAY_PACKAGE.equals(packageName)) {
            return;
        }

        Notification notification = sbn.getNotification();
        String title = notification.extras.getString(Notification.EXTRA_TITLE, "");
        String text = notification.extras.getString(Notification.EXTRA_TEXT, "");

        Log.d(TAG, "GPay notification received - Title: " + title + ", Text: " + text);

        // Check if this is a payment notification
        if (isPaymentNotification(title, text)) {
            PaymentData paymentData = parsePaymentData(title, text);
            if (paymentData != null) {
                sendToWebhook(paymentData);
            }
        }
    }

    private boolean isPaymentNotification(String title, String text) {
        String combined = (title + " " + text).toLowerCase();
        return combined.contains("received") ||
               combined.contains("credited") ||
               combined.contains("payment") ||
               combined.contains("रुपये"); // Hindi for rupees
    }

    private PaymentData parsePaymentData(String title, String text) {
        String combined = title + " " + text;

        // Extract amount
        String amount = extractAmount(combined);
        if (amount == null) return null;

        // Extract sender name
        String sender = extractSender(combined);
        if (sender == null) sender = "Unknown Sender";

        return new PaymentData(amount, sender, System.currentTimeMillis());
    }

    private String extractAmount(String text) {
        Matcher matcher = amountPattern.matcher(text);
        if (matcher.find()) {
            String amount = matcher.group(1);
            // Remove commas and ensure it's a valid number
            amount = amount.replace(",", "");
            try {
                Double.parseDouble(amount);
                return amount;
            } catch (NumberFormatException e) {
                Log.w(TAG, "Invalid amount format: " + amount);
            }
        }
        return null;
    }

    private String extractSender(String text) {
        Matcher matcher = senderPattern.matcher(text);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return null;
    }

    private void sendToWebhook(PaymentData paymentData) {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        String serverUrl = prefs.getString(SERVER_URL_KEY, "");

        if (serverUrl.isEmpty()) {
            Log.w(TAG, "No server URL configured");
            return;
        }

        try {
            JSONObject json = new JSONObject();
            json.put("amount", paymentData.amount);
            json.put("sender", paymentData.sender);
            json.put("timestamp", paymentData.timestamp);

            RequestBody body = RequestBody.create(
                json.toString(),
                MediaType.parse("application/json")
            );

            Request request = new Request.Builder()
                .url(serverUrl)
                .post(body)
                .build();

            httpClient.newCall(request).enqueue(new Callback() {
                @Override
                public void onFailure(Call call, IOException e) {
                    Log.e(TAG, "Failed to send webhook", e);
                }

                @Override
                public void onResponse(Call call, Response response) throws IOException {
                    if (response.isSuccessful()) {
                        Log.d(TAG, "Webhook sent successfully");
                    } else {
                        Log.w(TAG, "Webhook failed with code: " + response.code());
                    }
                    response.close();
                }
            });

        } catch (Exception e) {
            Log.e(TAG, "Error creating webhook request", e);
        }
    }

    public static boolean isNotificationServiceEnabled(android.content.Context context) {
        String flat = Settings.Secure.getString(context.getContentResolver(), "enabled_notification_listeners");
        return flat != null && flat.contains(context.getPackageName());
    }

    private static class PaymentData {
        final String amount;
        final String sender;
        final long timestamp;

        PaymentData(String amount, String sender, long timestamp) {
            this.amount = amount;
            this.sender = sender;
            this.timestamp = timestamp;
        }
    }
}