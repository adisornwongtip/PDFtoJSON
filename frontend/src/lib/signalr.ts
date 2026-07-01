import * as signalR from '@microsoft/signalr';
import { JobStatusUpdate } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

let connection: signalR.HubConnection | null = null;

export function getSignalRConnection(): signalR.HubConnection {
  if (!connection) {
    connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE}/hubs/jobstatus`)
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();
  }
  return connection;
}

export async function startConnection(): Promise<void> {
  const conn = getSignalRConnection();
  if (conn.state === signalR.HubConnectionState.Disconnected) {
    try {
      await conn.start();
      console.log('SignalR connected');
    } catch (err) {
      console.error('SignalR connection failed:', err);
      // Retry after 5 seconds
      setTimeout(() => startConnection(), 5000);
    }
  }
}

export async function joinJobGroup(jobId: string): Promise<void> {
  const conn = getSignalRConnection();
  if (conn.state === signalR.HubConnectionState.Connected) {
    await conn.invoke('JoinJobGroup', jobId);
  }
}

export async function leaveJobGroup(jobId: string): Promise<void> {
  const conn = getSignalRConnection();
  if (conn.state === signalR.HubConnectionState.Connected) {
    await conn.invoke('LeaveJobGroup', jobId);
  }
}

export function onJobStatusChanged(
  callback: (update: JobStatusUpdate) => void
): void {
  const conn = getSignalRConnection();
  conn.on('JobStatusChanged', callback);
}

export function offJobStatusChanged(
  callback: (update: JobStatusUpdate) => void
): void {
  const conn = getSignalRConnection();
  conn.off('JobStatusChanged', callback);
}
