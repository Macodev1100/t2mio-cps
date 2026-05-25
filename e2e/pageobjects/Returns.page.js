const BasePage = require("./Base.page");

/**
 * POM — HU04 Devoluciones
 */
class ReturnsPage extends BasePage {
  get section() {
    return $("#section-returns");
  }
  get selectLoan() {
    return $("#select-return-loan");
  }
  get inputReturnDate() {
    return $("#input-return-date");
  }
  get btnConfirm() {
    return $("#btn-return-register");
  }
  get summary() {
    return $('[data-testid="return-summary"]');
  }

  async open() {
    await super.open("/");
    await this.navigateTo("returns");
    await this.section.waitForDisplayed();
    await browser.pause(300);
  }

  async selectLoanById(loanId) {
    await this.selectLoan.waitForDisplayed();
    await browser.waitUntil(
      async () => (await $(`#select-return-loan option[value="${loanId}"]`)).isExisting(),
      { timeoutMsg: `Préstamo ${loanId} no está en el selector` }
    );
    await browser.execute((id) => {
      const sel = document.getElementById("select-return-loan");
      sel.value = id;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, loanId);
  }

  async selectLoanByBookIsbn(isbn) {
    await this.selectLoan.waitForDisplayed();
    await browser.waitUntil(
      async () => {
        const options = await $$("#select-return-loan option");
        for (const opt of options) {
          const text = await opt.getText();
          if (text.includes(isbn)) return true;
        }
        return false;
      },
      { timeoutMsg: `Préstamo activo con ISBN ${isbn} no listado` }
    );
    await browser.execute((bookIsbn) => {
      const sel = document.getElementById("select-return-loan");
      const option = Array.from(sel.options).find((o) => o.textContent.includes(bookIsbn));
      if (!option) throw new Error(`ISBN ${bookIsbn} no encontrado en devoluciones`);
      sel.value = option.value;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, isbn);
  }

  async setReturnDate(isoDateString) {
    const datePart = isoDateString.slice(0, 10);
    await browser.execute((d) => {
      const el = document.getElementById("input-return-date");
      el.value = d;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, datePart);
  }

  async confirmReturn() {
    await this.btnConfirm.waitForClickable();
    await this.btnConfirm.click();
  }

  async registerReturn(loanId, returnDate, { bookIsbn } = {}) {
    if (bookIsbn) {
      await this.selectLoanByBookIsbn(bookIsbn);
    } else {
      await this.selectLoanById(loanId);
    }
    if (returnDate) {
      await this.setReturnDate(returnDate);
    }
    await this.confirmReturn();
    await this.waitForAlertVisible();
  }

  async getSummaryText() {
    await this.summary.waitForDisplayed();
    return this.summary.getText();
  }

  historyRowByLoanId(loanId) {
    return $(`#table-returns-body tr[data-loan-id="${loanId}"]`);
  }
}

module.exports = new ReturnsPage();
