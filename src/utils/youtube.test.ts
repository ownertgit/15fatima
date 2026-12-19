import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_YOUTUBE_MUSIC_URL,
  DEFAULT_YOUTUBE_START_SECONDS,
  DEFAULT_YOUTUBE_VIDEO_ID,
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  extractYouTubeVideoId,
  formatSecondsMmSs,
  parseTimeTokenToSeconds,
  parseYouTubeStartSeconds,
} from './youtube';

test('extractYouTubeVideoId parses the user YouTube link and standard formats', () => {
  assert.equal(extractYouTubeVideoId(DEFAULT_YOUTUBE_MUSIC_URL), DEFAULT_YOUTUBE_VIDEO_ID);
  assert.equal(
    extractYouTubeVideoId('https://www.youtube.com/watch?v=j3ObHjm1fAE&t=40s'),
    'j3ObHjm1fAE'
  );
  assert.equal(
    extractYouTubeVideoId('https://www.youtube.com/embed/j3ObHjm1fAE?start=40'),
    'j3ObHjm1fAE'
  );
  assert.equal(
    extractYouTubeVideoId('https://youtube.com/shorts/j3ObHjm1fAE'),
    'j3ObHjm1fAE'
  );
  assert.equal(extractYouTubeVideoId('j3ObHjm1fAE'), 'j3ObHjm1fAE');
});

test('extractYouTubeVideoId rejects unsafe schemes and non-YouTube hosts', () => {
  assert.equal(extractYouTubeVideoId('javascript:alert(1)'), null);
  assert.equal(extractYouTubeVideoId('https://evil.example/watch?v=j3ObHjm1fAE'), null);
  assert.equal(extractYouTubeVideoId('https://youtu.be/too-short'), null);
  assert.equal(extractYouTubeVideoId(''), null);
});

test('parseTimeTokenToSeconds and parseYouTubeStartSeconds handle numeric and hms formats', () => {
  assert.equal(parseTimeTokenToSeconds('40'), 40);
  assert.equal(parseTimeTokenToSeconds('40s'), 40);
  assert.equal(parseTimeTokenToSeconds('1m20s'), 80);
  assert.equal(parseTimeTokenToSeconds('1h2m3s'), 3723);
  assert.equal(parseTimeTokenToSeconds('bad'), null);

  assert.equal(parseYouTubeStartSeconds(DEFAULT_YOUTUBE_MUSIC_URL), 40);
  assert.equal(
    parseYouTubeStartSeconds('https://youtu.be/j3ObHjm1fAE?t=1m15s'),
    75
  );
  assert.equal(
    parseYouTubeStartSeconds('https://www.youtube.com/watch?v=j3ObHjm1fAE&start=52'),
    52
  );
});

test('buildYouTubeEmbedUrl and buildYouTubeWatchUrl enforce start=40 and safe params', () => {
  const embed = buildYouTubeEmbedUrl(
    DEFAULT_YOUTUBE_VIDEO_ID,
    DEFAULT_YOUTUBE_START_SECONDS,
    { origin: 'https://ejemplo.app/ruta?x=1' }
  );
  const parsed = new URL(embed);
  assert.equal(parsed.origin, 'https://www.youtube.com');
  assert.equal(parsed.pathname, '/embed/j3ObHjm1fAE');
  assert.equal(parsed.searchParams.get('start'), '40');
  assert.equal(parsed.searchParams.get('autoplay'), '1');
  assert.equal(parsed.searchParams.get('enablejsapi'), '1');
  assert.equal(parsed.searchParams.get('playsinline'), '1');
  assert.equal(parsed.searchParams.get('origin'), 'https://ejemplo.app');

  const noAuto = new URL(
    buildYouTubeEmbedUrl(DEFAULT_YOUTUBE_VIDEO_ID, 40, { autoplay: false })
  );
  assert.equal(noAuto.searchParams.get('autoplay'), '0');

  assert.equal(
    buildYouTubeWatchUrl(DEFAULT_YOUTUBE_VIDEO_ID, 40),
    'https://youtu.be/j3ObHjm1fAE?t=40'
  );
  assert.equal(formatSecondsMmSs(40), '0:40');
  assert.equal(formatSecondsMmSs(125), '2:05');
});
