import type { InvitationConfig } from '../types/invitation';
import { padTwo, parseLocalDateTime } from './countdown';

function formatIcsLocalDate(date: Date): string {
  return (
    `${date.getFullYear()}` +
    `${padTwo(date.getMonth() + 1)}` +
    `${padTwo(date.getDate())}T` +
    `${padTwo(date.getHours())}` +
    `${padTwo(date.getMinutes())}00`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Generates a valid RFC 5545 .ics calendar invite for the Quinceañera event.
 */
export function buildIcsContent(config: InvitationConfig): string {
  const start = parseLocalDateTime(config.eventDateTime);
  const end = new Date(start.getTime() + 5 * 60 * 60 * 1000); // 5-hour celebration
  const summary = `${config.eventTitle} — ${config.honoreeName}`;
  const location = `${config.venueName}, ${config.venueCity}`;
  let mapsLink = '';
  const rawMaps = config.mapsUrl?.trim() ?? '';
  if (rawMaps) {
    try {
      const parsed = new URL(rawMaps);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        mapsLink = parsed.toString();
      }
    } catch {
      mapsLink = '';
    }
  }
  const description = mapsLink
    ? `${config.invitationMessage}\nCódigo de vestimenta: ${config.dressCode}\nUbicación: ${mapsLink}`
    : `${config.invitationMessage}\nCódigo de vestimenta: ${config.dressCode}`;
  const uid = `xv-${start.getTime()}@fatima-arami.invitacion`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fatima Arami XV//Invitacion Digital//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsLocalDate(new Date())}`,
    `DTSTART:${formatIcsLocalDate(start)}`,
    `DTEND:${formatIcsLocalDate(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsFile(config: InvitationConfig): void {
  const content = buildIcsContent(config);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `xv-anos-${config.honoreeName.toLowerCase().replace(/\s+/g, '-')}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
