import { v4 as uuidv4 } from "uuid";
import { Book, CreateBookInput, UpdateBookInput } from "../../domain/entities/Book";
import { DomainError } from "../../domain/errors/DomainError";
import {
  assertNonEmpty,
  assertPositiveInteger,
} from "../../domain/utils/validators";
import { IBookRepository } from "../ports/IBookRepository";
import { ILoanRepository } from "../ports/ILoanRepository";

/** Casos de uso HU01: gestión del catálogo de libros (CRUD + búsqueda). */
export class BookService {
  constructor(
    private readonly bookRepository: IBookRepository,
    private readonly loanRepository: ILoanRepository
  ) {}

  listBooks(): Book[] {
    return this.bookRepository.findAll();
  }

  searchBooks(query: string): Book[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.listBooks();
    return this.listBooks().filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    );
  }

  getBookById(id: string): Book {
    const book = this.bookRepository.findById(id);
    if (!book) {
      throw new DomainError(`Libro con id '${id}' no encontrado.`, "BOOK_NOT_FOUND", 404);
    }
    return book;
  }

  getBookByIsbn(isbn: string): Book {
    const normalized = isbn.replace(/\s/g, "");
    const book = this.bookRepository.findByIsbn(normalized);
    if (!book) {
      throw new DomainError(`Libro con ISBN '${normalized}' no encontrado.`, "BOOK_NOT_FOUND", 404);
    }
    return book;
  }

  registerBook(input: CreateBookInput): Book {
    const title = assertNonEmpty(input.title, "título");
    const author = assertNonEmpty(input.author, "autor");
    const isbn = assertNonEmpty(input.isbn, "ISBN").replace(/\s/g, "");
    const category = assertNonEmpty(input.category, "categoría");
    const totalCopies = assertPositiveInteger(input.totalCopies, "ejemplares");
    const createdBy = assertNonEmpty(input.createdBy, "usuario");

    if (this.bookRepository.findByIsbn(isbn)) {
      throw new DomainError(
        `El ISBN '${isbn}' ya está registrado en el catálogo.`,
        "ISBN_DUPLICATE",
        409
      );
    }

    const book: Book = {
      id: uuidv4(),
      title,
      author,
      isbn,
      category,
      totalCopies,
      availableCopies: totalCopies,
      createdAt: new Date(),
      createdBy,
    };

    return this.bookRepository.save(book);
  }

  updateBook(id: string, input: UpdateBookInput): Book {
    const book = this.getBookById(id);
    const lentCopies = book.totalCopies - book.availableCopies;

    if (input.title !== undefined) book.title = assertNonEmpty(input.title, "título");
    if (input.author !== undefined) book.author = assertNonEmpty(input.author, "autor");
    if (input.category !== undefined) book.category = assertNonEmpty(input.category, "categoría");

    if (input.isbn !== undefined) {
      const newIsbn = assertNonEmpty(input.isbn, "ISBN").replace(/\s/g, "");
      if (newIsbn !== book.isbn) {
        const existing = this.bookRepository.findByIsbn(newIsbn);
        if (existing && existing.id !== id) {
          throw new DomainError(
            `El ISBN '${newIsbn}' ya está registrado en el catálogo.`,
            "ISBN_DUPLICATE",
            409
          );
        }
        book.isbn = newIsbn;
      }
    }

    if (input.totalCopies !== undefined) {
      const totalCopies = assertPositiveInteger(input.totalCopies, "ejemplares");
      if (totalCopies < lentCopies) {
        throw new DomainError(
          `No se puede reducir ejemplares por debajo de los ${lentCopies} actualmente prestados.`,
          "INVALID_COPIES",
          409
        );
      }
      book.totalCopies = totalCopies;
      book.availableCopies = totalCopies - lentCopies;
    }

    return this.bookRepository.update(book);
  }

  deleteBook(id: string): void {
    const book = this.getBookById(id);

    if (book.availableCopies !== book.totalCopies) {
      throw new DomainError(
        "No se puede eliminar un libro con ejemplares prestados.",
        "BOOK_HAS_LOANS",
        409
      );
    }

    if (this.loanRepository.findActiveByBookIsbn(book.isbn).length > 0) {
      throw new DomainError(
        "No se puede eliminar un libro con préstamos activos.",
        "BOOK_HAS_ACTIVE_LOANS",
        409
      );
    }

    this.bookRepository.delete(id);
  }

  reserveCopy(isbn: string): Book {
    const book = this.bookRepository.findByIsbn(isbn);
    if (!book) {
      throw new DomainError(`Libro con ISBN '${isbn}' no encontrado.`, "BOOK_NOT_FOUND", 404);
    }
    if (book.availableCopies < 1) {
      throw new DomainError(
        "No hay ejemplares disponibles para este libro.",
        "NO_COPIES_AVAILABLE",
        409
      );
    }
    book.availableCopies -= 1;
    return this.bookRepository.update(book);
  }

  releaseCopy(isbn: string): Book {
    const book = this.bookRepository.findByIsbn(isbn);
    if (!book) {
      throw new DomainError(`Libro con ISBN '${isbn}' no encontrado.`, "BOOK_NOT_FOUND", 404);
    }
    if (book.availableCopies >= book.totalCopies) {
      throw new DomainError(
        "Inconsistencia de inventario: no se puede liberar más ejemplares de los registrados.",
        "INVENTORY_ERROR",
        500
      );
    }
    book.availableCopies += 1;
    return this.bookRepository.update(book);
  }
}
