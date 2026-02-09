
export enum Role {
  ADMIN = 'admin',
  USER = 'user'
}

export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';

export interface User {
  id: number;
  username: string;
  role: Role;
}

export interface AuthState {
  token: string | null;
  user: User | null;
}

export interface Plan {
  id: number;
  name: string;
  max_sessions: number;
  price_monthly: number;
}

export interface UserStatus {
  id: number;
  username: string;
  plan?: string;
  sessions_count: number;
  is_active: boolean;
}

export interface SessionInfo {
  sessionId: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'INITIALIZING' | 'QR';
  qr?: string;
}
