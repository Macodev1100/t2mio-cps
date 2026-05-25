export type LoanStatus = "en_curso" | "devuelto";

/** Registro de préstamo de un ejemplar a un miembro. */
export interface Loan {
  id: string;
  memberId: string;
  bookIsbn: string;
  startDate: Date;
  dueDate: Date;
  returnDate: Date | null;
  status: LoanStatus;
  /** Días de retraso al devolver (0 si fue a tiempo). */
  lateDays: number;
  /** Multa calculada según política (0 si no hubo mora). */
  fineAmount: number;
  registeredBy: string;
}

export interface CreateLoanInput {
  memberId: string;
  bookIsbn: string;
  registeredBy: string;
}

export interface ReturnLoanInput {
  loanId: string;
  /** Fecha de devolución; por defecto la fecha actual del servidor. */
  returnDate?: Date;
}
