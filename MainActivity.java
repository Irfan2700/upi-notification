package com.streamalerts.gpaywatcher;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.provider.Settings;
import android.text.TextUtils;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    
    private EditText serverUrlInput;
    private Switch serviceSwitch;
    private Button saveButton;
    private Button testButton;
    private TextView statusText;
    
    private SharedPreferences prefs;
    private static final String PREFS_NAME = "GPayWatcherPrefs";
    private static final String KEY_SERVER_URL = "server_url";
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        
        initViews();
        loadSettings();
        updateStatus();
    }
    
    private void initViews() {
        serverUrlInput = findViewById(R.id.serverUrlInput);
        serviceSwitch = findViewById(R.id.serviceSwitch);
        saveButton = findViewById(R.id.saveButton);
        testButton = findViewById(R.id.testButton);
        statusText = findViewById(R.id.statusText);
        
        saveButton.setOnClickListener(v -> saveSettings());
        testButton.setOnClickListener(v -> sendTestNotification());
        
        serviceSwitch.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (isChecked) {
                requestNotificationAccess();
            }
        });
    }
    
    private void loadSettings() {
        String savedUrl = prefs.getString(KEY_SERVER_URL, "http://192.168.1.100:3000/payment");
        serverUrlInput.setText(savedUrl);
    }
    
    private void saveSettings() {
        String url = serverUrlInput.getText().toString().trim();
        
        if (TextUtils.isEmpty(url)) {
            Toast.makeText(this, "Please enter server URL", Toast.LENGTH_SHORT).show();
            return;
        }
        
        prefs.edit().putString(KEY_SERVER_URL, url).apply();
        Toast.makeText(this, "Settings saved!", Toast.LENGTH_SHORT).show();
        
        // Update the URL in the notification listener
        // You'll need to implement a way to update the service
    }
    
    private void requestNotificationAccess() {
        if (!isNotificationServiceEnabled()) {
            Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            startActivity(intent);
            Toast.makeText(this, "Please enable notification access for GPay Stream Alerts", 
                          Toast.LENGTH_LONG).show();
        }
    }
    
    private boolean isNotificationServiceEnabled() {
        String pkgName = getPackageName();
        final String flat = Settings.Secure.getString(getContentResolver(),
                "enabled_notification_listeners");
        if (!TextUtils.isEmpty(flat)) {
            final String[] names = flat.split(":");
            for (String name : names) {
                final ComponentName cn = ComponentName.unflattenFromString(name);
                if (cn != null) {
                    if (TextUtils.equals(pkgName, cn.getPackageName())) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    private void updateStatus() {
        if (isNotificationServiceEnabled()) {
            statusText.setText("✅ Service Active");
            statusText.setTextColor(0xFF4CAF50);
            serviceSwitch.setChecked(true);
        } else {
            statusText.setText("❌ Service Inactive");
            statusText.setTextColor(0xFFF44336);
            serviceSwitch.setChecked(false);
        }
    }
    
    private void sendTestNotification() {
        Toast.makeText(this, "Test feature coming soon!", Toast.LENGTH_SHORT).show();
        // You can implement a test HTTP request here
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        updateStatus();
    }
}
