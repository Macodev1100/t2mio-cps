import { IBookRepository } from "../../application/ports/IBookRepository";
import { ILoanRepository } from "../../application/ports/ILoanRepository";
import { IMemberRepository } from "../../application/ports/IMemberRepository";

/** Crea un mock tipado de IBookRepository con jest.fn(). */
export function createMockBookRepository(): jest.Mocked<IBookRepository> {
  return {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByIsbn: jest.fn(),
    save: jest.fn((book) => book),
    update: jest.fn((book) => book),
    delete: jest.fn(),
  };
}

export function createMockMemberRepository(): jest.Mocked<IMemberRepository> {
  return {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByDocument: jest.fn(),
    save: jest.fn((member) => member),
    update: jest.fn((member) => member),
    delete: jest.fn(),
  };
}

export function createMockLoanRepository(): jest.Mocked<ILoanRepository> {
  return {
    findAll: jest.fn(),
    findById: jest.fn(),
    findActiveByMemberId: jest.fn(),
    findActiveByBookIsbn: jest.fn(),
    findActiveByMemberAndIsbn: jest.fn(),
    save: jest.fn((loan) => loan),
    update: jest.fn((loan) => loan),
  };
}
