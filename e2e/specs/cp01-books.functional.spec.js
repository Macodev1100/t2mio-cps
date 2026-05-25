/**
 * CP01-01 / CP01-02 — Gestión de Libros (HU01)
 * Asserts en el spec; interacción en BooksPage (POM).
 */
const { expect } = require("@wdio/globals");
const BooksPage = require("../pageobjects/Books.page");
const { bookHappyPath, bookDuplicate, uniqueSuffix } = require("../helpers/testData");

describe("CP01 — Gestión de Libros @functional", () => {
  beforeEach(async () => {
    await BooksPage.open();
  });

  it("CP01-01: registra un libro nuevo con ISBN único (flujo feliz)", async () => {
    const book = bookHappyPath(uniqueSuffix());

    await BooksPage.registerBook({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      copies: book.copies,
    });

    const alertText = await BooksPage.getAlertText();
    const alertType = await BooksPage.getAlertType();

    expect(alertType).toBe("success");
    expect(alertText).toContain("registrado");
    expect(await BooksPage.isBookListed(book.isbn)).toBe(true);
    expect(await BooksPage.getAvailableCopiesText(book.isbn)).toBe(String(book.copies));
  });

  it("CP01-02: rechaza registro con ISBN duplicado (flujo de error)", async () => {
    const suffix = uniqueSuffix();
    const isbn = `978-84-1234-${suffix}`;
    const duplicateTitle = "Otro título con mismo ISBN";

    await BooksPage.registerBook({
      title: "Don Quijote",
      author: "Miguel de Cervantes",
      isbn,
      category: "Clásico",
      copies: 1,
    });
    await BooksPage.waitForAlertVisible();
    await expect(await BooksPage.getAlertType()).toBe("success");

    await BooksPage.registerBook({
      title: duplicateTitle,
      author: "Autor Prueba QA",
      isbn,
      category: "Ficción",
      copies: 1,
    });

    const alertText = await BooksPage.getAlertText();
    const alertType = await BooksPage.getAlertType();

    expect(alertType).toBe("error");
    expect(alertText.toLowerCase()).toMatch(/isbn|registrado/);
    const rows = await $$(`tr[data-isbn="${isbn}"]`);
    expect(rows.length).toBe(1);
  });
});
