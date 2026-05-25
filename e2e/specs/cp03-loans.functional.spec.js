/**
 * CP03-01 / CP03-02 — Préstamos (HU03)
 */
const { expect } = require("@wdio/globals");
const BooksPage = require("../pageobjects/Books.page");
const MembersPage = require("../pageobjects/Members.page");
const LoansPage = require("../pageobjects/Loans.page");
const { uniqueSuffix } = require("../helpers/testData");

describe("CP03 — Préstamos @functional", () => {
  const suffix = uniqueSuffix();
  const isbn = `978-TEST-${suffix}`;
  const document = `L${suffix}12345`.slice(0, 9).toUpperCase();
  let memberId;

  before(async () => {
    await BooksPage.open();
    await BooksPage.registerBook({
      title: "Libro Préstamo QA",
      author: "Autor QA",
      isbn,
      category: "Pruebas",
      copies: 3,
    });
    await BooksPage.waitForAlertVisible();

    await MembersPage.open();
    await MembersPage.registerMember({
      fullName: "Carlos Préstamo QA",
      document,
      email: `carlos.${suffix}@test.com`,
      phone: "611223344",
    });
    await MembersPage.waitForAlertVisible();
    memberId = await MembersPage.getMemberIdByDocument(document);
  });

  beforeEach(async () => {
    await LoansPage.open();
  });

  it("CP03-01: registra préstamo y reduce disponibilidad (flujo feliz)", async () => {
    await BooksPage.navigateTo("books");
    const availableBefore = await BooksPage.getAvailableCopiesText(isbn);
    await LoansPage.navigateTo("loans");

    await LoansPage.registerLoan(memberId, isbn);

    const alertText = await LoansPage.getAlertText();
    const alertType = await LoansPage.getAlertType();

    expect(alertType).toBe("success");
    expect(alertText).toContain("Préstamo");

    const loanId = await LoansPage.getLoanIdByIsbn(isbn);
    expect(await LoansPage.getLoanStatus(loanId)).toBe("en_curso");

    await BooksPage.navigateTo("books");
    const availableAfter = await BooksPage.getAvailableCopiesText(isbn);
    expect(Number(availableAfter)).toBe(Number(availableBefore) - 1);
  });

  it("CP03-02: rechaza préstamo sin ejemplares disponibles (flujo de error)", async () => {
    const isbnOneCopy = `978-SINGLE-${uniqueSuffix()}`;

    await BooksPage.navigateTo("books");
    await BooksPage.registerBook({
      title: "Libro Un Solo Ejemplar",
      author: "Autor QA",
      isbn: isbnOneCopy,
      category: "Pruebas",
      copies: 1,
    });
    await BooksPage.waitForAlertVisible();

    await LoansPage.navigateTo("loans");
    await LoansPage.registerLoan(memberId, isbnOneCopy);
    await LoansPage.waitForAlertVisible();
    expect(await LoansPage.getAlertType()).toBe("success");

    await LoansPage.registerLoan(memberId, isbnOneCopy);

    const alertText = await LoansPage.getAlertText();
    const alertType = await LoansPage.getAlertType();

    expect(alertType).toBe("error");
    expect(alertText.toLowerCase()).toMatch(/ejemplares|disponibles/);

    await BooksPage.navigateTo("books");
    expect(await BooksPage.getAvailableCopiesText(isbnOneCopy)).toBe("0");
  });
});
