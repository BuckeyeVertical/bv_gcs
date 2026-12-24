export const feet = (meters: number) => Math.round(meters / 0.3048);

export const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

/** Something a second, with a decimal while it's small enough for that to matter. */
export const rate = (perSecond: number) => perSecond.toFixed(perSecond < 10 ? 1 : 0);

/** Seconds as minutes and seconds, like 6:05. */
export function clock(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
