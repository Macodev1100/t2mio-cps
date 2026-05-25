import { LIBRARY_POLICY } from "../../../config/constants";
import { DomainError } from "../../../domain/errors/DomainError";
import { addDays } from "../../../domain/utils/dateUtils";
import { createBook, createLoan, createMember } from "../../../test/helpers/fixtures";
import {
  createMockBookRepository,
  createMockLoanRepository,
  createMockMemberRepository,
} from "../../../test/helpers/mockRepositories";
import { BookService } from "../BookService";
import { LoanService } from "../LoanService";
import { MemberService } from "../MemberService";

describe("LoanService (HU03 — Préstamos / HU04 — Devoluciones)", () => {
  let loanRepository: ReturnType<typeof createMockLoanRepository>;
  let bookService: BookService;
  let memberService: MemberService;
  let loanService: LoanService;

  beforeEach(() => {
    loanRepository = createMockLoanRepository();
    const bookRepository = createMockBookRepository();
    const memberRepository = createMockMemberRepository();
    bookService = new BookService(bookRepository, loanRepository);
    memberService = new MemberService(memberRepository, loanRepository);
    loanService = new LoanService(loanRepository, bookService, memberService);

    jest.spyOn(memberService, "assertMemberCanBorrow");
    jest.spyOn(bookService, "getBookByIsbn");
    jest.spyOn(bookService, "reserveCopy");
    jest.spyOn(bookService, "releaseCopy");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("registerLoan (HU03)", () => {
    const loanInput = {
      memberId: "M-001",
      bookIsbn: "978-84-1234-567-8",
      registeredBy: "biblio-1",
    };

    it("registra préstamo en curso y reserva ejemplar (flujo feliz — CP03-01)", () => {
      const book = createBook({ availableCopies: 2 });
      (memberService.assertMemberCanBorrow as jest.Mock).mockReturnValue(
        createMember({ id: "M-001" })
      );
      loanRepository.findActiveByMemberId.mockReturnValue([]);
      (bookService.getBookByIsbn as jest.Mock).mockReturnValue(book);
      (bookService.reserveCopy as jest.Mock).mockReturnValue({
        ...book,
        availableCopies: 1,
      });

      const loan = loanService.registerLoan(loanInput);

      expect(memberService.assertMemberCanBorrow).toHaveBeenCalledWith("M-001");
      expect(bookService.getBookByIsbn).toHaveBeenCalledWith("978-84-1234-567-8");
      expect(bookService.reserveCopy).toHaveBeenCalledWith("978-84-1234-567-8");
      expect(loanRepository.save).toHaveBeenCalledTimes(1);
      expect(loan.status).toBe("en_curso");
      expect(loan.memberId).toBe("M-001");
      expect(loan.bookIsbn).toBe("978-84-1234-567-8");
      expect(loan.returnDate).toBeNull();
      expect(loan.fineAmount).toBe(0);

      const expectedDue = addDays(loan.startDate, LIBRARY_POLICY.LOAN_DURATION_DAYS);
      expect(loan.dueDate.toDateString()).toBe(expectedDue.toDateString());
    });

    it("lanza MAX_LOANS_EXCEEDED si el miembro alcanzó el límite de préstamos", () => {
      (memberService.assertMemberCanBorrow as jest.Mock).mockReturnValue(createMember());
      const maxLoans = Array.from({ length: LIBRARY_POLICY.MAX_ACTIVE_LOANS_PER_MEMBER }, (_, i) =>
        createLoan({ id: `P-${i}` })
      );
      loanRepository.findActiveByMemberId.mockReturnValue(maxLoans);

      expect(() => loanService.registerLoan(loanInput)).toThrow(
        expect.objectContaining({ code: "MAX_LOANS_EXCEEDED", httpStatus: 409 })
      );
      expect(bookService.reserveCopy).not.toHaveBeenCalled();
      expect(loanRepository.save).not.toHaveBeenCalled();
    });

    it("propaga MEMBER_INACTIVE cuando el miembro no puede pedir préstamos", () => {
      (memberService.assertMemberCanBorrow as jest.Mock).mockImplementation(() => {
        throw new DomainError(
          "El miembro no está activo y no puede solicitar préstamos.",
          "MEMBER_INACTIVE",
          403
        );
      });

      expect(() => loanService.registerLoan(loanInput)).toThrow(
        expect.objectContaining({ code: "MEMBER_INACTIVE" })
      );
      expect(loanRepository.save).not.toHaveBeenCalled();
    });

    it("propaga NO_COPIES_AVAILABLE si no hay ejemplares (CP03-02)", () => {
      (memberService.assertMemberCanBorrow as jest.Mock).mockReturnValue(createMember());
      loanRepository.findActiveByMemberId.mockReturnValue([]);
      (bookService.getBookByIsbn as jest.Mock).mockReturnValue(createBook());
      (bookService.reserveCopy as jest.Mock).mockImplementation(() => {
        throw new DomainError(
          "No hay ejemplares disponibles para este libro.",
          "NO_COPIES_AVAILABLE",
          409
        );
      });

      expect(() => loanService.registerLoan(loanInput)).toThrow(
        expect.objectContaining({ code: "NO_COPIES_AVAILABLE" })
      );
      expect(loanRepository.save).not.toHaveBeenCalled();
    });
  });

  describe("registerReturn (HU04)", () => {
    it("cierra préstamo a tiempo sin multa y libera ejemplar (CP04-01)", () => {
      const loan = createLoan({
        dueDate: new Date("2026-06-01"),
        status: "en_curso",
      });
      loanRepository.findById.mockReturnValue({ ...loan });
      (bookService.releaseCopy as jest.Mock).mockReturnValue(
        createBook({ availableCopies: 2 })
      );

      const returnDate = new Date("2026-05-20");
      const result = loanService.registerReturn({
        loanId: "P-001",
        returnDate,
      });

      expect(result.status).toBe("devuelto");
      expect(result.returnDate).toEqual(returnDate);
      expect(result.lateDays).toBe(0);
      expect(result.fineAmount).toBe(0);
      expect(bookService.releaseCopy).toHaveBeenCalledWith(loan.bookIsbn);
      expect(loanRepository.update).toHaveBeenCalledWith(result);
    });

    it("calcula mora en devolución tardía (CP04-02)", () => {
      const loan = createLoan({
        dueDate: new Date("2026-05-10"),
        status: "en_curso",
      });
      loanRepository.findById.mockReturnValue({ ...loan });
      (bookService.releaseCopy as jest.Mock).mockReturnValue(createBook());

      const returnDate = new Date("2026-05-24");
      const result = loanService.registerReturn({
        loanId: "P-001",
        returnDate,
      });

      expect(result.lateDays).toBe(14);
      expect(result.fineAmount).toBe(7);
      expect(result.status).toBe("devuelto");
    });

    it("lanza LOAN_NOT_ACTIVE si el préstamo ya fue devuelto", () => {
      loanRepository.findById.mockReturnValue(
        createLoan({ status: "devuelto", returnDate: new Date() })
      );

      expect(() =>
        loanService.registerReturn({ loanId: "P-001" })
      ).toThrow(expect.objectContaining({ code: "LOAN_NOT_ACTIVE", httpStatus: 409 }));
      expect(bookService.releaseCopy).not.toHaveBeenCalled();
    });

    it("lanza LOAN_NOT_FOUND si el préstamo no existe", () => {
      loanRepository.findById.mockReturnValue(undefined);

      expect(() =>
        loanService.registerReturn({ loanId: "P-999" })
      ).toThrow(expect.objectContaining({ code: "LOAN_NOT_FOUND", httpStatus: 404 }));
    });
  });

  describe("listActiveLoansByMember", () => {
    it("devuelve préstamos activos del miembro", () => {
      jest.spyOn(memberService, "getMemberById").mockReturnValue(createMember());
      const active = [createLoan(), createLoan({ id: "P-002" })];
      loanRepository.findActiveByMemberId.mockReturnValue(active);

      const result = loanService.listActiveLoansByMember("M-001");

      expect(memberService.getMemberById).toHaveBeenCalledWith("M-001");
      expect(result).toEqual(active);
    });
  });
});
