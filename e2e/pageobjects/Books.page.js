const BasePage = require("./Base.page");

/**
 * POM — HU01 Gestión de Libros
 */
class BooksPage extends BasePage {
  get section() {
    return $("#section-books");
  }
  get inputTitle() {
    return $("#input-book-title");
  }
  get inputAuthor() {
    return $("#input-book-author");
  }
  get inputIsbn() {
    return $("#input-book-isbn");
  }
  get inputCategory() {
    return $("#input-book-category");
  }
  get inputCopies() {
    return $("#input-book-copies");
  }
  get btnRegister() {
    return $("#btn-book-submit");
  }
  get tableBody() {
    return $("#table-books-body");
  }

  async open() {
    await this.openPath();
    await this.navigateTo("books");
    await this.section.waitForDisplayed();
  }

  async openPath() {
    return super.open("/");
  }

  async fillForm({ title, author, isbn, category, copies }) {
    await this.inputTitle.setValue(title);
    await this.inputAuthor.setValue(author);
    await this.inputIsbn.setValue(isbn);
    await this.inputCategory.setValue(category);
    await this.inputCopies.setValue(String(copies));
  }

  async submitRegistration() {
    await this.btnRegister.waitForClickable();
    await this.btnRegister.click();
  }

  async registerBook(bookData) {
    await this.resetForm();
    await this.fillForm(bookData);
    await this.submitRegistration();
  }

  rowByIsbn(isbn) {
    return $(`tr[data-isbn="${isbn}"]`);
  }

  async getAvailableCopiesText(isbn) {
    const safeId = isbn.replace(/[^a-zA-Z0-9]/g, "");
    const cell = await $(`#available-${safeId}`);
    let text = (await cell.isExisting()) ? await cell.getText() : "";
    if (!text) {
      const row = this.rowByIsbn(isbn);
      const cells = await row.$$("td");
      text = await cells[2].getText();
    }
    return text.split("/")[0].trim();
  }

  async resetForm() {
    await browser.execute(() => {
      const id = document.getElementById("input-book-id");
      if (id) id.value = "";
    });
    const cancel = await $("#btn-book-cancel-edit");
    if (await cancel.isDisplayed()) {
      await cancel.click();
    }
  }

  async isBookListed(isbn) {
    return this.rowByIsbn(isbn).isDisplayed();
  }
}

module.exports = new BooksPage();
