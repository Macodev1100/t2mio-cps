const BasePage = require("./Base.page");

/**
 * POM — HU03 Préstamos
 */
class LoansPage extends BasePage {
  get section() {
    return $("#section-loans");
  }
  get selectMember() {
    return $("#select-loan-member");
  }
  get selectBook() {
    return $("#select-loan-book");
  }
  get btnConfirm() {
    return $("#btn-loan-register");
  }

  async open() {
    await super.open("/");
    await this.navigateTo("loans");
    await this.section.waitForDisplayed();
    await browser.pause(300);
  }

  async selectMemberById(memberId) {
    await this.selectMember.waitForDisplayed();
    await this.selectMember.selectByAttribute("value", memberId);
  }

  async selectBookByIsbn(isbn) {
    await this.selectBook.selectByAttribute("value", isbn);
  }

  async confirmLoan() {
    await this.btnConfirm.waitForClickable();
    await this.btnConfirm.click();
  }

  async registerLoan(memberId, isbn) {
    await this.selectMemberById(memberId);
    await this.selectBookByIsbn(isbn);
    await this.confirmLoan();
  }

  rowByLoanId(loanId) {
    return $(`tr[data-loan-id="${loanId}"]`);
  }

  async getLoanStatus(loanId) {
    const row = this.rowByLoanId(loanId);
    await row.waitForDisplayed();
    const cells = await row.$$("td");
    return cells[3].getText();
  }

  async getLastLoanIdFromTable() {
    const rows = await $("#table-loans-body").$$("tr");
    const last = rows[rows.length - 1];
    return last.getAttribute("data-loan-id");
  }

  async getLoanIdByIsbn(isbn) {
    const row = await $(`tr[data-book-isbn="${isbn}"][data-status="en_curso"]`);
    await row.waitForDisplayed();
    return row.getAttribute("data-loan-id");
  }
}

module.exports = new LoansPage();
