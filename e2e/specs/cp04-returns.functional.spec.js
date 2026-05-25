/**
 * CP04-01 / CP04-02 — Devoluciones (HU04)
 */
const { expect } = require("@wdio/globals");
const BooksPage = require("../pageobjects/Books.page");
const MembersPage = require("../pageobjects/Members.page");
const LoansPage = require("../pageobjects/Loans.page");
const ReturnsPage = require("../pageobjects/Returns.page");
const { uniqueSuffix } = require("../helpers/testData");

describe("CP04 — Devoluciones @functional", () => {
  async function seedBookMemberAndLoan(isbn, document, copies = 1) {
    await BooksPage.open();
    await BooksPage.registerBook({
      title: `Libro Devolución ${isbn}`,
      author: "Autor QA",
      isbn,
      category: "Pruebas",
      copies,
    });
    await BooksPage.waitForAlertVisible();

    await MembersPage.open();
    await MembersPage.registerMember({
      fullName: "María Devolución QA",
      document,
      email: `maria.${uniqueSuffix()}@test.com`,
      phone: "622334455",
    });
    await MembersPage.waitForAlertVisible();
    const memberId = await MembersPage.getMemberIdByDocument(document);

    await LoansPage.open();
    await LoansPage.registerLoan(memberId, isbn);
    await LoansPage.waitForAlertVisible();
    await browser.pause(500);
    const loanId = await LoansPage.getLoanIdByIsbn(isbn);
    return { memberId, loanId };
  }

  it("CP04-01: devolución en plazo sin multa (flujo feliz)", async () => {
    const suffix = uniqueSuffix();
    const isbn = `978-RET-OK-${suffix}`;
    const document = `R${suffix}12345`.slice(0, 9).toUpperCase();
    const { loanId } = await seedBookMemberAndLoan(isbn, document);

    await ReturnsPage.open();
    await ReturnsPage.registerReturn(loanId);

    const alertType = await ReturnsPage.getAlertType();
    const alertText = await ReturnsPage.getAlertText();

    expect(alertType).toBe("success");
    expect(alertText.toLowerCase()).toMatch(/devolución|sin mora/);

    const summary = await ReturnsPage.getSummaryText();
    expect(summary).toContain("multa 0");

    const historyRow = ReturnsPage.historyRowByLoanId(loanId);
    await historyRow.waitForDisplayed();
    const fineCell = await historyRow.$("td:nth-child(3)");
    expect(await fineCell.getText()).toBe("0");
  });

  it("CP04-02: devolución tardía con cálculo de mora (flujo alternativo)", async () => {
    const suffix = uniqueSuffix();
    const isbn = `978-RET-LATE-${suffix}`;
    const document = `T${suffix}12345`.slice(0, 9).toUpperCase();
    const { loanId } = await seedBookMemberAndLoan(isbn, document);

    await ReturnsPage.open();
    await ReturnsPage.registerReturn(loanId, "2099-06-15", { bookIsbn: isbn });

    const alertType = await ReturnsPage.getAlertType();
    expect(alertType).toBe("warning");

    const summary = await ReturnsPage.getSummaryText();
    expect(summary).toMatch(/retraso \d+ días/);
    expect(summary).toMatch(/multa [1-9]/);

    const historyRow = ReturnsPage.historyRowByLoanId(loanId);
    await historyRow.waitForDisplayed();
    const lateDaysCell = await historyRow.$("td:nth-child(4)");
    const fineCell = await historyRow.$("td:nth-child(3)");
    expect(Number(await lateDaysCell.getText())).toBeGreaterThan(0);
    expect(Number(await fineCell.getText())).toBeGreaterThan(0);
  });
});
