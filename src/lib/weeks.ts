/**
 * Utilidades para agrupar items por semana (norma ISO 8601, lunes a domingo).
 * Usa hora local de Argentina (UTC-3) para las agrupaciones.
 */

export type WeekKey = string; // formato "YYYY-Www" ej. "2026-W16"

export interface HasDate {
  date: string; // ISO string
}

const AR_TIMEZONE_OFFSET_MS = -3 * 60 * 60 * 1000;

function toARDate(iso: string): Date {
  const d = new Date(iso);
  // Ajustar a hora local de Argentina (UTC-3) para el cálculo de semana
  return new Date(d.getTime() + AR_TIMEZONE_OFFSET_MS);
}

/**
 * Devuelve año y número de semana ISO (lunes = inicio de semana).
 */
function getISOWeek(date: Date): { year: number; week: number } {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { year: d.getUTCFullYear(), week: weekNum };
}

export function weekKeyFor(iso: string): WeekKey {
  const d = toARDate(iso);
  const { year, week } = getISOWeek(d);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/**
 * Devuelve el lunes y domingo (como ISO date string yyyy-mm-dd) de una WeekKey.
 */
export function weekRange(key: WeekKey): { start: Date; end: Date } {
  const [yearStr, weekStr] = key.split("-W");
  const year = parseInt(yearStr, 10);
  const week = parseInt(weekStr, 10);
  // Jueves de la semana ISO
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const mondayWeek1 = new Date(jan4);
  mondayWeek1.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));
  const monday = new Date(mondayWeek1);
  monday.setUTCDate(mondayWeek1.getUTCDate() + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return { start: monday, end: sunday };
}

const MESES_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function formatWeekLabel(key: WeekKey): string {
  const { start, end } = weekRange(key);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const startDay = start.getUTCDate();
  const endDay = end.getUTCDate();
  const startMonth = MESES_ES[start.getUTCMonth()];
  const endMonth = MESES_ES[end.getUTCMonth()];
  const startYear = start.getUTCFullYear();
  const endYear = end.getUTCFullYear();

  if (sameMonth && sameYear) {
    return `${startDay} al ${endDay} de ${startMonth} de ${startYear}`;
  }
  if (sameYear) {
    return `${startDay} de ${startMonth} al ${endDay} de ${endMonth} de ${startYear}`;
  }
  return `${startDay} de ${startMonth} de ${startYear} al ${endDay} de ${endMonth} de ${endYear}`;
}

export function formatDateLong(iso: string): string {
  const d = toARDate(iso);
  const day = d.getUTCDate();
  const month = MESES_ES[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${day} de ${month} de ${year}`;
}

export interface GroupedByWeek<T extends HasDate> {
  key: WeekKey;
  label: string;
  items: T[];
}

/**
 * Agrupa items por semana ISO. Retorna grupos ordenados de la semana más reciente a la más antigua.
 * Dentro de cada semana, los items se ordenan por fecha descendente.
 */
export function groupByWeek<T extends HasDate>(items: T[]): GroupedByWeek<T>[] {
  const map = new Map<WeekKey, T[]>();
  for (const item of items) {
    const key = weekKeyFor(item.date);
    const arr = map.get(key) ?? [];
    arr.push(item);
    map.set(key, arr);
  }
  const groups: GroupedByWeek<T>[] = [];
  for (const [key, arr] of map.entries()) {
    arr.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    groups.push({ key, label: formatWeekLabel(key), items: arr });
  }
  groups.sort((a, b) => (a.key < b.key ? 1 : -1));
  return groups;
}
