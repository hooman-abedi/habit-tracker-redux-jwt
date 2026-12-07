// Dates are stored as local "YYYY-MM-DD" strings.
export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const todayKey = () => dateKey(new Date());

// The last `n` days, oldest first, e.g. for the 7 dots on each habit card.
export function lastNDays(n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { key: dateKey(d), label: d.toLocaleDateString(undefined, { weekday: 'narrow' }) };
  });
}

// Current streak: consecutive completed days ending today
// (or ending yesterday, so the streak isn't "lost" before you've had a chance today).
export function currentStreak(completedDates) {
  const done = new Set(completedDates);
  const d = new Date();
  if (!done.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (done.has(dateKey(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
