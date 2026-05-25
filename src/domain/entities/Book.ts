/** Representa un título en el catálogo con control de ejemplares disponibles. */
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  createdAt: Date;
  createdBy: string;
}

export interface CreateBookInput {
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  createdBy: string;
}

export interface UpdateBookInput {
  title?: string;
  author?: string;
  isbn?: string;
  category?: string;
  totalCopies?: number;
}
