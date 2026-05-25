import { BookService } from "../BookService";
import { DomainError } from "../../../domain/errors/DomainError";
import { createBook } from "../../../test/helpers/fixtures";
import {
  createMockBookRepository,
  createMockLoanRepository,
} from "../../../test/helpers/mockRepositories";

describe("BookService (HU01 — Gestión de Libros)", () => {
  let bookRepository: ReturnType<typeof createMockBookRepository>;
  let loanRepository: ReturnType<typeof createMockLoanRepository>;
  let bookService: BookService;

  beforeEach(() => {
    bookRepository = createMockBookRepository();
    loanRepository = createMockLoanRepository();
    loanRepository.findActiveByBookIsbn.mockReturnValue([]);
    bookService = new BookService(bookRepository, loanRepository);
  });

  describe("registerBook", () => {
  const validInput = {
    title: "Cien años de soledad",
    author: "Gabriel García Márquez",
    isbn: "978-84-376-0494-7",
    category: "Ficción",
    totalCopies: 3,
    createdBy: "biblio-1",
  };

    it("registra un libro nuevo cuando el ISBN no existe (flujo feliz — CP01-01)", () => {
      bookRepository.findByIsbn.mockReturnValue(undefined);

      const result = bookService.registerBook(validInput);

      expect(bookRepository.findByIsbn).toHaveBeenCalledWith("978-84-376-0494-7");
      expect(bookRepository.save).toHaveBeenCalledTimes(1);
      expect(result.title).toBe(validInput.title);
      expect(result.isbn).toBe("978-84-376-0494-7");
      expect(result.availableCopies).toBe(3);
      expect(result.totalCopies).toBe(3);
      expect(result.createdBy).toBe("biblio-1");
    });

    it("normaliza espacios del ISBN al registrar", () => {
      bookRepository.findByIsbn.mockReturnValue(undefined);

      const result = bookService.registerBook({
        ...validInput,
        isbn: "978 84 376 0494 7",
      });

      expect(result.isbn).toBe("9788437604947");
    });

    it("lanza ISBN_DUPLICATE si el ISBN ya existe (flujo error — CP01-02)", () => {
      bookRepository.findByIsbn.mockReturnValue(createBook({ isbn: validInput.isbn }));

      expect(() => bookService.registerBook(validInput)).toThrow(
        expect.objectContaining({
          code: "ISBN_DUPLICATE",
          httpStatus: 409,
        })
      );
      expect(bookRepository.save).not.toHaveBeenCalled();
    });

    it("lanza VALIDATION_ERROR si faltan campos obligatorios", () => {
      expect(() =>
        bookService.registerBook({ ...validInput, title: "  " })
      ).toThrow(
        expect.objectContaining({ code: "VALIDATION_ERROR" })
      );
    });

    it("lanza VALIDATION_ERROR si totalCopies no es positivo", () => {
      expect(() =>
        bookService.registerBook({ ...validInput, totalCopies: 0 })
      ).toThrow(
        expect.objectContaining({ code: "VALIDATION_ERROR" })
      );
    });
  });

  describe("getBookById / getBookByIsbn", () => {
    it("devuelve el libro cuando existe por id", () => {
      const book = createBook();
      bookRepository.findById.mockReturnValue(book);

      expect(bookService.getBookById("book-1")).toEqual(book);
    });

    it("lanza BOOK_NOT_FOUND si el id no existe", () => {
      bookRepository.findById.mockReturnValue(undefined);

      expect(() => bookService.getBookById("inexistente")).toThrow(
        expect.objectContaining({ code: "BOOK_NOT_FOUND", httpStatus: 404 })
      );
    });

    it("devuelve el libro cuando existe por ISBN", () => {
      const book = createBook();
      bookRepository.findByIsbn.mockReturnValue(book);

      expect(bookService.getBookByIsbn("978-84-1234-567-8")).toEqual(book);
    });

    it("lanza BOOK_NOT_FOUND si el ISBN no existe", () => {
      bookRepository.findByIsbn.mockReturnValue(undefined);

      expect(() => bookService.getBookByIsbn("000")).toThrow(
        expect.objectContaining({ code: "BOOK_NOT_FOUND" })
      );
    });
  });

  describe("reserveCopy / releaseCopy (estado de disponibilidad)", () => {
    it("decrementa availableCopies al reservar un ejemplar", () => {
      const book = createBook({ availableCopies: 2 });
      bookRepository.findByIsbn.mockReturnValue({ ...book });
      bookRepository.update.mockImplementation((b) => b);

      const updated = bookService.reserveCopy(book.isbn);

      expect(updated.availableCopies).toBe(1);
      expect(bookRepository.update).toHaveBeenCalled();
    });

    it("lanza NO_COPIES_AVAILABLE si no hay stock (CP03-02)", () => {
      bookRepository.findByIsbn.mockReturnValue(
        createBook({ availableCopies: 0 })
      );

      expect(() => bookService.reserveCopy("978-84-1234-567-8")).toThrow(
        expect.objectContaining({ code: "NO_COPIES_AVAILABLE", httpStatus: 409 })
      );
      expect(bookRepository.update).not.toHaveBeenCalled();
    });

    it("incrementa availableCopies al liberar un ejemplar devuelto", () => {
      const book = createBook({ availableCopies: 1, totalCopies: 3 });
      bookRepository.findByIsbn.mockReturnValue({ ...book });

      const updated = bookService.releaseCopy(book.isbn);

      expect(updated.availableCopies).toBe(2);
    });

    it("lanza INVENTORY_ERROR si ya están todos los ejemplares en estantería", () => {
      bookRepository.findByIsbn.mockReturnValue(
        createBook({ availableCopies: 3, totalCopies: 3 })
      );

      expect(() => bookService.releaseCopy("978-84-1234-567-8")).toThrow(
        expect.objectContaining({ code: "INVENTORY_ERROR", httpStatus: 500 })
      );
    });
  });

  describe("listBooks", () => {
    it("delega en el repositorio para listar el catálogo", () => {
      const books = [createBook(), createBook({ id: "book-2" })];
      bookRepository.findAll.mockReturnValue(books);

      expect(bookService.listBooks()).toEqual(books);
    });
  });

  describe("searchBooks", () => {
    it("filtra por título o ISBN", () => {
      bookRepository.findAll.mockReturnValue([
        createBook({ title: "Don Quijote", isbn: "111" }),
        createBook({ id: "b2", title: "Otro", isbn: "222" }),
      ]);

      const results = bookService.searchBooks("quijote");
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe("Don Quijote");
    });
  });

  describe("updateBook", () => {
    it("actualiza datos del libro", () => {
      const book = createBook();
      bookRepository.findById.mockReturnValue({ ...book });
      bookRepository.update.mockImplementation((b) => b);

      const updated = bookService.updateBook("book-1", { title: "Nuevo título" });
      expect(updated.title).toBe("Nuevo título");
    });
  });

  describe("deleteBook", () => {
    it("elimina libro sin préstamos activos", () => {
      bookRepository.findById.mockReturnValue(createBook({ availableCopies: 3, totalCopies: 3 }));

      bookService.deleteBook("book-1");

      expect(bookRepository.delete).toHaveBeenCalledWith("book-1");
    });

    it("rechaza eliminar si hay ejemplares prestados", () => {
      bookRepository.findById.mockReturnValue(
        createBook({ availableCopies: 1, totalCopies: 3 })
      );

      expect(() => bookService.deleteBook("book-1")).toThrow(
        expect.objectContaining({ code: "BOOK_HAS_LOANS" })
      );
    });
  });
});
