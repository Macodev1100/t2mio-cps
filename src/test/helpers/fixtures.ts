import { Book } from "../../domain/entities/Book";
import { Loan } from "../../domain/entities/Loan";
import { Member } from "../../domain/entities/Member";

export function createBook(overrides: Partial<Book> = {}): Book {
  return {
    id: "book-1",
    title: "Don Quijote",
    author: "Miguel de Cervantes",
    isbn: "978-84-1234-567-8",
    category: "Clásico",
    totalCopies: 3,
    availableCopies: 2,
    createdAt: new Date("2026-01-01"),
    createdBy: "bibliotecario",
    ...overrides,
  };
}

export function createMember(overrides: Partial<Member> = {}): Member {
  return {
    id: "M-001",
    fullName: "Ana López",
    document: "87654321B",
    email: "ana@test.com",
    phone: "600112233",
    status: "activo",
    createdAt: new Date("2026-01-01"),
    ...overrides,
  };
}

export function createLoan(overrides: Partial<Loan> = {}): Loan {
  return {
    id: "P-001",
    memberId: "M-001",
    bookIsbn: "978-84-1234-567-8",
    startDate: new Date("2026-05-01"),
    dueDate: new Date("2026-05-15"),
    returnDate: null,
    status: "en_curso",
    lateDays: 0,
    fineAmount: 0,
    registeredBy: "bibliotecario",
    ...overrides,
  };
}
