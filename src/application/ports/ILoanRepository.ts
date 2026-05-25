import { Loan } from "../../domain/entities/Loan";

export interface ILoanRepository {
  findAll(): Loan[];
  findById(id: string): Loan | undefined;
  findActiveByMemberId(memberId: string): Loan[];
  findActiveByBookIsbn(bookIsbn: string): Loan[];
  findActiveByMemberAndIsbn(memberId: string, bookIsbn: string): Loan | undefined;
  save(loan: Loan): Loan;
  update(loan: Loan): Loan;
}
