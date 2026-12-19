import { useEffect, useState } from 'react';
import type { InvitationConfig } from '../types/invitation';
import { formatSpanishDate, parseLocalDateTime } from '../utils/countdown';
import { GoldDivider } from './BotanicalOrnament';

interface HeroSectionProps {
  config: InvitationConfig;
  portraitSrc: string;
  onOpenPortrait: () => void;
  guestGreeting?: { name: string; passes: number; note?: string } | null;
  hideCardsLink?: boolean;
}

export function HeroSection({
  config,
  portraitSrc,
  onOpenPortrait,
  guestGreeting,
  hideCardsLink = false,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [portraitSrc]);

  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);

  return (
    <section
      id="inicio"
      className="mx-auto max-w-6xl px-5 pt-7 pb-10 sm:px-8 lg:pt-12 lg:pb-14"
    >
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial typography column */}
        <div className="flex min-w-0 flex-col justify-center lg:col-span-7 lg:pr-4">
          <div className="mb-3 flex items-center gap-3 text-sm font-medium tracking-[0.14em] text-[#8A6526] lg:mb-5">
            <span className="h-px w-8 shrink-0 bg-[#B58D46]" aria-hidden="true" />
            <span className="[overflow-wrap:anywhere]">{config.eventTitle}</span>
          </div>

          <h1
            className="font-editorial text-[clamp(3.1rem,7vw,5.4rem)] leading-[0.98] font-medium tracking-tight text-[#3A2628] [overflow-wrap:anywhere]"
            style={{ textWrap: 'balance' }}
          >
            {config.honoreeName}
          </h1>

          {guestGreeting && guestGreeting.name && (
            <div
              data-testid="guest-greeting-banner"
              className="mt-4 max-w-full overflow-hidden border-y border-[#B58D46]/30 bg-[#F7E3E7]/45 px-4 py-3 text-sm text-[#3A2628]"
            >
              <p className="font-editorial text-xl font-medium text-[#3A2628] [overflow-wrap:anywhere]">
                Invitación especial para {guestGreeting.name}
              </p>
              <p className="mt-0.5 text-xs text-[#8A6526] [overflow-wrap:anywhere]">
                {guestGreeting.passes === 1
                  ? '1 pase reservado'
                  : `${guestGreeting.passes} pases reservados`}
                {guestGreeting.note ? ` · ${guestGreeting.note}` : ''}
              </p>
            </div>
          )}

          {config.parentsLine.trim() && (
            <p className="mt-3 text-sm font-medium text-[#8D4F5D]">
              Con el amor de {config.parentsLine.trim()}
            </p>
          )}

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#5E4448] sm:mt-6 sm:text-[17px]">
            {config.invitationMessage}
          </p>

          {/* Clean unboxed metadata strip with no orphan middle dots */}
          <div className="mt-5 flex flex-col gap-1.5 border-y border-[#B58D46]/25 py-3.5 text-sm text-[#3A2628] sm:mt-7 sm:py-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-medium whitespace-nowrap">{formatted.fullLabel}</span>
              <span className="text-[#B58D46]" aria-hidden="true">·</span>
              <span className="tabular-nums font-medium whitespace-nowrap">{formatted.timeLabel}</span>
            </div>
            <p className="text-[#6E5155]">
              {config.venueName}, {config.venueCity}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
            <a
              href="#asistencia"
              className="gold-btn inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 sm:px-7 sm:py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
            >
              Confirmar asistencia
            </a>
            <a
              href={hideCardsLink ? '#detalles' : '#tarjetas'}
              className="inline-flex items-center justify-center rounded-full border border-[#B58D46]/45 bg-white/70 px-5 py-2.5 text-sm font-medium text-[#3A2628] transition-colors hover:border-[#8A6526] hover:bg-[#F7E3E7]/60 whitespace-nowrap shrink-0 sm:px-6 sm:py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
            >
              {hideCardsLink ? 'Ver ubicación' : 'Ver tarjetas'}
            </a>
          </div>
        </div>

        {/* Right arch-framed portrait matching editorial height */}
        <div className="order-first flex justify-center lg:order-last lg:col-span-5 lg:justify-end">
          <div className="relative w-full max-w-[300px] rounded-t-[170px] rounded-b-2xl border border-[#B58D46]/50 bg-[#F7E3E7]/55 p-2.5 shadow-[0_24px_60px_-28px_rgba(92,50,60,0.28)] sm:max-w-[390px] sm:rounded-t-[200px] sm:p-3 lg:max-w-[430px] lg:rounded-t-[220px]">
            <div className="h-full w-full overflow-hidden rounded-t-[160px] rounded-b-xl border border-[#D8BE86]/65 bg-[#FFFFFF] sm:rounded-t-[188px] lg:rounded-t-[208px]">
              <button
                type="button"
                onClick={onOpenPortrait}
                aria-label={`Ampliar retrato principal de ${config.honoreeName}`}
                className="group relative block h-full min-h-[340px] w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526] sm:min-h-[430px] lg:min-h-[470px]"
              >
                {!imgError ? (
                  <img
                    src={portraitSrc}
                    alt={`Retrato oficial de ${config.honoreeName} celebrando sus XV años con globo estrella rosa y pastel`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full min-h-[420px] w-full flex-col items-center justify-center bg-gradient-to-b from-[#F7E3E7] to-[#FAF2EE] p-8 text-center">
                    <span className="font-editorial text-4xl italic text-[#8D4F5D]">
                      {config.honoreeName}
                    </span>
                    <span className="mt-2 text-xs text-[#6E5155]">
                      {formatted.shortLabel} · {formatted.timeLabel}
                    </span>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2F1A1E]/75 via-[#2F1A1E]/20 to-transparent px-5 pt-12 pb-4 text-left">
                  <p className="font-editorial text-xl italic text-white">
                    {config.honoreeName}
                  </p>
                  <p className="text-xs text-[#F5E6D6]">
                    {formatted.day} de {formatted.month} · {formatted.timeLabel}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <GoldDivider className="mt-12 lg:mt-14" />
    </section>
  );
}
