import { BookService } from "../application/services/BookService";
import { LoanService } from "../application/services/LoanService";
import { MemberService } from "../application/services/MemberService";
import { InMemoryBookRepository } from "../infrastructure/repositories/InMemoryBookRepository";
import { InMemoryLoanRepository } from "../infrastructure/repositories/InMemoryLoanRepository";
import { InMemoryMemberRepository } from "../infrastructure/repositories/InMemoryMemberRepository";
import { BookController } from "../presentation/controllers/BookController";
import { LoanController } from "../presentation/controllers/LoanController";
import { MemberController } from "../presentation/controllers/MemberController";

type Container = ReturnType<typeof createContainer>;

let instance: Container | null = null;

function createContainer() {
  const bookRepository = new InMemoryBookRepository();
  const memberRepository = new InMemoryMemberRepository();
  const loanRepository = new InMemoryLoanRepository();

  const bookService = new BookService(bookRepository, loanRepository);
  const memberService = new MemberService(memberRepository, loanRepository);
  const loanService = new LoanService(loanRepository, bookService, memberService);

  return {
    controllers: {
      book: new BookController(bookService),
      member: new MemberController(memberService),
      loan: new LoanController(loanService),
    },
  };
}

export function getContainer(): Container {
  if (!instance) {
    instance = createContainer();
  }
  return instance;
}
