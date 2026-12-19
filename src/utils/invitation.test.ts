import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCountdown,
  formatSpanishDate,
  padTwo,
  parseLocalDateTime,
} from './countdown';
import {
  buildGoogleMapsUrl,
  buildInvitationShareText,
  buildRsvpWhatsAppMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
} from './whatsapp';
import { buildIcsContent } from './calendar';
import { DEFAULT_INVITATION_CONFIG } from '../types/invitation';

test('parseLocalDateTime preserves exact local wall clock date and hour', () => {
  const parsed = parseLocalDateTime('2026-12-29T21:00');
  assert.equal(parsed.getFullYear(), 2026);
  assert.equal(parsed.getMonth(), 11);
  assert.equal(parsed.getDate(), 29);
  assert.equal(parsed.getHours(), 21);
  assert.equal(parsed.getMinutes(), 0);
});

test('calculateCountdown returns exact days, hours, minutes, and seconds', () => {
  const target = new Date(2026, 11, 29, 21, 0, 0);
  const tenDaysTwoHoursLater = new Date(
    target.getTime() - (10 * 86400 + 2 * 3600 + 15 * 60 + 42) * 1000
  );
  const result = calculateCountdown(target, tenDaysTwoHoursLater.getTime());
  assert.equal(result.isPast, false);
  assert.equal(result.days, 10);
  assert.equal(result.hours, 2);
  assert.equal(result.minutes, 15);
  assert.equal(result.seconds, 42);
});

test('calculateCountdown clamps cleanly when target date has passed', () => {
  const target = new Date(2026, 11, 29, 21, 0, 0);
  const result = calculateCountdown(target, target.getTime() + 5000);
  assert.equal(result.isPast, true);
  assert.equal(result.days, 0);
  assert.equal(result.hours, 0);
  assert.equal(result.minutes, 0);
  assert.equal(result.seconds, 0);
});

test('formatSpanishDate formats December 29, 2026 in Spanish', () => {
  const date = parseLocalDateTime('2026-12-29T21:00');
  const formatted = formatSpanishDate(date);
  assert.equal(formatted.weekday, 'Martes');
  assert.equal(formatted.day, 29);
  assert.equal(formatted.month, 'diciembre');
  assert.equal(formatted.timeLabel, '21:00 hs');
  assert.equal(padTwo(5), '05');
});

test('normalizeWhatsAppNumber handles Paraguay local and international numbers', () => {
  assert.equal(normalizeWhatsAppNumber('0981 123 456'), '595981123456');
  assert.equal(normalizeWhatsAppNumber('+595 971-555-000'), '595971555000');
  assert.equal(normalizeWhatsAppNumber('982333444'), '595982333444');
  assert.equal(normalizeWhatsAppNumber(''), '');
});

test('buildRsvpWhatsAppMessage and buildWhatsAppUrl use mother WhatsApp without guest count', () => {
  const msg = buildRsvpWhatsAppMessage(DEFAULT_INVITATION_CONFIG, {
    guestName: 'María López',
    attendance: 'attending',
    message: '¡Felices 15 años!',
  });
  assert.ok(msg.includes('Fatima Arami'));
  assert.ok(msg.includes('María López'));
  assert.ok(msg.includes('Asistencia: Sí, asistiré'));
  assert.ok(!msg.includes('persona'));
  assert.ok(msg.includes("Cooperativa Ñande Mba'e"));

  const defaultMotherUrl = buildWhatsAppUrl(DEFAULT_INVITATION_CONFIG.whatsappNumber, msg);
  assert.ok(defaultMotherUrl.startsWith('https://wa.me/595981624992?text='));

  const withoutNumber = buildWhatsAppUrl('', msg);
  assert.ok(withoutNumber.startsWith('https://wa.me/?text='));
});

test('buildInvitationShareText and Maps URL use the direct configured map link', () => {
  const share = buildInvitationShareText(DEFAULT_INVITATION_CONFIG, 'Familia González');
  assert.ok(share.includes('Para: Familia González'));
  assert.ok(share.includes('21:00 hs'));
  assert.ok(share.includes('https://maps.app.goo.gl/5NDnsLUCfZmniaH39'));

  const directMapsUrl = buildGoogleMapsUrl(
    "Cooperativa Ñande Mba'e",
    'Limpio, Paraguay',
    'https://maps.app.goo.gl/5NDnsLUCfZmniaH39'
  );
  assert.equal(directMapsUrl, 'https://maps.app.goo.gl/5NDnsLUCfZmniaH39');

  const fallbackMapsUrl = buildGoogleMapsUrl("Cooperativa Ñande Mba'e", 'Limpio, Paraguay', '');
  assert.ok(fallbackMapsUrl.includes('google.com/maps/search'));
});

test('buildIcsContent emits a valid calendar event block with direct map link', () => {
  const ics = buildIcsContent(DEFAULT_INVITATION_CONFIG);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20261229T210000'));
  assert.ok(ics.includes('SUMMARY:Mis XV Años — Fatima Arami'));
  assert.ok(ics.includes("Cooperativa Ñande Mba'e"));
  assert.ok(ics.includes('https://maps.app.goo.gl/5NDnsLUCfZmniaH39'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

test('buildGoogleMapsUrl and buildIcsContent reject unsafe URL schemes', () => {
  const unsafe = buildGoogleMapsUrl(
    "Cooperativa Ñande Mba'e",
    'Limpio, Paraguay',
    'javascript:alert(1)'
  );
  assert.ok(unsafe.startsWith('https://www.google.com/maps/search/'));

  const ics = buildIcsContent({
    ...DEFAULT_INVITATION_CONFIG,
    mapsUrl: 'data:text/html,oops',
  });
  assert.ok(!ics.includes('data:text/html'));
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
});
