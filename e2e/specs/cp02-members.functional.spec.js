/**
 * CP02-01 / CP02-02 — Gestión de Miembros (HU02)
 */
const { expect } = require("@wdio/globals");
const MembersPage = require("../pageobjects/Members.page");
const { memberHappyPath, uniqueSuffix } = require("../helpers/testData");

describe("CP02 — Gestión de Miembros @functional", () => {
  beforeEach(async () => {
    await MembersPage.open();
  });

  it("CP02-01: registra un miembro con datos válidos (flujo feliz)", async () => {
    const suffix = uniqueSuffix();
    const member = memberHappyPath(suffix);

    await MembersPage.registerMember(member);

    const alertText = await MembersPage.getAlertText();
    const alertType = await MembersPage.getAlertType();

    expect(alertType).toBe("success");
    expect(alertText).toContain("registrado");
    expect(await MembersPage.isMemberListed(member.document)).toBe(true);

    const row = await MembersPage.rowByDocument(member.document);
    const statusCell = await row.$("td:nth-child(4)");
    expect(await statusCell.getText()).toBe("activo");
  });

  it("CP02-02: rechaza alta con datos incompletos (flujo de error)", async () => {
    await MembersPage.clearForm();
    await MembersPage.inputName.setValue("Juan Pérez");
    await MembersPage.submitRegistration();

    const alertText = await MembersPage.getAlertText();
    const alertType = await MembersPage.getAlertType();

    expect(alertType).toBe("error");
    expect(alertText.toLowerCase()).toMatch(/obligatorios|complete/);
    expect(await MembersPage.isMemberListed("")).toBe(false);
    const rows = await $("#table-members-body").$$("tr");
    const juanRows = [];
    for (const row of rows) {
      const text = await row.getText();
      if (text.includes("Juan Pérez")) juanRows.push(row);
    }
    expect(juanRows.length).toBe(0);
  });
});
