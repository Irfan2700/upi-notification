import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebsocketService } from '../websocket';
import { HttpClient } from '@angular/common/http';

interface HealthData {
  status: string;
  connectedClients: number;
  timestamp: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardComponent implements OnInit, OnDestroy {
  healthData: HealthData | null = null;
  isConnected = false;
  recentPayments: any[] = [];
  private healthInterval: any;

  constructor(
    private websocketService: WebsocketService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Start health check
    this.startHealthCheck();
  }

  ngOnDestroy(): void {
    if (this.healthInterval) {
      clearInterval(this.healthInterval);
    }
  }

  private startHealthCheck(): void {
    this.checkHealth();
    this.healthInterval = setInterval(() => {
      this.checkHealth();
    }, 5000); // Check every 5 seconds
  }

  private checkHealth(): void {
    this.http.get<HealthData>('/health').subscribe({
      next: (data) => {
        this.healthData = data;
      },
      error: (error) => {
        console.error('Health check failed:', error);
        this.healthData = null;
      }
    });
  }

  sendTestPayment(): void {
    this.websocketService.sendTestPayment(100, 'Test User');
  }

  getStatusColor(): string {
    if (!this.healthData) return 'red';
    return this.healthData.status === 'ok' ? 'green' : 'red';
  }

  getConnectionStatus(): string {
    return this.isConnected ? 'Connected' : 'Disconnected';
  }

  getConnectionColor(): string {
    return this.isConnected ? 'green' : 'red';
  }
}
