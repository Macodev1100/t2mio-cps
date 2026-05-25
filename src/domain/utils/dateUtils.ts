/** Suma días calendario a una fecha (sin mutar el original). */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Diferencia en días enteros cuando returnDate es posterior a dueDate. */
export function daysAfterDue(dueDate: Date, returnDate: Date): number {
  const due = startOfDay(dueDate);
  const returned = startOfDay(returnDate);
  const diffMs = returned.getTime() - due.getTime();
  if (diffMs <= 0) return 0;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
