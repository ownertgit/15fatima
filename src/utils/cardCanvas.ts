import type { CardFormat, CardStyleId, InvitationConfig } from '../types/invitation';
import { formatSpanishDate, parseLocalDateTime } from './countdown';

export interface CardThemePalette {
  id: CardStyleId;
  name: string;
  description: string;
  bg: string;
  bgSecondary: string;
  border: string;
  borderInner: string;
  titleColor: string;
  kickerColor: string;
  bodyColor: string;
  mutedColor: string;
  accentColor: string;
  matColor: string;
}

export const CARD_THEMES: Record<CardStyleId, CardThemePalette> = {
  clasica: {
    id: 'clasica',
    name: 'Clásica Dorada',
    description: 'Marfil cálido con doble marco dorado y tipografía editorial.',
    bg: '#FDF8F6',
    bgSecondary: '#F6E7E2',
    border: '#B89043',
    borderInner: 'rgba(184, 144, 67, 0.45)',
    titleColor: '#3A2628',
    kickerColor: '#8A6526',
    bodyColor: '#563D40',
    mutedColor: '#7A5E62',
    accentColor: '#B58D46',
    matColor: '#F2DCE1',
  },
  rosa: {
    id: 'rosa',
    name: 'Rosa Pastel',
    description: 'Fondo blush empolvado con acentos en oro rosado y aire romántico.',
    bg: '#F8E5EA',
    bgSecondary: '#FDF4F6',
    border: '#A97A42',
    borderInner: 'rgba(169, 122, 66, 0.42)',
    titleColor: '#4A2B32',
    kickerColor: '#8E4F5E',
    bodyColor: '#5E3B42',
    mutedColor: '#7B565F',
    accentColor: '#9C6270',
    matColor: '#FFFFFF',
  },
  gala: {
    id: 'gala',
    name: 'Noche de Gala',
    description: 'Ciruela profundo con letras en champagne dorado para alto contraste.',
    bg: '#3B2027',
    bgSecondary: '#2B151B',
    border: '#D8BE86',
    borderInner: 'rgba(216, 190, 134, 0.42)',
    titleColor: '#F9ECE6',
    kickerColor: '#DFC58C',
    bodyColor: '#EADAD5',
    mutedColor: '#CBB1B6',
    accentColor: '#DFC58C',
    matColor: '#4D2B34',
  },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function wrapCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let y = startY;
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, cx, y);
      line = word;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, cx, y);
    y += lineHeight;
  }
  return y;
}

/**
 * Renders a crisp high-resolution PNG invitation card for download and sharing on WhatsApp.
 */
export async function renderInvitationCardPng(options: {
  config: InvitationConfig;
  styleId: CardStyleId;
  format: CardFormat;
  photoSrc: string;
  guestDedication?: string;
}): Promise<string> {
  const { config, styleId, format, photoSrc, guestDedication } = options;
  const theme = CARD_THEMES[styleId];
  const width = 1080;
  const height = format === 'story' ? 1920 : 1350;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo de la tarjeta.');
  }

  // Soft gradient canvas background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, theme.bg);
  bgGrad.addColorStop(1, theme.bgSecondary);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Outer & inner hairline gold borders
  const pad = format === 'story' ? 60 : 50;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  ctx.strokeStyle = theme.borderInner;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(pad + 18, pad + 18, width - (pad + 18) * 2, height - (pad + 18) * 2);

  // Corner diamonds
  const drawDiamond = (cx: number, cy: number, size: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = theme.accentColor;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  };
  drawDiamond(pad, pad, 12);
  drawDiamond(width - pad, pad, 12);
  drawDiamond(pad, height - pad, 12);
  drawDiamond(width - pad, height - pad, 12);

  const cx = width / 2;
  const isStory = format === 'story';

  const maxTextW = width - pad * 2 - 110;

  // Kicker
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = theme.kickerColor;
  ctx.font = `italic 500 ${isStory ? 44 : 36}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(config.eventTitle, cx, isStory ? 185 : 145, maxTextW);

  // Honoree Name
  ctx.fillStyle = theme.titleColor;
  ctx.font = `500 ${isStory ? 112 : 90}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(config.honoreeName, cx, isStory ? 285 : 225, maxTextW);

  // Decorative hairline with diamond divider
  const divY = isStory ? 360 : 285;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 180, divY);
  ctx.lineTo(cx - 24, divY);
  ctx.moveTo(cx + 24, divY);
  ctx.lineTo(cx + 180, divY);
  ctx.stroke();
  drawDiamond(cx, divY, 10);

  // Arch-framed portrait
  const archW = isStory ? 560 : 410;
  const archH = isStory ? 680 : 475;
  const archX = cx - archW / 2;
  const archY = isStory ? 425 : 335;

  // Outer arch halo
  drawArchPath(ctx, archX - 16, archY - 16, archW + 32, archH + 32);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner mat
  drawArchPath(ctx, archX, archY, archW, archH);
  ctx.fillStyle = theme.matColor;
  ctx.fill();

  try {
    const img = await loadImage(photoSrc);
    ctx.save();
    drawArchPath(ctx, archX, archY, archW, archH);
    ctx.clip();

    // Object-cover biased slightly toward top so face is beautifully framed
    const imgRatio = img.width / img.height;
    const boxRatio = archW / archH;
    let drawW = archW;
    let drawH = archH;
    let offsetX = archX;
    let offsetY = archY;

    if (imgRatio > boxRatio) {
      drawH = archH;
      drawW = archH * imgRatio;
      offsetX = archX - (drawW - archW) / 2;
    } else {
      drawW = archW;
      drawH = archW / imgRatio;
      offsetY = archY - (drawH - archH) * 0.22;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  } catch {
    // Graceful fallback keeps card complete if image fails to load
    ctx.fillStyle = theme.kickerColor;
    ctx.font = 'italic 48px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(config.honoreeName, cx, archY + archH / 2, archW - 40);
  }

  // Optional Guest Dedication
  let cursorY = archY + archH + (isStory ? 92 : 68);
  if (guestDedication && guestDedication.trim()) {
    ctx.fillStyle = theme.kickerColor;
    ctx.font = `500 ${isStory ? 30 : 25}px "DM Sans", sans-serif`;
    ctx.fillText(`Para: ${guestDedication.trim()}`, cx, cursorY, maxTextW);
    cursorY += isStory ? 62 : 48;
  }

  // Invitation quote
  ctx.fillStyle = theme.bodyColor;
  ctx.font = `italic 400 ${isStory ? 36 : 29}px "Cormorant Garamond", Georgia, serif`;
  cursorY = wrapCenteredText(
    ctx,
    'Te espero para celebrar juntos una noche mágica e inolvidable.',
    cx,
    cursorY,
    width - pad * 2 - 150,
    isStory ? 46 : 36
  );

  // Date & Time Lockup
  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);

  const dateY = Math.max(cursorY + (isStory ? 56 : 34), isStory ? 1390 : 1015);
  ctx.strokeStyle = theme.borderInner;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(cx - 280, dateY - 46);
  ctx.lineTo(cx + 280, dateY - 46);
  ctx.stroke();

  ctx.fillStyle = theme.titleColor;
  ctx.font = `500 ${isStory ? 64 : 52}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(`${formatted.day} de ${formatted.month}`, cx, dateY, maxTextW);

  ctx.fillStyle = theme.kickerColor;
  ctx.font = `500 ${isStory ? 34 : 28}px "DM Sans", sans-serif`;
  ctx.fillText(`${formatted.weekday} · ${formatted.timeLabel}`, cx, dateY + (isStory ? 64 : 50), maxTextW);

  ctx.strokeStyle = theme.borderInner;
  ctx.beginPath();
  ctx.moveTo(cx - 280, dateY + (isStory ? 108 : 88));
  ctx.lineTo(cx + 280, dateY + (isStory ? 108 : 88));
  ctx.stroke();

  // Venue
  ctx.fillStyle = theme.titleColor;
  ctx.font = `600 ${isStory ? 34 : 28}px "DM Sans", sans-serif`;
  ctx.fillText(config.venueName, cx, dateY + (isStory ? 168 : 138), maxTextW);

  ctx.fillStyle = theme.mutedColor;
  ctx.font = `400 ${isStory ? 28 : 24}px "DM Sans", sans-serif`;
  ctx.fillText(
    `${config.venueCity} · ${config.dressCode}`,
    cx,
    dateY + (isStory ? 216 : 178),
    maxTextW
  );

  // Subtle RSVP footer line
  ctx.fillStyle = theme.kickerColor;
  ctx.font = `italic 500 ${isStory ? 32 : 26}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('Confirmá tu asistencia por WhatsApp', cx, height - pad - (isStory ? 76 : 56), maxTextW);

  return canvas.toDataURL('image/png');
}
