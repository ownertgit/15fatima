import { useEffect, useMemo, useState } from 'react';
import { calculateCountdown, formatSpanishDate, padTwo, parseLocalDateTime } from '../utils/countdown';

interface CountdownBandProps {
  eventDateTime: string;
  honoreeName: string;
}

export function CountdownBand({ eventDateTime, honoreeName }: CountdownBandProps) {
  const targetDate = useMemo(() => parseLocalDateTime(eventDateTime), [eventDateTime]);
  const formatted = useMemo(() => formatSpanishDate(targetDate), [targetDate]);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = calculateCountdown(targetDate, nowMs);

  const units = [
    { label: 'Días', value: padTwo(parts.days) },
    { label: 'Horas', value: padTwo(parts.hours) },
    { label: 'Minutos', value: padTwo(parts.minutes) },
    { label: 'Segundos', value: padTwo(parts.seconds) },
  ];

  return (
    <section
      aria-label="Cuenta regresiva para la celebración"
      className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20"
    >
      <div className="rounded-2xl border border-[#B58D46]/30 bg-white/80 px-6 py-8 shadow-[0_14px_40px_-30px_rgba(92,50,60,0.22)] sm:px-10 sm:py-10">
        <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-editorial text-2xl font-medium text-[#3A2628] sm:text-3xl">
              {parts.isPast ? '¡Llegó el gran día!' : 'Cuenta regresiva'}
            </p>
            <p className="mt-1 text-sm text-[#6E5155]">
              {parts.isPast
                ? `Celebremos juntos los XV años de ${honoreeName}.`
                : `Nos reencontramos el ${formatted.day} de ${formatted.month} a las ${formatted.timeLabel}.`}
            </p>
          </div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#8A6526]">
            {formatted.weekday} · {formatted.year}
          </p>
        </div>

        <div
          className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#B58D46]/25"
          data-testid="countdown-grid"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col items-center justify-center rounded-xl border border-[#B58D46]/20 bg-[#FAF2EE]/60 px-4 py-5 sm:rounded-none sm:border-0 sm:bg-transparent sm:py-3"
            >
              <span className="font-editorial tabular-nums text-4xl font-medium text-[#3A2628] sm:text-5xl lg:text-6xl">
                {unit.value}
              </span>
              <span className="mt-1.5 text-xs font-medium tracking-[0.14em] text-[#8A6526]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
