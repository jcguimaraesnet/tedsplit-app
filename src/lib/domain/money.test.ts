import { describe, expect, it } from "vitest";
import { centsToInput, formatBRL, parseBRL } from "./money";

describe("parseBRL", () => {
  it.each([
    ["1.234,56", 123456],
    ["1234,5", 123450],
    ["R$ 12", 1200],
    ["12.50", 1250],
    ["0,99", 99],
    ["1.000", 100000],
    [" 45 ", 4500],
  ])("reads %s as %i cents", (text, cents) => {
    expect(parseBRL(text)).toBe(cents);
  });

  it.each(["", "abc", "1,234,5", "12,345", "-5"])("rejects %s", (text) => {
    expect(parseBRL(text)).toBeNull();
  });
});

describe("formatting", () => {
  it("formats cents as BRL", () => {
    expect(formatBRL(123456).replace(/\s/g, " ")).toBe("R$ 1.234,56");
  });

  it("round-trips through the input format", () => {
    for (const cents of [1, 99, 100, 123456, 480000]) {
      expect(parseBRL(centsToInput(cents))).toBe(cents);
    }
  });
});
