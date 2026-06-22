// Lightweight spaced-repetition scheduler for the revision log.
//
// We use a Leitner-style ladder of intervals (in days). A good review
// (score >= GOOD) promotes the chapter to the next, longer interval; a
// weak review demotes it so you revise sooner.

export const INTERVALS_DAYS = [1, 3, 7, 16, 35, 70];
export const GOOD_SCORE = 7; // out of 10

export function nextSchedule(
  currentIndex: number,
  score: number
): { intervalIndex: number; nextRevisionAt: Date; intervalDays: number } {
  let index = currentIndex;
  if (score >= GOOD_SCORE) {
    index = Math.min(index + 1, INTERVALS_DAYS.length - 1);
  } else if (score >= 4) {
    // Mediocre: hold at the same interval.
    index = currentIndex;
  } else {
    // Weak: drop back toward the start.
    index = Math.max(index - 1, 0);
  }

  const intervalDays = INTERVALS_DAYS[index];
  const nextRevisionAt = new Date();
  nextRevisionAt.setDate(nextRevisionAt.getDate() + intervalDays);
  nextRevisionAt.setHours(9, 0, 0, 0);

  return { intervalIndex: index, nextRevisionAt, intervalDays };
}

export function isDue(nextRevisionAt: Date | null | undefined): boolean {
  if (!nextRevisionAt) return true;
  return new Date(nextRevisionAt).getTime() <= Date.now();
}

export function daysUntil(date: Date | null | undefined): number | null {
  if (!date) return null;
  const ms = new Date(date).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}
