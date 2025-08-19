export interface Site {
  id: string;
  name: string;
  url: string;
  expectedContent?: string;
  checkContent: boolean;
  status: 'online' | 'offline' | 'checking';
  lastChecked: Date;
  responseTime?: number;
  statusCode?: number;
  errorMessage?: string;
  contentFound?: boolean;
  uptime: number;
  totalChecks: number;
  successfulChecks: number;
}

export interface NetworkInfo {
  isOnline: boolean;
  effectiveType: string;
  downlink: number;
  rtt: number;
  lastUpdated: Date;
}

// Auvo User type used by the Users tab
export interface User {
  userId: number;
  name: string;
  email: string;
  login: string;
  jobPosition?: string;
  active: boolean;
  isAdmin: boolean;
  pictureUrl?: string;
  userTypeDescription?: string;
  userTypeId?: number | null;
}

export interface Camera {
  id: number;
  name: string;
  ip: string;
  site?: string;
}

export interface Bot {
  id: number;
  name: string;
  kind: 'whatsapp' | 'instagram';
  configured?: boolean;
}

// Distributed agent site status
export type AgentSiteHealth = 'ok' | 'degraded' | 'offline';

export interface AgentSiteSummary {
  site: string;
  host?: string | null;
  last_report_at?: string | null;
  camera_up: number;
  camera_total: number;
  status: AgentSiteHealth;
}