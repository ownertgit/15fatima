import {
  DEFAULT_INVITATION_CONFIG,
  type GuestInvite,
  type InvitationConfig,
} from '../types/invitation';
import { formatSpanishDate, parseLocalDateTime } from './countdown';

export type AccessMode = 'public' | 'admin' | 'guest';

const MAX_TOKEN_LENGTH = 4096;
const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export interface GuestInvitePayload {
  /** Guest or family display name */
  n: string;
  /** Reserved passes count */
  p: number;
  /** Optional personal note from the mother */
  m?: string;
  /** Event overrides (only populated when customized) */
  h?: string;
  t?: string;
  d?: string;
  v?: string;
  c?: string;
  g?: string;
  w?: string;
  dr?: string;
  pa?: string;
}

export interface ParsedAccess {
  mode: AccessMode;
  payload: GuestInvitePayload | null;
}

function clampString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed.slice(0, maxLen);
}

/**
 * Validates that a dynamic external URL uses strictly http: or https: schemes.
 */
export function sanitizeHttpUrl(raw: unknown, maxLen = 300): string | undefined {
  const candidate = clampString(raw, maxLen);
  if (!candidate) {
    return undefined;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBase64Url(encoded: string): string {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const bytes = base64ToBytes(padded);
  return new TextDecoder().decode(bytes);
}

function cleanBaseUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
      return '/';
    }
    return `${u.origin}${u.pathname}`;
  } catch {
    return rawUrl.split('?')[0].split('#')[0];
  }
}

function buildCompactOverrides(config: InvitationConfig): Partial<GuestInvitePayload> {
  const overrides: Partial<GuestInvitePayload> = {};
  if (config.honoreeName !== DEFAULT_INVITATION_CONFIG.honoreeName) {
    overrides.h = config.honoreeName.slice(0, 60);
  }
  if (config.eventTitle !== DEFAULT_INVITATION_CONFIG.eventTitle) {
    overrides.t = config.eventTitle.slice(0, 60);
  }
  if (
    config.eventDateTime !== DEFAULT_INVITATION_CONFIG.eventDateTime &&
    ISO_DATETIME_RE.test(config.eventDateTime)
  ) {
    overrides.d = config.eventDateTime;
  }
  if (config.venueName !== DEFAULT_INVITATION_CONFIG.venueName) {
    overrides.v = config.venueName.slice(0, 100);
  }
  if (config.venueCity !== DEFAULT_INVITATION_CONFIG.venueCity) {
    overrides.c = config.venueCity.slice(0, 80);
  }
  const safeMaps = sanitizeHttpUrl(config.mapsUrl);
  if (safeMaps && safeMaps !== DEFAULT_INVITATION_CONFIG.mapsUrl) {
    overrides.g = safeMaps;
  }
  if (config.whatsappNumber.trim()) {
    overrides.w = config.whatsappNumber.trim().slice(0, 24);
  }
  if (config.dressCode !== DEFAULT_INVITATION_CONFIG.dressCode) {
    overrides.dr = config.dressCode.slice(0, 80);
  }
  if (config.parentsLine.trim()) {
    overrides.pa = config.parentsLine.trim().slice(0, 120);
  }
  return overrides;
}

export function buildAdminUrl(currentUrl: string): string {
  const base = cleanBaseUrl(currentUrl);
  return `${base}?modo=admin`;
}

export function buildGuestInviteUrl(
  currentUrl: string,
  invite: Pick<GuestInvite, 'guestName' | 'passes' | 'note'>,
  config: InvitationConfig
): string {
  const base = cleanBaseUrl(currentUrl);
  const payload: GuestInvitePayload = {
    n: invite.guestName.trim().slice(0, 80),
    p: Math.max(1, Math.min(20, Math.floor(invite.passes || 1))),
    ...buildCompactOverrides(config),
  };
  if (invite.note.trim()) {
    payload.m = invite.note.trim().slice(0, 200);
  }
  const token = encodeBase64Url(JSON.stringify(payload));
  return `${base}?invitado=${token}`;
}

export function buildGeneralGuestUrl(currentUrl: string, config: InvitationConfig): string {
  const base = cleanBaseUrl(currentUrl);
  const overrides = buildCompactOverrides(config);
  if (Object.keys(overrides).length === 0) {
    return `${base}?modo=invitado`;
  }
  const payload: GuestInvitePayload = {
    n: '',
    p: 1,
    ...overrides,
  };
  const token = encodeBase64Url(JSON.stringify(payload));
  return `${base}?invitado=${token}`;
}

export function parseAccessFromUrl(search: string, hash: string): ParsedAccess {
  const cleanHash = hash.replace(/^#\/?/, '').trim().toLowerCase();
  const params = new URLSearchParams(search);
  const modo = (params.get('modo') || '').toLowerCase();
  const adminFlag = (params.get('admin') || '').toLowerCase();

  if (
    modo === 'admin' ||
    adminFlag === '1' ||
    adminFlag === 'true' ||
    cleanHash === 'admin' ||
    cleanHash.startsWith('admin?')
  ) {
    return { mode: 'admin', payload: null };
  }

  const token = params.get('invitado');
  if (token && token.length <= MAX_TOKEN_LENGTH) {
    try {
      const parsed = JSON.parse(decodeBase64Url(token)) as Partial<GuestInvitePayload>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const passes =
          typeof parsed.p === 'number' && Number.isFinite(parsed.p)
            ? Math.max(1, Math.min(20, Math.floor(parsed.p)))
            : 1;
        const safeDate =
          typeof parsed.d === 'string' && ISO_DATETIME_RE.test(parsed.d)
            ? parsed.d
            : undefined;
        const safeMaps = sanitizeHttpUrl(parsed.g);
        const safePhone = clampString(parsed.w, 24)?.replace(/[^\d+\-\s()]/g, '');

        return {
          mode: 'guest',
          payload: {
            n: clampString(parsed.n, 80) ?? '',
            p: passes,
            m: clampString(parsed.m, 200),
            h: clampString(parsed.h, 60),
            t: clampString(parsed.t, 60),
            d: safeDate,
            v: clampString(parsed.v, 100),
            c: clampString(parsed.c, 80),
            g: safeMaps,
            w: safePhone || undefined,
            dr: clampString(parsed.dr, 80),
            pa: clampString(parsed.pa, 120),
          },
        };
      }
    } catch {
      return { mode: 'guest', payload: null };
    }
  } else if (token) {
    return { mode: 'guest', payload: null };
  }

  if (modo === 'invitado' || cleanHash === 'invitado') {
    return { mode: 'guest', payload: null };
  }

  return { mode: 'public', payload: null };
}

export function applyPayloadToConfig(
  base: InvitationConfig,
  payload: GuestInvitePayload | null
): InvitationConfig {
  if (!payload) {
    return base;
  }
  const safeMaps = sanitizeHttpUrl(payload.g);
  return {
    ...base,
    honoreeName: payload.h || base.honoreeName,
    eventTitle: payload.t || base.eventTitle,
    eventDateTime: payload.d || base.eventDateTime,
    venueName: payload.v || base.venueName,
    venueCity: payload.c || base.venueCity,
    mapsUrl: safeMaps || base.mapsUrl,
    whatsappNumber: payload.w ?? base.whatsappNumber,
    dressCode: payload.dr || base.dressCode,
    parentsLine: payload.pa ?? base.parentsLine,
  };
}

export function buildGuestInviteWhatsAppText(
  invite: Pick<GuestInvite, 'guestName' | 'passes' | 'note'>,
  inviteUrl: string,
  config: InvitationConfig
): string {
  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);
  const passesLabel =
    invite.passes === 1 ? '1 pase reservado' : `${invite.passes} pases reservados`;

  const lines = [
    `Hola ${invite.guestName.trim()} ✨`,
    `Con mucha alegría te invitamos a los ${config.eventTitle} de ${config.honoreeName}.`,
    ``,
    `Fecha: ${formatted.fullLabel} · ${formatted.timeLabel}`,
    `Lugar: ${config.venueName}, ${config.venueCity}`,
    `Pases: ${passesLabel}`,
  ];

  if (invite.note.trim()) {
    lines.push(`Nota: ${invite.note.trim()}`);
  }

  lines.push(``);
  lines.push(`Abrí tu invitación especial aquí:`);
  lines.push(inviteUrl);
  return lines.join('\n');
}
