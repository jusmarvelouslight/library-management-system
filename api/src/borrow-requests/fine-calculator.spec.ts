import { calculateFine } from "./fine-calculator.js";

describe("calculateFine", () => {
  const rate = 50;

  it("returns zero for an on-time return", () => {
    expect(calculateFine("2026-01-10", "2026-01-10", rate)).toBe(0);
  });

  it("returns zero for an early return", () => {
    expect(calculateFine("2026-01-10", "2026-01-08", rate)).toBe(0);
  });

  it("calculates the correct amount for a late return", () => {
    expect(calculateFine("2026-01-10", "2026-01-13", rate)).toBe(150);
  });

  it("counts calendar days rather than elapsed 24-hour periods", () => {
    expect(
      calculateFine(
        "2026-01-10T23:59:00.000Z",
        "2026-01-11T00:01:00.000Z",
        50,
      ),
    ).toBe(50);
  });

  it("supports decimal rates and rounds the rate to cents", () => {
    expect(calculateFine("2026-01-01", "2026-01-03", "12.345")).toBe(24.70);
  });

  it("rejects invalid dates", () => {
    expect(() => calculateFine("not-a-date", "2026-01-03", 50)).toThrow(
      "dueDate must be a valid date",
    );
  });

  it("rejects negative or non-finite rates", () => {
    expect(() => calculateFine("2026-01-01", "2026-01-02", -1)).toThrow(
      RangeError,
    );
    expect(() => calculateFine("2026-01-01", "2026-01-02", Number.NaN)).toThrow(
      RangeError,
    );
  });
});
