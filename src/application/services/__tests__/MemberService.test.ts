import { MemberService } from "../MemberService";
import { DomainError } from "../../../domain/errors/DomainError";
import { createMember } from "../../../test/helpers/fixtures";
import {
  createMockLoanRepository,
  createMockMemberRepository,
} from "../../../test/helpers/mockRepositories";

describe("MemberService (HU02 — Gestión de Miembros)", () => {
  let memberRepository: ReturnType<typeof createMockMemberRepository>;
  let loanRepository: ReturnType<typeof createMockLoanRepository>;
  let memberService: MemberService;

  beforeEach(() => {
    memberRepository = createMockMemberRepository();
    loanRepository = createMockLoanRepository();
    loanRepository.findActiveByMemberId.mockReturnValue([]);
    memberService = new MemberService(memberRepository, loanRepository);
  });

  const validInput = {
    fullName: "Ana María López Ruiz",
    document: "87654321B",
    email: "ana.lopez@email.test",
    phone: "600112233",
  };

  describe("registerMember", () => {
    it("registra un miembro activo con datos válidos (flujo feliz — CP02-01)", () => {
      memberRepository.findByDocument.mockReturnValue(undefined);

      const result = memberService.registerMember(validInput);

      expect(memberRepository.findByDocument).toHaveBeenCalledWith("87654321B");
      expect(memberRepository.save).toHaveBeenCalledTimes(1);
      expect(result.fullName).toBe(validInput.fullName);
      expect(result.document).toBe("87654321B");
      expect(result.status).toBe("activo");
      expect(result.id).toMatch(/^M-/);
    });

    it("normaliza el documento a mayúsculas", () => {
      memberRepository.findByDocument.mockReturnValue(undefined);

      const result = memberService.registerMember({
        ...validInput,
        document: "87654321b",
      });

      expect(result.document).toBe("87654321B");
    });

    it("lanza DOCUMENT_DUPLICATE si el documento ya existe", () => {
      memberRepository.findByDocument.mockReturnValue(
        createMember({ document: "87654321B" })
      );

      expect(() => memberService.registerMember(validInput)).toThrow(
        expect.objectContaining({ code: "DOCUMENT_DUPLICATE", httpStatus: 409 })
      );
      expect(memberRepository.save).not.toHaveBeenCalled();
    });

    it("lanza VALIDATION_ERROR con datos incompletos (CP02-02)", () => {
      expect(() =>
        memberService.registerMember({ ...validInput, fullName: "" })
      ).toThrow(expect.objectContaining({ code: "VALIDATION_ERROR" }));

      expect(() =>
        memberService.registerMember({ ...validInput, document: "" })
      ).toThrow(expect.objectContaining({ code: "VALIDATION_ERROR" }));

      expect(() =>
        memberService.registerMember({ ...validInput, email: "" })
      ).toThrow(expect.objectContaining({ code: "VALIDATION_ERROR" }));

      expect(memberRepository.save).not.toHaveBeenCalled();
    });

    it("lanza VALIDATION_ERROR si el correo no es válido", () => {
      expect(() =>
        memberService.registerMember({ ...validInput, email: "correo-invalido" })
      ).toThrow(expect.objectContaining({ code: "VALIDATION_ERROR" }));
    });

    it("permite registrar miembro con estado inactivo explícito", () => {
      memberRepository.findByDocument.mockReturnValue(undefined);

      const result = memberService.registerMember({
        ...validInput,
        status: "inactivo",
      });

      expect(result.status).toBe("inactivo");
    });
  });

  describe("getMemberById", () => {
    it("devuelve el miembro cuando existe", () => {
      const member = createMember();
      memberRepository.findById.mockReturnValue(member);

      expect(memberService.getMemberById("M-001")).toEqual(member);
    });

    it("lanza MEMBER_NOT_FOUND si no existe", () => {
      memberRepository.findById.mockReturnValue(undefined);

      expect(() => memberService.getMemberById("M-999")).toThrow(
        expect.objectContaining({ code: "MEMBER_NOT_FOUND", httpStatus: 404 })
      );
    });
  });

  describe("updateMember", () => {
    it("actualiza datos del miembro", () => {
      memberRepository.findById.mockReturnValue(createMember());
      memberRepository.update.mockImplementation((m) => m);

      const updated = memberService.updateMember("M-001", { fullName: "Nuevo Nombre" });
      expect(updated.fullName).toBe("Nuevo Nombre");
    });
  });

  describe("deleteMember", () => {
    it("elimina miembro sin préstamos activos", () => {
      memberRepository.findById.mockReturnValue(createMember());

      memberService.deleteMember("M-001");

      expect(memberRepository.delete).toHaveBeenCalledWith("M-001");
    });

    it("rechaza eliminar si tiene préstamos activos", () => {
      memberRepository.findById.mockReturnValue(createMember());
      loanRepository.findActiveByMemberId.mockReturnValue([{ id: "P-1" } as never]);

      expect(() => memberService.deleteMember("M-001")).toThrow(
        expect.objectContaining({ code: "MEMBER_HAS_ACTIVE_LOANS" })
      );
    });
  });

  describe("assertMemberCanBorrow", () => {
    it("permite préstamo a miembro activo", () => {
      memberRepository.findById.mockReturnValue(createMember({ status: "activo" }));

      const member = memberService.assertMemberCanBorrow("M-001");

      expect(member.status).toBe("activo");
    });

    it("lanza MEMBER_INACTIVE si el miembro no está activo", () => {
      memberRepository.findById.mockReturnValue(
        createMember({ status: "inactivo" })
      );

      expect(() => memberService.assertMemberCanBorrow("M-001")).toThrow(
        expect.objectContaining({ code: "MEMBER_INACTIVE", httpStatus: 403 })
      );
    });
  });
});
