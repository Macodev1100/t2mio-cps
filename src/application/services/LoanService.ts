import { v4 as uuidv4 } from "uuid";
import { LIBRARY_POLICY } from "../../config/constants";
import { CreateLoanInput, Loan, ReturnLoanInput } from "../../domain/entities/Loan";
import { DomainError } from "../../domain/errors/DomainError";
import { addDays, daysAfterDue } from "../../domain/utils/dateUtils";
import { assertNonEmpty } from "../../domain/utils/validators";
import { ILoanRepository } from "../ports/ILoanRepository";
import { BookService } from "./BookService";
import { MemberService } from "./MemberService";

/** Casos de uso HU03 (préstamos) y HU04 (devoluciones). */
export class LoanService {
  constructor(
    private readonly loanRepository: ILoanRepository,
    private readonly bookService: BookService,
    private readonly memberService: MemberService
  ) {}

  listLoans(): Loan[] {
    return this.loanRepository.findAll();
  }

  getLoanById(id: string): Loan {
    const loan = this.loanRepository.findById(id);
    if (!loan) {
      throw new DomainError(`Préstamo con id '${id}' no encontrado.`, "LOAN_NOT_FOUND", 404);
    }
    return loan;
  }

  listActiveLoansByMember(memberId: string): Loan[] {
    this.memberService.getMemberById(memberId);
    return this.loanRepository.findActiveByMemberId(memberId);
  }

  /** HU03: registrar préstamo con validaciones de negocio. */
  registerLoan(input: CreateLoanInput): Loan {
    const memberId = assertNonEmpty(input.memberId, "id de miembro");
    const bookIsbn = assertNonEmpty(input.bookIsbn, "ISBN").replace(/\s/g, "");
    const registeredBy = assertNonEmpty(input.registeredBy, "usuario");

    this.memberService.assertMemberCanBorrow(memberId);

    const activeLoans = this.loanRepository.findActiveByMemberId(memberId);
    if (activeLoans.length >= LIBRARY_POLICY.MAX_ACTIVE_LOANS_PER_MEMBER) {
      throw new DomainError(
        `El miembro ha alcanzado el límite de ${LIBRARY_POLICY.MAX_ACTIVE_LOANS_PER_MEMBER} préstamos simultáneos.`,
        "MAX_LOANS_EXCEEDED",
        409
      );
    }

    this.bookService.getBookByIsbn(bookIsbn);
    this.bookService.reserveCopy(bookIsbn);

    const startDate = new Date();
    const dueDate = addDays(startDate, LIBRARY_POLICY.LOAN_DURATION_DAYS);

    const loan: Loan = {
      id: `P-${uuidv4().slice(0, 8).toUpperCase()}`,
      memberId,
      bookIsbn,
      startDate,
      dueDate,
      returnDate: null,
      status: "en_curso",
      lateDays: 0,
      fineAmount: 0,
      registeredBy,
    };

    return this.loanRepository.save(loan);
  }

  /** HU04: registrar devolución y calcular mora si aplica. */
  registerReturn(input: ReturnLoanInput): Loan {
    const loan = this.getLoanById(assertNonEmpty(input.loanId, "id de préstamo"));

    if (loan.status !== "en_curso") {
      throw new DomainError(
        "El préstamo ya fue devuelto o no está en curso.",
        "LOAN_NOT_ACTIVE",
        409
      );
    }

    const returnDate = input.returnDate ?? new Date();
    const lateDays = daysAfterDue(loan.dueDate, returnDate);
    const fineAmount =
      lateDays > 0
        ? Math.round(lateDays * LIBRARY_POLICY.LATE_FINE_PER_DAY * 100) / 100
        : 0;

    loan.returnDate = returnDate;
    loan.status = "devuelto";
    loan.lateDays = lateDays;
    loan.fineAmount = fineAmount;

    this.bookService.releaseCopy(loan.bookIsbn);

    return this.loanRepository.update(loan);
  }
}
