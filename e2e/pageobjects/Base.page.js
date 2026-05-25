/**
 * Page Object base: alertas globales y navegación común.
 * Los asserts viven en los specs; aquí solo selectores y acciones.
 */
class BasePage {
  get alert() {
    return $("#system-alert");
  }

  open(path = "/") {
    return browser.url(path);
  }

  async waitForAlertVisible() {
    await browser.waitUntil(
      async () => {
        const hidden = await this.alert.getAttribute("class");
        return hidden && !hidden.includes("alert-hidden");
      },
      { timeoutMsg: "Se esperaba que la alerta del sistema fuera visible" }
    );
  }

  async getAlertText() {
    await this.waitForAlertVisible();
    return this.alert.getText();
  }

  async getAlertType() {
    await this.waitForAlertVisible();
    return this.alert.getAttribute("data-alert-type");
  }

  async navigateTo(moduleName) {
    const navId = `#nav-${moduleName}`;
    await $(navId).waitForClickable();
    await $(navId).click();
    await $(`#section-${moduleName}`).waitForDisplayed();
  }
}

module.exports = BasePage;
