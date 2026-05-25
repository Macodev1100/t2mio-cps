import { Book } from "../../domain/entities/Book";
import { IBookRepository } from "../../application/ports/IBookRepository";

/** Almacén en memoria indexado por id e ISBN para búsquedas O(1). */
export class InMemoryBookRepository implements IBookRepository {
  private readonly byId = new Map<string, Book>();
  private readonly byIsbn = new Map<string, string>();

  findAll(): Book[] {
    return Array.from(this.byId.values());
  }

  findById(id: string): Book | undefined {
    return this.byId.get(id);
  }

  findByIsbn(isbn: string): Book | undefined {
    const id = this.byIsbn.get(isbn.trim());
    return id ? this.byId.get(id) : undefined;
  }

  save(book: Book): Book {
    this.byId.set(book.id, { ...book });
    this.byIsbn.set(book.isbn, book.id);
    return book;
  }

  update(book: Book): Book {
    if (!this.byId.has(book.id)) {
      throw new Error(`Libro no encontrado: ${book.id}`);
    }
    const previous = this.byId.get(book.id)!;
    if (previous.isbn !== book.isbn) {
      this.byIsbn.delete(previous.isbn);
    }
    this.byId.set(book.id, { ...book });
    this.byIsbn.set(book.isbn, book.id);
    return book;
  }

  delete(id: string): void {
    const book = this.byId.get(id);
    if (!book) return;
    this.byId.delete(id);
    this.byIsbn.delete(book.isbn);
  }
}
