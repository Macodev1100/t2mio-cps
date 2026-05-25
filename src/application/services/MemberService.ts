import { v4 as uuidv4 } from "uuid";
import {
  CreateMemberInput,
  Member,
  MemberStatus,
  UpdateMemberInput,
} from "../../domain/entities/Member";
import { DomainError } from "../../domain/errors/DomainError";
import {
  assertNonEmpty,
  assertValidEmail,
} from "../../domain/utils/validators";
import { ILoanRepository } from "../ports/ILoanRepository";
import { IMemberRepository } from "../ports/IMemberRepository";

/** Casos de uso HU02: gestión de miembros (CRUD). */
export class MemberService {
  constructor(
    private readonly memberRepository: IMemberRepository,
    private readonly loanRepository: ILoanRepository
  ) {}

  listMembers(): Member[] {
    return this.memberRepository.findAll();
  }

  getMemberById(id: string): Member {
    const member = this.memberRepository.findById(id);
    if (!member) {
      throw new DomainError(`Miembro con id '${id}' no encontrado.`, "MEMBER_NOT_FOUND", 404);
    }
    return member;
  }

  registerMember(input: CreateMemberInput): Member {
    const fullName = assertNonEmpty(input.fullName, "nombre completo");
    const document = assertNonEmpty(input.document, "documento").toUpperCase();
    const email = assertValidEmail(assertNonEmpty(input.email, "correo"));
    const phone = assertNonEmpty(input.phone, "teléfono");
    const status: MemberStatus = input.status ?? "activo";

    if (status !== "activo" && status !== "inactivo") {
      throw new DomainError("Estado de miembro no válido.", "VALIDATION_ERROR");
    }

    if (this.memberRepository.findByDocument(document)) {
      throw new DomainError(
        `Ya existe un miembro registrado con el documento '${document}'.`,
        "DOCUMENT_DUPLICATE",
        409
      );
    }

    const member: Member = {
      id: `M-${uuidv4().slice(0, 8).toUpperCase()}`,
      fullName,
      document,
      email,
      phone,
      status,
      createdAt: new Date(),
    };

    return this.memberRepository.save(member);
  }

  updateMember(id: string, input: UpdateMemberInput): Member {
    const member = this.getMemberById(id);

    if (input.fullName !== undefined) {
      member.fullName = assertNonEmpty(input.fullName, "nombre completo");
    }
    if (input.email !== undefined) {
      member.email = assertValidEmail(assertNonEmpty(input.email, "correo"));
    }
    if (input.phone !== undefined) {
      member.phone = assertNonEmpty(input.phone, "teléfono");
    }
    if (input.document !== undefined) {
      const document = assertNonEmpty(input.document, "documento").toUpperCase();
      if (document !== member.document) {
        const existing = this.memberRepository.findByDocument(document);
        if (existing && existing.id !== id) {
          throw new DomainError(
            `Ya existe un miembro registrado con el documento '${document}'.`,
            "DOCUMENT_DUPLICATE",
            409
          );
        }
        member.document = document;
      }
    }
    if (input.status !== undefined) {
      if (input.status !== "activo" && input.status !== "inactivo") {
        throw new DomainError("Estado de miembro no válido.", "VALIDATION_ERROR");
      }
      member.status = input.status;
    }

    return this.memberRepository.update(member);
  }

  deleteMember(id: string): void {
    this.getMemberById(id);

    if (this.loanRepository.findActiveByMemberId(id).length > 0) {
      throw new DomainError(
        "No se puede eliminar un miembro con préstamos activos.",
        "MEMBER_HAS_ACTIVE_LOANS",
        409
      );
    }

    this.memberRepository.delete(id);
  }

  assertMemberCanBorrow(memberId: string): Member {
    const member = this.getMemberById(memberId);
    if (member.status !== "activo") {
      throw new DomainError(
        "El miembro no está activo y no puede solicitar préstamos.",
        "MEMBER_INACTIVE",
        403
      );
    }
    return member;
  }
}
