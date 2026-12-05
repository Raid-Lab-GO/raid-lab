// Base64URL #l= serializer/deserializer for shareable Lobby Planner URLs (D6.03).
import { sanitizeLobbyPlan, type LobbyPlanConfig } from '@raid-lab/engine';

const LOBBY_HASH_PARAM = 'l';
const MAX_LOBBY_HASH = 4096;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): string {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function lobbyPlanToHash(plan: LobbyPlanConfig): string {
  return `#${LOBBY_HASH_PARAM}=${toBase64Url(JSON.stringify(plan))}`;
}

export function lobbyPlanFromHash(hash: string, fallback: LobbyPlanConfig): LobbyPlanConfig | null {
  if (!hash || hash.length > MAX_LOBBY_HASH) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const raw = params.get(LOBBY_HASH_PARAM);
  if (!raw || raw.length > MAX_LOBBY_HASH) return null;
  try {
    return sanitizeLobbyPlan(JSON.parse(fromBase64Url(raw)), fallback);
  } catch {
    return null;
  }
}

export function hasLobbyHash(hash: string): boolean {
  if (!hash || hash.length > MAX_LOBBY_HASH) return false;
  return new URLSearchParams(hash.replace(/^#/, '')).has(LOBBY_HASH_PARAM);
}
