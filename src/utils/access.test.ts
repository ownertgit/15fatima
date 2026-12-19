import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_INVITATION_CONFIG } from '../types/invitation';
import {
  applyPayloadToConfig,
  buildAdminUrl,
  buildGeneralGuestUrl,
  buildGuestInviteUrl,
  buildGuestInviteWhatsAppText,
  decodeBase64Url,
  encodeBase64Url,
  parseAccessFromUrl,
  sanitizeHttpUrl,
} from './access';

test('UTF-8 Base64URL round-trip preserves Spanish accents and Guarani characters', () => {
  const sample = "Familia Ñande Mba'e · ¡Felices 15 años, Fatima Arami!";
  const encoded = encodeBase64Url(sample);
  assert.ok(!encoded.includes('+'));
  assert.ok(!encoded.includes('/'));
  assert.ok(!encoded.includes('='));
  assert.equal(decodeBase64Url(encoded), sample);
});

test('parseAccessFromUrl detects admin mode via query param or hash', () => {
  assert.equal(parseAccessFromUrl('?modo=admin', '').mode, 'admin');
  assert.equal(parseAccessFromUrl('?admin=1', '').mode, 'admin');
  assert.equal(parseAccessFromUrl('', '#/admin').mode, 'admin');
  assert.equal(parseAccessFromUrl('', '').mode, 'public');
});

test('buildGuestInviteUrl encodes guest name, passes, note, and custom WhatsApp cleanly', () => {
  const config = {
    ...DEFAULT_INVITATION_CONFIG,
    whatsappNumber: '0981 555 123',
  };
  const inviteUrl = buildGuestInviteUrl(
    'https://ejemplo.app/?modo=admin',
    {
      guestName: 'Familia González',
      passes: 4,
      note: '¡Los esperamos con mucho cariño!',
    },
    config
  );
  const parsedUrl = new URL(inviteUrl);
  assert.equal(parsedUrl.searchParams.get('modo'), null);
  const access = parseAccessFromUrl(parsedUrl.search, '');
  assert.equal(access.mode, 'guest');
  assert.equal(access.payload?.n, 'Familia González');
  assert.equal(access.payload?.p, 4);
  assert.equal(access.payload?.m, '¡Los esperamos con mucho cariño!');
  assert.equal(access.payload?.w, '0981 555 123');

  const applied = applyPayloadToConfig(DEFAULT_INVITATION_CONFIG, access.payload);
  assert.equal(applied.whatsappNumber, '0981 555 123');
});

test('buildAdminUrl, buildGeneralGuestUrl, and WhatsApp share text format accurately', () => {
  assert.equal(
    buildAdminUrl('https://ejemplo.app/?invitado=abc'),
    'https://ejemplo.app/?modo=admin'
  );
  const general = buildGeneralGuestUrl('https://ejemplo.app/', DEFAULT_INVITATION_CONFIG);
  assert.equal(general, 'https://ejemplo.app/?modo=invitado');

  const msg = buildGuestInviteWhatsAppText(
    { guestName: 'Tía Carmen', passes: 2, note: 'Mesa principal' },
    'https://ejemplo.app/?invitado=xyz',
    DEFAULT_INVITATION_CONFIG
  );
  assert.ok(msg.includes('Hola Tía Carmen'));
  assert.ok(msg.includes('2 pases reservados'));
  assert.ok(msg.includes('Mesa principal'));
  assert.ok(msg.includes('https://ejemplo.app/?invitado=xyz'));
});

test('parseAccessFromUrl gracefully falls back on malformed guest token', () => {
  const access = parseAccessFromUrl('?invitado=not-valid-base64!!!', '');
  assert.equal(access.mode, 'guest');
  assert.equal(access.payload, null);
});

test('sanitizeHttpUrl rejects unsafe schemes and malformed values', () => {
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), undefined);
  assert.equal(sanitizeHttpUrl('ftp://ejemplo.com/mapa'), undefined);
  assert.equal(sanitizeHttpUrl('not-a-url'), undefined);
  assert.equal(
    sanitizeHttpUrl('https://maps.app.goo.gl/5NDnsLUCfZmniaH39'),
    'https://maps.app.goo.gl/5NDnsLUCfZmniaH39'
  );
  assert.equal(sanitizeHttpUrl('http://ejemplo.com/mapa'), 'http://ejemplo.com/mapa');
});

test('parseAccessFromUrl and applyPayloadToConfig sanitize crafted guest payloads', () => {
  const crafted = encodeBase64Url(
    JSON.stringify({
      n: 'A'.repeat(160),
      p: 99,
      m: 'B'.repeat(400),
      v: 'C'.repeat(200),
      d: 'no-es-fecha',
      g: 'javascript:alert(1)',
      w: '+595 981 abc 123!',
    })
  );
  const access = parseAccessFromUrl(`?invitado=${crafted}`, '');
  assert.equal(access.mode, 'guest');
  assert.ok(access.payload);
  assert.equal(access.payload.n.length, 80);
  assert.equal(access.payload.p, 20);
  assert.equal(access.payload.m?.length, 200);
  assert.equal(access.payload.v?.length, 100);
  assert.equal(access.payload.d, undefined);
  assert.equal(access.payload.g, undefined);
  assert.equal(access.payload.w, '+595 981  123');

  const applied = applyPayloadToConfig(DEFAULT_INVITATION_CONFIG, {
    n: 'Test',
    p: 2,
    g: 'data:text/html,oops',
  });
  assert.equal(applied.mapsUrl, DEFAULT_INVITATION_CONFIG.mapsUrl);
});

test('parseAccessFromUrl rejects array JSON and oversized guest tokens', () => {
  const arrayToken = encodeBase64Url(JSON.stringify(['no', 'object']));
  assert.equal(parseAccessFromUrl(`?invitado=${arrayToken}`, '').payload, null);

  const oversizedToken = 'a'.repeat(5000);
  const access = parseAccessFromUrl(`?invitado=${oversizedToken}`, '');
  assert.equal(access.mode, 'guest');
  assert.equal(access.payload, null);
});
