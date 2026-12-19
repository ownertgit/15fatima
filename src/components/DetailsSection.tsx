import { useState } from 'react';
import { CalendarPlus, Check, Copy, ExternalLink, MapPin, Clock, Sparkles } from 'lucide-react';
import { DEFAULT_SCHEDULE, type InvitationConfig } from '../types/invitation';
import { formatSpanishDate, parseLocalDateTime } from '../utils/countdown';
import { buildGoogleMapsUrl } from '../utils/whatsapp';
import { downloadIcsFile } from '../utils/calendar';

interface DetailsSectionProps {
  config: InvitationConfig;
  onCalendarDownloaded: () => void;
  onCopyLocation: (message: string) => void;
}

export function DetailsSection({
  config,
  onCalendarDownloaded,
  onCopyLocation,
}: DetailsSectionProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const target = parseLocalDateTime(config.eventDateTime);
  const formatted = formatSpanishDate(target);
  const mapsUrl = buildGoogleMapsUrl(config.venueName, config.venueCity, config.mapsUrl);

  const handleCopyLocation = async () => {
    try {
      await navigator.clipboard.writeText(mapsUrl);
      setCopiedLink(true);
      onCopyLocation('Enlace de ubicación copiado.');
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      onCopyLocation('No se pudo copiar el enlace.');
    }
  };

  const handleDownloadIcs = () => {
    downloadIcsFile(config);
    onCalendarDownloaded();
  };

  return (
    <section
      id="detalles"
      className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8A6526]">
          Detalles de la velada
        </p>
        <h2
          className="mt-2 font-editorial text-[clamp(2.1rem,4vw,3.15rem)] leading-tight font-medium text-[#3A2628]"
          style={{ textWrap: 'balance' }}
        >
          Fecha, lugar y programa de la noche
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left key venue & time details */}
        <div className="rounded-2xl border border-[#B58D46]/30 bg-white/85 p-7 sm:p-9 lg:col-span-7">
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#8A6526]">
                <Clock className="h-4 w-4 text-[#B58D46]" aria-hidden="true" />
                <span>Fecha y hora</span>
              </div>
              <p className="mt-2.5 font-editorial text-3xl font-medium text-[#3A2628]">
                {formatted.day} de {formatted.month}
              </p>
              <p className="mt-1 text-sm text-[#6E5155]">
                {formatted.weekday} {formatted.year} ·{' '}
                <span className="tabular-nums font-medium text-[#3A2628]">
                  {formatted.timeLabel}
                </span>
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#8A6526]">
                <MapPin className="h-4 w-4 text-[#B58D46]" aria-hidden="true" />
                <span>Salón de eventos</span>
              </div>
              <p className="mt-2.5 font-editorial text-3xl font-medium text-[#3A2628]">
                {config.venueName}
              </p>
              <p className="mt-1 text-sm text-[#6E5155]">{config.venueCity}</p>
            </div>
          </div>

          <div className="mt-7 border-t border-[#B58D46]/20 pt-6">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#8A6526]">
              <Sparkles className="h-4 w-4 text-[#B58D46]" aria-hidden="true" />
              <span>Código de vestimenta</span>
            </div>
            <p className="mt-2 text-base font-medium text-[#3A2628]">
              {config.dressCode}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#6E5155]">
              Tonos cálidos, neutros, pastel y acentos metálicos armonizan con la ambientación de la fiesta.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Abrir ubicación en el mapa</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyLocation}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B58D46]/45 bg-[#FDF8F6] px-4 py-2.5 text-sm font-medium text-[#3A2628] transition-colors hover:border-[#8A6526] hover:bg-[#F7E3E7]/70 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
            >
              {copiedLink ? (
                <Check className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
              )}
              <span>{copiedLink ? 'Copiado' : 'Copiar mapa'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B58D46]/45 bg-[#FDF8F6] px-5 py-2.5 text-sm font-medium text-[#3A2628] transition-colors hover:border-[#8A6526] hover:bg-[#F7E3E7]/70 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
            >
              <CalendarPlus className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
              <span>Guardar en calendario</span>
            </button>
          </div>
        </div>

        {/* Right itinerary list */}
        <div className="rounded-2xl border border-[#B58D46]/25 bg-[#F7E3E7]/45 p-7 sm:p-9 lg:col-span-5">
          <h3 className="font-editorial text-2xl font-medium text-[#3A2628]">
            Programa de la noche
          </h3>
          <ol className="mt-6 space-y-5">
            {DEFAULT_SCHEDULE.map((item, idx) => (
              <li
                key={item.title}
                className={`flex gap-4 ${
                  idx < DEFAULT_SCHEDULE.length - 1
                    ? 'border-b border-[#B58D46]/20 pb-5'
                    : ''
                }`}
              >
                <span className="tabular-nums text-sm font-semibold text-[#8A6526] whitespace-nowrap shrink-0 pt-0.5">
                  {item.time}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#3A2628]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#6E5155]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
