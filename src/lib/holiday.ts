/**
 * True from December 1 through January 6 (inclusive), so seasonal decoration
 * switches itself off after the holidays without any cleanup.
 */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth();
  if (month === 11) return true;
  return month === 0 && date.getDate() <= 6;
}

/**
 * True from December 3 through December 23 (inclusive) — the window for the
 * special holiday discount sale. Turns the promo off automatically after the
 * sale ends, with no manual cleanup required.
 */
export function isHolidaySale(date: Date = new Date()): boolean {
  if (date.getMonth() !== 11) return false;
  const day = date.getDate();
  return day >= 3 && day <= 23;
}
