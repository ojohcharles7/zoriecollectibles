/**
 * True from December 1 through January 6 (inclusive), so seasonal decoration
 * switches itself off after the holidays without any cleanup.
 */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth();
  if (month === 11) return true;
  return month === 0 && date.getDate() <= 6;
}
