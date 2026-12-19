import { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2 } from 'lucide-react';
import type { CardFormat, CardStyleId, InvitationConfig } from '../types/invitation';
import { CARD_THEMES, renderInvitationCardPng } from '../utils/cardCanvas';
import { formatSpanishDate, parseLocalDateTime } from '../utils/countdown';
import { buildInvitationShareText } from '../utils/whatsapp';
import { CornerSprig, GoldDivider } from './BotanicalOrnament';

interface CardStudioSectionProps {
  config: InvitationConfig;
  portraitSrc: string;
  onNotify: (message: string) => void;
}

const STYLE_ORDER: CardStyleId[] = ['clasica', 'rosa', 'gala'];

export function CardStudioSection({
  config,
  portraitSrc,
  onNotify,
}: CardStudioSectionProps) {
  const [selectedStyle, setSelectedStyle] = useState<CardStyleId>('clasica');
  const [format, setFormat] = useState<CardFormat>('story');
  const [guestDedication, setGuestDedication] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [previewImgError, setPreviewImgError] = useState(false);

  useEffect(() => {
    setPreviewImgError(false);
  }, [portraitSrc]);

  const theme = CARD_THEMES[selectedStyle];
  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);

  const handleDownloadPng = async () => {
    setIsDownloading(true);
    try {
      const dataUrl = await renderInvitationCardPng({
        config,
        styleId: selectedStyle,
        format,
        photoSrc: portraitSrc,
        guestDedication,
      });
      const anchor = document.createElement('a');
      const slug = config.honoreeName.toLowerCase().replace(/\s+/g, '-');
      anchor.href = dataUrl;
      anchor.download = `invitacion-${slug}-${selectedStyle}-${format}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      onNotify(`Tarjeta "${theme.name}" descargada en alta resolución.`);
    } catch {
      onNotify('No se pudo generar la imagen. Intenta nuevamente.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyShareText = async () => {
    const text = buildInvitationShareText(config, guestDedication);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      onNotify('Texto de invitación copiado para compartir por WhatsApp.');
      window.setTimeout(() => setCopiedText(false), 2400);
    } catch {
      onNotify('No se pudo copiar automáticamente.');
    }
  };

  return (
    <section
      id="tarjetas"
      className="border-y border-[#B58D46]/20 bg-[#FAF2EE]/75 py-12 lg:py-14"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#8A6526]">
              Tarjetas para compartir
            </p>
            <h2
              className="mt-2 font-editorial text-[clamp(2.1rem,4vw,3.15rem)] leading-tight font-medium text-[#3A2628]"
              style={{ textWrap: 'balance' }}
            >
              Elegí tu diseño y descargalo en PNG
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6E5155] sm:text-base">
              Personalizá la dedicatoria para cada familia o invitado y bajá la tarjeta lista para enviar por WhatsApp o publicar en estados.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Controls column */}
          <div className="space-y-7 lg:col-span-5">
            <div>
              <span className="text-xs font-medium tracking-[0.12em] text-[#8A6526]">
                1. Estilo de tarjeta
              </span>
              <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Estilo de tarjeta">
                {STYLE_ORDER.map((id) => {
                  const item = CARD_THEMES[id];
                  const active = selectedStyle === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedStyle(id)}
                      className={`flex w-full cursor-pointer items-center gap-4 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526] ${
                        active
                          ? 'border-[#8A6526] bg-white shadow-sm'
                          : 'border-[#B58D46]/25 bg-white/55 hover:border-[#B58D46]/60 hover:bg-white/90'
                      }`}
                    >
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border"
                        style={{
                          backgroundColor: item.bg,
                          borderColor: item.border,
                          color: item.titleColor,
                        }}
                        aria-hidden="true"
                      >
                        <span className="font-editorial text-lg font-medium">XV</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[#3A2628]">
                          {item.name}
                        </span>
                        <span className="mt-0.5 block text-xs leading-snug text-[#6E5155]">
                          {item.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-xs font-medium tracking-[0.12em] text-[#8A6526]">
                2. Formato
              </span>
              <div className="mt-3 inline-flex w-full rounded-xl border border-[#B58D46]/30 bg-white/70 p-1">
                <button
                  type="button"
                  onClick={() => setFormat('story')}
                  className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#8A6526] ${
                    format === 'story'
                      ? 'bg-[#3A2628] text-[#FDF8F6] shadow-sm'
                      : 'text-[#6E5155] hover:text-[#3A2628]'
                  }`}
                >
                  Estado / WhatsApp (9:16)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('feed')}
                  className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#8A6526] ${
                    format === 'feed'
                      ? 'bg-[#3A2628] text-[#FDF8F6] shadow-sm'
                      : 'text-[#6E5155] hover:text-[#3A2628]'
                  }`}
                >
                  Tarjeta clásica (4:5)
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="guest-dedication"
                className="text-xs font-medium tracking-[0.12em] text-[#8A6526]"
              >
                3. Dedicatoria personalizada (opcional)
              </label>
              <input
                id="guest-dedication"
                type="text"
                value={guestDedication}
                onChange={(e) => setGuestDedication(e.target.value)}
                placeholder="Ej: Familia González"
                maxLength={50}
                className="mt-2.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-4 py-2.5 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isDownloading}
                className="gold-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 disabled:cursor-wait disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
              >
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isDownloading ? 'Generando...' : 'Descargar tarjeta PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareText}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#B58D46]/45 bg-white px-5 py-3 text-sm font-medium text-[#3A2628] transition-colors hover:border-[#8A6526] hover:bg-[#F7E3E7]/50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
              >
                {copiedText ? (
                  <Check className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
                )}
                <span>{copiedText ? 'Texto copiado' : 'Copiar texto'}</span>
              </button>
            </div>
          </div>

          {/* Live visual card preview */}
          <div className="flex justify-center lg:col-span-7">
            <div
              data-testid="card-preview"
              data-style={selectedStyle}
              data-format={format}
              className={`relative w-full overflow-hidden rounded-xl p-3.5 shadow-[0_28px_70px_-32px_rgba(62,32,39,0.38)] transition-colors duration-300 ${
                format === 'story' ? 'max-w-[335px] aspect-[9/16]' : 'max-w-[390px] aspect-[4/5]'
              }`}
              style={{
                background: `linear-gradient(155deg, ${theme.bg} 0%, ${theme.bgSecondary} 100%)`,
              }}
            >
              {/* Double hairline foil frame */}
              <div
                className="relative flex h-full w-full flex-col items-center justify-between border px-4 py-4.5 text-center"
                style={{ borderColor: theme.border }}
              >
                <div
                  className="pointer-events-none absolute inset-1.5 border"
                  style={{ borderColor: theme.borderInner }}
                />

                <CornerSprig className="absolute top-1.5 left-1.5 h-5 w-5 opacity-70" />
                <CornerSprig className="absolute top-1.5 right-1.5 h-5 w-5 rotate-90 opacity-70" />
                <CornerSprig className="absolute bottom-1.5 left-1.5 h-5 w-5 -rotate-90 opacity-70" />
                <CornerSprig className="absolute right-1.5 bottom-1.5 h-5 w-5 rotate-180 opacity-70" />

                {/* Top title lockup */}
                <div className="relative z-10 w-full">
                  <p
                    className="font-editorial text-sm italic tracking-wide"
                    style={{ color: theme.kickerColor }}
                  >
                    {config.eventTitle}
                  </p>
                  <p
                    className="font-editorial text-[28px] leading-tight font-medium sm:text-[32px]"
                    style={{ color: theme.titleColor }}
                  >
                    {config.honoreeName}
                  </p>
                  <GoldDivider className="mt-1 scale-75" />
                </div>

                {/* Arch portrait */}
                <div
                  className={`relative z-10 overflow-hidden rounded-t-full border-2 p-1 ${
                    format === 'story'
                      ? guestDedication.trim()
                        ? 'h-[37%] w-[58%]'
                        : 'h-[40%] w-[62%]'
                      : guestDedication.trim()
                        ? 'h-[37%] w-[49%]'
                        : 'h-[40%] w-[52%]'
                  }`}
                  style={{ borderColor: theme.border, backgroundColor: theme.matColor }}
                >
                  <div className="h-full w-full overflow-hidden rounded-t-full">
                    {!previewImgError ? (
                      <img
                        src={portraitSrc}
                        alt={`Vista previa de tarjeta de ${config.honoreeName}`}
                        referrerPolicy="no-referrer"
                        onError={() => setPreviewImgError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-2">
                        <span
                          className="font-editorial text-lg italic"
                          style={{ color: theme.kickerColor }}
                        >
                          {config.honoreeName}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom info lockup */}
                <div className="relative z-10 w-full space-y-1.5">
                  {guestDedication.trim() && (
                    <p
                      className="truncate px-2 text-xs font-medium tracking-wide"
                      style={{ color: theme.kickerColor }}
                    >
                      Para: {guestDedication.trim()}
                    </p>
                  )}
                  <p
                    className="mx-auto max-w-[235px] font-editorial text-[12.5px] leading-snug italic sm:text-[13.5px]"
                    style={{ color: theme.bodyColor }}
                  >
                    Te espero para celebrar juntos una noche mágica e inolvidable.
                  </p>

                  <div
                    className="mx-auto my-1.5 w-4/5 border-y py-1.5"
                    style={{ borderColor: theme.borderInner }}
                  >
                    <p
                      className="font-editorial text-xl font-medium leading-none sm:text-[22px]"
                      style={{ color: theme.titleColor }}
                    >
                      {formatted.day} de {formatted.month}
                    </p>
                    <p
                      className="mt-1 text-[10.5px] font-medium tracking-wider"
                      style={{ color: theme.kickerColor }}
                    >
                      {formatted.weekday} · {formatted.timeLabel}
                    </p>
                  </div>

                  <div>
                    <p
                      className="text-[11.5px] font-semibold"
                      style={{ color: theme.titleColor }}
                    >
                      {config.venueName}
                    </p>
                    <p
                      className="text-[10.5px]"
                      style={{ color: theme.mutedColor }}
                    >
                      {config.venueCity} · {config.dressCode}
                    </p>
                  </div>

                  <p
                    className="pt-0.5 font-editorial text-[11px] italic"
                    style={{ color: theme.kickerColor }}
                  >
                    Confirmá tu asistencia por WhatsApp
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
