import { Request, Response, NextFunction } from "express";
import { BookService } from "../../application/services/BookService";

export class BookController {
  constructor(private readonly bookService: BookService) {}

  list = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.bookService.listBooks() });
    } catch (error) {
      next(error);
    }
  };

  search = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const q = String(req.query.q ?? "");
      res.json({ data: this.bookService.searchBooks(q) });
    } catch (error) {
      next(error);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.bookService.getBookById(req.params.id) });
    } catch (error) {
      next(error);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const book = this.bookService.registerBook({
        title: req.body.title,
        author: req.body.author,
        isbn: req.body.isbn,
        category: req.body.category,
        totalCopies: Number(req.body.totalCopies),
        createdBy: req.body.createdBy ?? "bibliotecario",
      });
      res.status(201).json({ message: "Libro registrado correctamente.", data: book });
    } catch (error) {
      next(error);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const book = this.bookService.updateBook(req.params.id, {
        title: req.body.title,
        author: req.body.author,
        isbn: req.body.isbn,
        category: req.body.category,
        totalCopies:
          req.body.totalCopies !== undefined ? Number(req.body.totalCopies) : undefined,
      });
      res.json({ message: "Libro actualizado correctamente.", data: book });
    } catch (error) {
      next(error);
    }
  };

  remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      this.bookService.deleteBook(req.params.id);
      res.json({ message: "Libro eliminado correctamente." });
    } catch (error) {
      next(error);
    }
  };
}
