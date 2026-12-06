export const CAMPUS_TZ = 'Asia/Kolkata';

const timeFmt = new Intl.DateTimeFormat('en-IN', { timeZone: CAMPUS_TZ, hour: 'numeric', minute: '2-digit', hour12: true });
const dateFmt = new Intl.DateTimeFormat('en-IN', { timeZone: CAMPUS_TZ, day: 'numeric', month: 'short', year: 'numeric' });
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: CAMPUS_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

export const formatTime = (iso: string | Date) => timeFmt.format(new Date(iso));
export const formatDate = (iso: string | Date) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string | Date) => `${formatDate(iso)}, ${formatTime(iso)}`;
export const campusDay = (d: Date | string = new Date()) => dayKey.format(new Date(d));

/** "Updated just now" / "Updated 10 minutes ago" / "Last confirmed at 11:30 AM" / "Not confirmed today". */
export function freshness(confirmedAt: string | null | undefined, unconfirmed: boolean, now = Date.now()): string {
  if (!confirmedAt || unconfirmed) return confirmedAt && campusDay(confirmedAt) !== campusDay(new Date(now)) ? 'Not confirmed today' : 'Not confirmed today';
  const mins = Math.floor((now - new Date(confirmedAt).getTime()) / 60000);
  if (mins < 1) return 'Updated just now';
  if (mins < 60) return `Updated ${mins} minute${mins === 1 ? '' : 's'} ago`;
  return `Last confirmed at ${formatTime(confirmedAt)}`;
}

/** Next 5:00 PM IST reset (Mon–Sat) after `from`, as a Date. */
export function nextDailyReset(from = new Date()): Date {
  const ist = new Date(from.getTime() + 5.5 * 3600_000);
  const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), 11, 30));
  let candidate = d.getTime() > from.getTime() ? d : new Date(d.getTime() + 86400_000);
  // Skip Sunday (campus day of week computed in IST).
  while (new Date(candidate.getTime() + 5.5 * 3600_000).getUTCDay() === 0) candidate = new Date(candidate.getTime() + 86400_000);
  return candidate;
}

export function durationLabel(ms: number): string {
  if (ms <= 0) return 'now';
  const h = Math.floor(ms / 3600_000);
  const m = Math.floor((ms % 3600_000) / 60000);
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function greeting(now = new Date()): string {
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: CAMPUS_TZ, hour: 'numeric', hour12: false }).format(now));
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
