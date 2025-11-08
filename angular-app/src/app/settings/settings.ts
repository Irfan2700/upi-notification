import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Config {
  websocketUrl: string;
  alertDuration: number;
  soundEnabled: boolean;
  confettiEnabled: boolean;
  thankYouMessage: string;
}

@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class SettingsComponent implements OnInit {
  config: Config = {
    websocketUrl: 'ws://localhost:8080',
    alertDuration: 7,
    soundEnabled: true,
    confettiEnabled: true,
    thankYouMessage: 'Thank you for your support! 🙏'
  };

  isLoading = false;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadConfig();
  }

  loadConfig(): void {
    this.http.get<Config>('/config').subscribe({
      next: (config) => {
        this.config = {
          ...config,
          alertDuration: config.alertDuration / 1000 // Convert to seconds for display
        };
      },
      error: (error) => {
        console.error('Error loading config:', error);
        this.showStatus('Error loading settings', 'error');
      }
    });
  }

  saveConfig(): void {
    this.isLoading = true;
    const configToSave = {
      ...this.config,
      alertDuration: this.config.alertDuration * 1000 // Convert back to milliseconds
    };

    this.http.post('/settings', configToSave).subscribe({
      next: (response: any) => {
        this.showStatus('Settings saved successfully!', 'success');
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error saving config:', error);
        this.showStatus('Error saving settings', 'error');
        this.isLoading = false;
      }
    });
  }

  shutdownServer(): void {
    this.http.post('/shutdown', {}).subscribe({
      next: (response: any) => {
        this.showStatus('Server shutting down...', 'success');
      },
      error: (error) => {
        console.error('Error shutting down server:', error);
        this.showStatus('Error shutting down server', 'error');
      }
    });
  }

  private showStatus(message: string, type: 'success' | 'error'): void {
    this.statusMessage = message;
    this.statusType = type;
    setTimeout(() => {
      this.statusMessage = '';
    }, 3000);
  }
}
