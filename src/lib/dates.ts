export const APP_TIME_ZONE = 'Asia/Kolkata';

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

function partsToISO(parts: Intl.DateTimeFormatPart[]): string {
  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/** Returns the calendar date in the app timezone (Asia/Kolkata). */
export function todayISO(now: Date = new Date()): string {
  return partsToISO(dateFormatter.formatToParts(now));
}

/** Converts a stored ISO timestamp into a calendar date in the app timezone. */
export function timestampToDate(timestamp: string | Date): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  if (Number.isNaN(date.getTime())) return todayISO();
  return partsToISO(dateFormatter.formatToParts(date));
}

/** Parses a YYYY-MM-DD string as a stable UTC calendar date. */
export function dateFromISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return new Date(Date.UTC(1970, 0, 1));
  return new Date(Date.UTC(year, month - 1, day));
}

export function toISODate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(iso: string, amount: number): string {
  const date = dateFromISO(iso);
  date.setUTCDate(date.getUTCDate() + amount);
  return toISODate(date);
}

/** Number of calendar days from `from` to `to`. Positive means `to` is later. */
export function diffDays(from: string, to: string): number {
  const start = dateFromISO(from).getTime();
  const end = dateFromISO(to).getTime();
  return Math.round((end - start) / 86_400_000);
}

/** Monday is index 0. */
export function weekdayIndex(iso: string): number {
  return (dateFromISO(iso).getUTCDay() + 6) % 7;
}

export function startOfWeekISO(iso: string = todayISO()): string {
  return addDays(iso, -weekdayIndex(iso));
}

export function weekDates(startISO: string = startOfWeekISO()): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(startISO, index));
}

export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(dateFromISO(iso));
}

export function formatWeekday(iso: string, style: 'short' | 'long' = 'short'): string {
  return new Intl.DateTimeFormat('en-IN', { weekday: style, timeZone: 'UTC' }).format(dateFromISO(iso));
}

export function formatMonth(iso: string): string {
  return formatDate(iso, { month: 'long', year: 'numeric' });
}

export function formatMonthShort(iso: string): string {
  return formatDate(iso, { month: 'short' });
}

export function formatDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: APP_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

export function relativeDateLabel(iso: string): string {
  const delta = diffDays(todayISO(), iso);
  if (delta === 0) return 'Today';
  if (delta === 1) return 'Tomorrow';
  if (delta === -1) return 'Yesterday';
  return formatDate(iso);
}

export function isToday(iso: string): boolean {
  return iso === todayISO();
}

export function isPast(iso: string): boolean {
  return diffDays(todayISO(), iso) < 0;
}

export function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return 0;
  return hours * 60 + minutes;
}

export function formatTime12(value: string): string {
  const [hourValue, minuteValue] = value.split(':').map(Number);
  if (!Number.isFinite(hourValue) || !Number.isFinite(minuteValue)) return value;
  const suffix = hourValue >= 12 ? 'PM' : 'AM';
  const hour = hourValue % 12 || 12;
  return `${hour}:${String(minuteValue).padStart(2, '0')} ${suffix}`;
}

export function durationLabel(minutes: number): string {
  const rounded = Math.max(0, Math.round(minutes));
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;
  return `${hours} hr ${mins} min`;
}

export function clockLabel(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export function monthGrid(monthISO: string): string[] {
  const first = monthISO.slice(0, 8) + '01';
  const monthStart = dateFromISO(first);
  const firstWeekday = (monthStart.getUTCDay() + 6) % 7;
  const gridStart = addDays(first, -firstWeekday);
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7) + '-01';
}
