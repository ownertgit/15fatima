export const DEFAULT_YOUTUBE_MUSIC_URL =
  'https://youtu.be/j3ObHjm1fAE?si=_q1Cqs4dTzasNFNA';
export const DEFAULT_YOUTUBE_VIDEO_ID = 'j3ObHjm1fAE';
export const DEFAULT_YOUTUBE_START_SECONDS = 40;

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_YT_HOSTS = new Set([
  'youtu.be',
  'www.youtu.be',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

/**
 * Extracts a validated 11-character YouTube video ID from standard share, watch, embed, or shorts URLs.
 */
export function extractYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (VIDEO_ID_RE.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YT_HOSTS.has(host)) {
    return null;
  }

  let candidate = '';
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
  } else {
    const vParam = parsed.searchParams.get('v');
    if (vParam) {
      candidate = vParam;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
      ) {
        candidate = segments[1];
      }
    }
  }

  return VIDEO_ID_RE.test(candidate) ? candidate : null;
}

/**
 * Parses a YouTube start time string ("40", "40s", "1m20s", "1h2m3s") into whole seconds.
 */
export function parseTimeTokenToSeconds(raw: string): number | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return null;
  }
  if (/^\d+$/.test(trimmed)) {
    return Math.min(36000, Number.parseInt(trimmed, 10));
  }
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(trimmed);
  if (!match || (!match[1] && !match[2] && !match[3])) {
    return null;
  }
  const hours = match[1] ? Number.parseInt(match[1], 10) : 0;
  const minutes = match[2] ? Number.parseInt(match[2], 10) : 0;
  const seconds = match[3] ? Number.parseInt(match[3], 10) : 0;
  return Math.min(36000, hours * 3600 + minutes * 60 + seconds);
}

/**
 * Resolves the playback start offset in seconds from a YouTube URL, defaulting safely.
 */
export function parseYouTubeStartSeconds(
  raw: string,
  fallback = DEFAULT_YOUTUBE_START_SECONDS
): number {
  const safeFallback = Math.max(0, Math.min(36000, Math.floor(fallback)));
  try {
    const parsed = new URL(raw.trim());
    const t = parsed.searchParams.get('t') ?? parsed.searchParams.get('start');
    if (t) {
      const secs = parseTimeTokenToSeconds(t);
      if (secs !== null) {
        return secs;
      }
    }
  } catch {
    // Fall back to default when URL has no explicit timestamp
  }
  return safeFallback;
}

/**
 * Formats seconds as m:ss (e.g., 40 -> "0:40", 95 -> "1:35").
 */
export function formatSecondsMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Builds a direct YouTube watch URL anchored at the desired start offset.
 */
export function buildYouTubeWatchUrl(videoId: string, startSeconds = 0): string {
  if (!VIDEO_ID_RE.test(videoId)) {
    return 'https://www.youtube.com/';
  }
  const safeStart = Math.max(0, Math.min(36000, Math.floor(startSeconds)));
  const url = new URL(`https://youtu.be/${videoId}`);
  if (safeStart > 0) {
    url.searchParams.set('t', String(safeStart));
  }
  return url.toString();
}

/**
 * Builds a safe YouTube embed URL configured for JavaScript playback control and starting offset.
 */
export function buildYouTubeEmbedUrl(
  videoId: string,
  startSeconds = DEFAULT_YOUTUBE_START_SECONDS,
  options?: {
    autoplay?: boolean;
    origin?: string;
    enableJsApi?: boolean;
  }
): string {
  const safeId = VIDEO_ID_RE.test(videoId) ? videoId : DEFAULT_YOUTUBE_VIDEO_ID;
  const safeStart = Math.max(0, Math.min(36000, Math.floor(startSeconds)));
  const url = new URL(`https://www.youtube.com/embed/${safeId}`);
  url.searchParams.set('start', String(safeStart));
  url.searchParams.set('playsinline', '1');
  url.searchParams.set('rel', '0');
  url.searchParams.set('modestbranding', '1');
  url.searchParams.set('enablejsapi', options?.enableJsApi === false ? '0' : '1');
  url.searchParams.set('autoplay', options?.autoplay === false ? '0' : '1');
  if (options?.origin) {
    try {
      const originUrl = new URL(options.origin);
      if (originUrl.protocol === 'https:' || originUrl.protocol === 'http:') {
        url.searchParams.set('origin', originUrl.origin);
      }
    } catch {
      // Omit malformed origin
    }
  }
  return url.toString();
}
