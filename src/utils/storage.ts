import type {
  GalleryPhoto,
  GuestInvite,
  InvitationConfig,
  RsvpRecord,
} from '../types/invitation';
import {
  DEFAULT_INVITATION_CONFIG,
  PRIMARY_PORTRAIT_URL,
} from '../types/invitation';
import { sanitizeHttpUrl } from './access';

const CONFIG_KEY = 'fatima_xv_config_v1';
const PHOTOS_KEY = 'fatima_xv_photos_v1';
const RSVPS_KEY = 'fatima_xv_rsvps_v1';
const INVITES_KEY = 'fatima_xv_invites_v1';

export const INITIAL_PHOTOS: GalleryPhoto[] = [
  {
    id: 'portrait-principal',
    src: PRIMARY_PORTRAIT_URL,
    caption: 'Fatima Arami · Retrato Oficial',
    subtitle: 'Sesión especial de XV años en tonos rosa pastel y dorado',
    isPrimary: true,
    addedAt: '2026-12-18T12:00:00Z',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== 'string') {
    return false;
  }
  return src.startsWith('data:image/') || src.startsWith('/') || Boolean(sanitizeHttpUrl(src));
}

export function loadConfig(): InvitationConfig {
  const saved = safeReadJson<Partial<InvitationConfig>>(CONFIG_KEY, {});
  const safeMaps = sanitizeHttpUrl(saved?.mapsUrl) ?? DEFAULT_INVITATION_CONFIG.mapsUrl;
  return {
    ...DEFAULT_INVITATION_CONFIG,
    ...(saved && typeof saved === 'object' ? saved : {}),
    mapsUrl: safeMaps,
  };
}

export function saveConfig(config: InvitationConfig): boolean {
  return safeWriteJson(CONFIG_KEY, config);
}

export function loadPhotos(): GalleryPhoto[] {
  const saved = safeReadJson<unknown>(PHOTOS_KEY, []);
  const customOnly = Array.isArray(saved)
    ? saved.filter(
        (photo): photo is GalleryPhoto =>
          Boolean(photo) &&
          typeof photo === 'object' &&
          !(photo as GalleryPhoto).isPrimary &&
          typeof (photo as GalleryPhoto).id === 'string' &&
          isSafeImageSrc((photo as GalleryPhoto).src) &&
          typeof (photo as GalleryPhoto).caption === 'string'
      )
    : [];
  return [...INITIAL_PHOTOS, ...customOnly];
}

export function saveCustomPhotos(photos: GalleryPhoto[]): boolean {
  const customOnly = photos.filter((photo) => !photo.isPrimary);
  return safeWriteJson(PHOTOS_KEY, customOnly);
}

export function loadRsvps(): RsvpRecord[] {
  const saved = safeReadJson<unknown>(RSVPS_KEY, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved.filter(
    (item): item is RsvpRecord =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as RsvpRecord).id === 'string' &&
      typeof (item as RsvpRecord).guestName === 'string' &&
      typeof (item as RsvpRecord).guestsCount === 'number' &&
      ((item as RsvpRecord).attendance === 'attending' ||
        (item as RsvpRecord).attendance === 'declining')
  );
}

export function saveRsvps(rsvps: RsvpRecord[]): boolean {
  return safeWriteJson(RSVPS_KEY, rsvps);
}

export function loadGuestInvites(): GuestInvite[] {
  const saved = safeReadJson<unknown>(INVITES_KEY, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved.filter(
    (item): item is GuestInvite =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as GuestInvite).id === 'string' &&
      typeof (item as GuestInvite).guestName === 'string' &&
      typeof (item as GuestInvite).passes === 'number' &&
      Number.isFinite((item as GuestInvite).passes)
  );
}

export function saveGuestInvites(invites: GuestInvite[]): boolean {
  return safeWriteJson(INVITES_KEY, invites);
}
