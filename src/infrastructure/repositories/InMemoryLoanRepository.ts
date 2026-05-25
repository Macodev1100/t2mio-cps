import { Loan } from "../../domain/entities/Loan";
import { ILoanRepository } from "../../application/ports/ILoanRepository";

export class InMemoryLoanRepository implements ILoanRepository {
  private readonly byId = new Map<string, Loan>();

  findAll(): Loan[] {
    return Array.from(this.byId.values());
  }

  findById(id: string): Loan | undefined {
    return this.byId.get(id);
  }

  findActiveByMemberId(memberId: string): Loan[] {
    return this.findAll().filter(
      (loan) => loan.memberId === memberId && loan.status === "en_curso"
    );
  }

  findActiveByBookIsbn(bookIsbn: string): Loan[] {
    const isbn = bookIsbn.replace(/\s/g, "");
    return this.findAll().filter(
      (loan) => loan.bookIsbn === isbn && loan.status === "en_curso"
    );
  }

  findActiveByMemberAndIsbn(memberId: string, bookIsbn: string): Loan | undefined {
    return this.findActiveByMemberId(memberId).find(
      (loan) => loan.bookIsbn === bookIsbn.trim()
    );
  }

  save(loan: Loan): Loan {
    this.byId.set(loan.id, { ...loan });
    return loan;
  }

  update(loan: Loan): Loan {
    if (!this.byId.has(loan.id)) {
      throw new Error(`Préstamo no encontrado: ${loan.id}`);
    }
    this.byId.set(loan.id, { ...loan });
    return loan;
  }
}
