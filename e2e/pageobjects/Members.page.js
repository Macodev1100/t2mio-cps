const BasePage = require("./Base.page");

/**
 * POM — HU02 Gestión de Miembros
 */
class MembersPage extends BasePage {
  get section() {
    return $("#section-members");
  }
  get inputName() {
    return $("#input-member-name");
  }
  get inputDocument() {
    return $("#input-member-document");
  }
  get inputEmail() {
    return $("#input-member-email");
  }
  get inputPhone() {
    return $("#input-member-phone");
  }
  get btnRegister() {
    return $("#btn-member-submit");
  }

  async open() {
    await super.open("/");
    await this.navigateTo("members");
    await this.section.waitForDisplayed();
  }

  async fillForm({ fullName, document, email, phone }) {
    await this.inputName.setValue(fullName);
    await this.inputDocument.setValue(document);
    await this.inputEmail.setValue(email);
    await this.inputPhone.setValue(phone);
  }

  async clearForm() {
    await this.inputName.setValue("");
    await this.inputDocument.setValue("");
    await this.inputEmail.setValue("");
    await this.inputPhone.setValue("");
  }

  async submitRegistration() {
    await this.btnRegister.click();
  }

  async registerMember(data) {
    await this.fillForm(data);
    await this.submitRegistration();
  }

  rowByDocument(document) {
    return $(`tr[data-document="${document.toUpperCase()}"]`);
  }

  async isMemberListed(document) {
    return this.rowByDocument(document).isDisplayed();
  }

  async getMemberIdByDocument(document) {
    const row = this.rowByDocument(document);
    await row.waitForDisplayed();
    const cells = await row.$$("td");
    return cells[0].getText();
  }
}

module.exports = new MembersPage();
