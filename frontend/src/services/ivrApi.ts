import { getApiBaseUrl } from './api';

export interface IvrTicket {
  id: string;
  user_id: string | null;
  request_type: 'routine_pickup' | 'missed_pickup' | 'hazard_report' | 'service_complaint';
  waste_category: string;
  description: string;
  address: string;
  preferred_date: string;
  status: string;
  created_at: string;
  caller_phone: string;
  channel: string;
}

export interface IvrCallResponse {
  status?: string;
  session_id: string;
  caller_phone_masked?: string;
  current_step: string;
  lang: string;
  prompt_text: string;
  audio_action: 'gather' | 'hangup';
  is_terminal: boolean;
  ticket?: IvrTicket;
  status_result?: any;
}

export interface IvrHealthResponse {
  status: string;
  module: string;
  supported_languages: string[];
  active_sessions: number;
  telephony_provider: string;
}

/**
 * Check backend IVR telephony service health and provider readiness.
 */
export async function checkIvrHealth(): Promise<IvrHealthResponse | null> {
  const baseUrl = getApiBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/api/ivr/health`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Start a new simulated or live IVR call session.
 */
export async function startIvrCall(
  callerPhone: string = '+919876543210',
  lang?: 'en' | 'ta'
): Promise<IvrCallResponse> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/api/ivr/call/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      caller_phone: callerPhone,
      lang: lang || null,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Failed to initiate IVR call (${res.status})`);
  }

  return await res.json();
}

/**
 * Send DTMF keypad input digits to advance the IVR state machine.
 */
export async function sendIvrDtmf(
  sessionId: string,
  digits: string
): Promise<IvrCallResponse> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/api/ivr/call/input`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      digits: digits.trim(),
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `DTMF signal failed (${res.status})`);
  }

  return await res.json();
}

/**
 * Safely terminate/hang up an IVR session.
 */
export async function endIvrCall(sessionId: string): Promise<void> {
  const baseUrl = getApiBaseUrl();
  try {
    await fetch(`${baseUrl}/api/ivr/call/end`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
    });
  } catch {
    // Ignore network error on hangup
  }
}
