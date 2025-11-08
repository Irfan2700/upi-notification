package com.streamalerts.gpaywatcher;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {

    private EditText serverUrlEditText;
    private Button saveButton;
    private Button enableNotificationButton;
    private TextView statusTextView;

    private static final String PREFS_NAME = "GPayWatcherPrefs";
    private static final String SERVER_URL_KEY = "server_url";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        initializeViews();
        loadSavedConfiguration();
        updateServiceStatus();
    }

    private void initializeViews() {
        serverUrlEditText = findViewById(R.id.serverUrlEditText);
        saveButton = findViewById(R.id.saveButton);
        enableNotificationButton = findViewById(R.id.enableNotificationButton);
        statusTextView = findViewById(R.id.statusTextView);

        saveButton.setOnClickListener(v -> saveConfiguration());
        enableNotificationButton.setOnClickListener(v -> openNotificationSettings());
    }

    private void loadSavedConfiguration() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        String savedUrl = prefs.getString(SERVER_URL_KEY, "http://192.168.1.100:3000/payment");
        serverUrlEditText.setText(savedUrl);
    }

    private void saveConfiguration() {
        String serverUrl = serverUrlEditText.getText().toString().trim();
        if (serverUrl.isEmpty()) {
            Toast.makeText(this, "Please enter a server URL", Toast.LENGTH_SHORT).show();
            return;
        }

        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        prefs.edit().putString(SERVER_URL_KEY, serverUrl).apply();

        Toast.makeText(this, "Configuration saved!", Toast.LENGTH_SHORT).show();
        updateServiceStatus();
    }

    private void openNotificationSettings() {
        Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
        startActivity(intent);
    }

    private void updateServiceStatus() {
        boolean isEnabled = GPayNotificationListener.isNotificationServiceEnabled(this);
        statusTextView.setText(isEnabled ? "Service: Active" : "Service: Inactive");
        enableNotificationButton.setText(isEnabled ? "Notification Access: Enabled" : "Enable Notification Access");
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateServiceStatus();
    }
}