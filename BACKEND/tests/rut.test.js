const { normalizeRut } = require("../src/utils/rut");

describe("normalizeRut", () => {
  test("CP-AUT-01: elimina los puntos del RUT", () => {
    expect(normalizeRut("12.345.678-9")).toBe("12345678-9");
  });
  test("CP-AUT-02: conserva guion y digito verificador K", () => {
    expect(normalizeRut("9.876.543-K")).toBe("9876543-K");
  });
  test("CP-AUT-03: no altera un RUT ya normalizado", () => {
    expect(normalizeRut("12345678-9")).toBe("12345678-9");
  });
  test("CP-AUT-04: devuelve el mismo valor si es vacio o nulo", () => {
    expect(normalizeRut("")).toBe("");
    expect(normalizeRut(null)).toBeNull();
    expect(normalizeRut(undefined)).toBeUndefined();
  });
});
