export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalMs: number;
}

const SPANISH_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const SPANISH_WEEKDAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

/**
 * Parses a local datetime string ("YYYY-MM-DDTHH:mm") without UTC offset drift.
 */
export function parseLocalDateTime(dateTimeStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(dateTimeStr.trim());
  if (!match) {
    const parsed = new Date(dateTimeStr);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
    return new Date(2026, 11, 29, 21, 0, 0);
  }
  const [, year, month, day, hour, minute] = match;
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    0,
    0
  );
}

/**
 * Computes remaining days, hours, minutes, and seconds from `nowMs` until `targetDate`.
 */
export function calculateCountdown(targetDate: Date, nowMs: number): CountdownParts {
  const diff = targetDate.getTime() - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      totalMs: 0,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
    totalMs: diff,
  };
}

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function formatSpanishDate(date: Date): {
  weekday: string;
  day: number;
  month: string;
  year: number;
  timeLabel: string;
  fullLabel: string;
  shortLabel: string;
} {
  const weekday = SPANISH_WEEKDAYS[date.getDay()];
  const day = date.getDate();
  const month = SPANISH_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  const timeLabel = `${padTwo(date.getHours())}:${padTwo(date.getMinutes())} hs`;
  const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);

  return {
    weekday: capitalizedWeekday,
    day,
    month,
    year,
    timeLabel,
    fullLabel: `${capitalizedWeekday}, ${day} de ${month} de ${year}`,
    shortLabel: `${day} de ${month}`,
  };
}
