/** Políticas de negocio de la biblioteca (configurables). */
export const LIBRARY_POLICY = {
  /** Días hasta la fecha de vencimiento de un préstamo. */
  LOAN_DURATION_DAYS: 14,
  /** Máximo de préstamos simultáneos por miembro. */
  MAX_ACTIVE_LOANS_PER_MEMBER: 5,
  /** Importe de multa por día de retraso (moneda local). */
  LATE_FINE_PER_DAY: 0.5,
} as const;
