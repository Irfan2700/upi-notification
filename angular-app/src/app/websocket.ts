import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private ws: WebSocket | null = null;
  private reconnectInterval: any;
  private messageSubject = new Subject<any>();
  private connectionSubject = new Subject<boolean>();

  public messages$ = this.messageSubject.asObservable();
  public connection$ = this.connectionSubject.asObservable();

  constructor() { }

  connect(url: string): void {
    if (this.ws) {
      this.ws.close();
    }

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('✅ Connected to WebSocket server');
        this.connectionSubject.next(true);
        clearInterval(this.reconnectInterval);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.messageSubject.next(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.connectionSubject.next(false);
      };

      this.ws.onclose = () => {
        console.log('❌ Disconnected from WebSocket server');
        this.connectionSubject.next(false);
        // Auto-reconnect
        this.reconnectInterval = setInterval(() => {
          this.connect(url);
        }, 3000);
      };
    } catch (error) {
      console.error('Connection error:', error);
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    clearInterval(this.reconnectInterval);
  }

  sendTestPayment(amount: number, sender: string): void {
    fetch('/test-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, sender }),
    }).catch(error => console.error('Error sending test payment:', error));
  }
}
