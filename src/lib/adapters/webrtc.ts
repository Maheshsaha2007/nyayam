/**
 * Video Consultation & Recording Adapter
 * ---------------------------------------------------------------------------
 * Swap this adapter with LiveKit, Daily.co, Agora, or a custom STUN/TURN
 * WebRTC signaling server in production.
 */

export interface CallSessionConfig {
  roomId: string;
  bookingId: string;
  fairUseCapMinutes: number;
  iceServers: { urls: string }[];
  recordingEnabled: boolean;
}

export const SESSION_FAIR_USE_MINUTES = Number(
  process.env.SESSION_FAIR_USE_MINUTES || "60"
);

export function createCallSessionConfig(bookingId: string): CallSessionConfig {
  return {
    roomId: `nyay-room-${bookingId}`,
    bookingId,
    fairUseCapMinutes: SESSION_FAIR_USE_MINUTES,
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    recordingEnabled: true,
  };
}
