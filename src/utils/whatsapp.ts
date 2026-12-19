import type { InvitationConfig } from '../types/invitation';
import { formatSpanishDate, parseLocalDateTime } from './countdown';

export interface RsvpMessageInput {
  guestName: string;
  guestsCount: number;
  attendance: 'attending' | 'declining';
  message: string;
}

/**
 * Strips non-digits and normalizes common Paraguay phone formats (e.g. 0981... -> 595981...).
 */
export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return '';
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `595${digits.slice(1)}`;
  }
  if (digits.startsWith('9') && digits.length === 9) {
    return `595${digits}`;
  }
  return digits;
}

export function buildRsvpWhatsAppMessage(
  config: InvitationConfig,
  input: RsvpMessageInput
): string {
  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);
  const cleanName = input.guestName.trim();
  const cleanMessage = input.message.trim();

  if (input.attendance === 'attending') {
    const peopleText =
      input.guestsCount === 1
        ? '1 persona'
        : `${input.guestsCount} personas`;
    const lines = [
      `Hola, confirmo con mucho gusto mi asistencia a los ${config.eventTitle} de ${config.honoreeName}.`,
      ``,
      `Nombre: ${cleanName}`,
      `Asistencia: Sí, asistiré (${peopleText})`,
      `Fecha: ${formatted.shortLabel} · ${formatted.timeLabel}`,
      `Lugar: ${config.venueName}, ${config.venueCity}`,
    ];
    if (cleanMessage) {
      lines.push(`Mensaje: ${cleanMessage}`);
    }
    return lines.join('\n');
  }

  const lines = [
    `Hola, lamentablemente no podré asistir a los ${config.eventTitle} de ${config.honoreeName}.`,
    ``,
    `Nombre: ${cleanName}`,
    `Asistencia: No podré asistir`,
  ];
  if (cleanMessage) {
    lines.push(`Mensaje: ${cleanMessage}`);
  }
  return lines.join('\n');
}

export function buildInvitationShareText(
  config: InvitationConfig,
  guestDedication?: string
): string {
  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);
  const mapsLink = buildGoogleMapsUrl(config.venueName, config.venueCity, config.mapsUrl);
  const lines: string[] = [];

  if (guestDedication && guestDedication.trim()) {
    lines.push(`Para: ${guestDedication.trim()}`);
    lines.push('');
  }

  lines.push(
    `Te invito a celebrar los ${config.eventTitle} de ${config.honoreeName}`,
    ``,
    `Fecha: ${formatted.fullLabel}`,
    `Hora: ${formatted.timeLabel}`,
    `Lugar: ${config.venueName}, ${config.venueCity}`,
    `Ubicación: ${mapsLink}`,
    `Vestimenta: ${config.dressCode}`,
    ``,
    `Por favor confirmá tu asistencia respondiendo este mensaje.`
  );
  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, text: string): string {
  const normalized = normalizeWhatsAppNumber(phoneNumber);
  const encoded = encodeURIComponent(text);
  if (normalized) {
    return `https://wa.me/${normalized}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function buildGoogleMapsUrl(
  venueName: string,
  venueCity: string,
  customUrl?: string
): string {
  const trimmed = customUrl?.trim() ?? '';
  if (trimmed) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      // Fall through to safe Google Maps search link
    }
  }
  const query = encodeURIComponent(`${venueName}, ${venueCity}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
