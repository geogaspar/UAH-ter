export const CHILE_TIMEZONE = 'America/Santiago';

function getChileDateParts(timestamp: number = Date.now()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: CHILE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date(timestamp));
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  const rawHour = Number(map.hour ?? '0');
  return {
    year: Number(map.year ?? '2026'),
    month: Number(map.month ?? '1'),
    day: Number(map.day ?? '1'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(map.minute ?? '0'),
  };
}

export function getFechaChile(timestamp: number = Date.now()): string {
  const { year, month, day } = getChileDateParts(timestamp);
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function getHoraMinutoChile(timestamp: number): string {
  const { hour, minute } = getChileDateParts(timestamp);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export interface CicloQuincenalInfo {
  cycleId: string;
  diasRestantes: number;
}

/**
 * Ciclo fijo quincenal en America/Santiago:
 * Se reinicia automáticamente el día 1 y el día 16 de cada mes a las 00:00 hrs.
 */
export function getCicloQuincenalInfo(
  timestamp: number = Date.now(),
): CicloQuincenalInfo {
  const { year, month, day } = getChileDateParts(timestamp);
  const mm = String(month).padStart(2, '0');

  if (day <= 15) {
    return {
      cycleId: `${year}-${mm}-01`,
      diasRestantes: Math.max(1, 16 - day),
    };
  }

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    cycleId: `${year}-${mm}-16`,
    diasRestantes: Math.max(1, daysInMonth - day + 1),
  };
}
