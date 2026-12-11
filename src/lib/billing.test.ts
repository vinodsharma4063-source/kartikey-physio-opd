import { describe, expect, it } from "vitest";
import { calculateBalance } from "./billing";

describe("patient billing balance", () => {
  it("calculates the outstanding amount when fees exceed payments", () => {
    expect(calculateBalance(1500, 500)).toEqual({ balanceDue: 1000, advanceCredit: 0 });
  });

  it("reports advance credit instead of a negative balance", () => {
    expect(calculateBalance(500, 750)).toEqual({ balanceDue: 0, advanceCredit: 250 });
  });

  it("handles a fully paid bill", () => {
    expect(calculateBalance(500, 500)).toEqual({ balanceDue: 0, advanceCredit: 0 });
  });
});
