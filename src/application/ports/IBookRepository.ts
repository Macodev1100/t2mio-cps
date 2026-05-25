import { Book, CreateBookInput } from "../../domain/entities/Book";

/** Puerto de persistencia de libros (inversión de dependencias). */
export interface IBookRepository {
  findAll(): Book[];
  findById(id: string): Book | undefined;
  findByIsbn(isbn: string): Book | undefined;
  save(book: Book): Book;
  update(book: Book): Book;
  delete(id: string): void;
}
