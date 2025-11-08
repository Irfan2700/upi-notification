import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebsocketService } from '../websocket';
import { HttpClient } from '@angular/common/http';

interface Config {
  websocketUrl: string;
  alertDuration: number;
  soundEnabled: boolean;
  confettiEnabled: boolean;
  thankYouMessage: string;
}

interface Payment {
  amount: number;
  sender: string;
  message?: string;
  timestamp: number;
  type: string;
}

@Component({
  selector: 'app-overlay',
  imports: [CommonModule],
  templateUrl: './overlay.html',
  styleUrl: './overlay.css',
})
export class OverlayComponent implements OnInit, OnDestroy {
  config: Config | null = null;
  currentAlert: Payment | null = null;
  private alertTimeout: any;
  overlayUrl = window.location.origin + '/overlay';

  constructor(
    private websocketService: WebsocketService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadConfig();
  }

  ngOnDestroy(): void {
    if (this.alertTimeout) {
      clearTimeout(this.alertTimeout);
    }
  }

  private loadConfig(): void {
    this.http.get<Config>('/config').subscribe({
      next: (config) => {
        this.config = config;
        this.connectWebSocket();
      },
      error: (error) => {
        console.error('Error loading config:', error);
        // Fallback to defaults
        this.config = {
          websocketUrl: 'ws://localhost:8080',
          alertDuration: 7000,
          soundEnabled: true,
          confettiEnabled: true,
          thankYouMessage: 'Thank you for your support! 🙏'
        };
        this.connectWebSocket();
      }
    });
  }

  private connectWebSocket(): void {
    if (this.config) {
      this.websocketService.connect(this.config.websocketUrl);

      this.websocketService.messages$.subscribe(message => {
        if (message.type === 'payment') {
          this.showPaymentAlert(message);
        }
      });
    }
  }

  private showPaymentAlert(payment: Payment): void {
    this.currentAlert = payment;

    if (this.config?.soundEnabled) {
      this.playAlertSound();
    }

    if (this.config?.confettiEnabled) {
      this.createConfetti();
    }

    if (this.alertTimeout) {
      clearTimeout(this.alertTimeout);
    }

    this.alertTimeout = setTimeout(() => {
      this.currentAlert = null;
    }, this.config?.alertDuration || 7000);
  }

  private playAlertSound(): void {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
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

  private createConfetti(): void {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa07a', '#98d8c8', '#f7dc6f', '#bb8fce'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
      setTimeout(() => {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = '-10px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 3000);
      }, i * 30);
    }
  }
}
