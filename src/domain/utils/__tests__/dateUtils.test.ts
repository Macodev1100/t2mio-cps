import { addDays, daysAfterDue } from "../dateUtils";

describe("dateUtils", () => {
  describe("addDays", () => {
    it("suma días sin mutar la fecha original", () => {
      const base = new Date(2026, 4, 1);
      const result = addDays(base, 14);

      expect(result.getFullYear()).toBe(2026);
      expect(result.getMonth()).toBe(4);
      expect(result.getDate()).toBe(15);
      expect(base.getDate()).toBe(1);
    });
  });

  describe("daysAfterDue", () => {
    it("devuelve 0 si la devolución es en o antes del vencimiento", () => {
      const due = new Date(2026, 4, 15);
      expect(daysAfterDue(due, new Date(2026, 4, 15))).toBe(0);
      expect(daysAfterDue(due, new Date(2026, 4, 10))).toBe(0);
    });

    it("calcula días enteros de retraso", () => {
      const due = new Date(2026, 4, 10);
      const returned = new Date(2026, 4, 24);
      expect(daysAfterDue(due, returned)).toBe(14);
    });
  });
});
