import { describe, expect, it } from "vitest";
import { calculateAccountLedger, calculateBalance } from "./billing";

describe("patient account ledger", () => {
  it("separates OPD, package and completed home visit charges", () => {
    expect(calculateAccountLedger({
      opdFees: 1000, packageFees: 3000, homeVisitFees: 500,
      allocatedPayments: 1200, unallocatedPayments: 300
    })).toEqual({
      opdFees: 1000, packageFees: 3000, homeVisitFees: 500,
      totalCharges: 4500, allocatedPayments: 1200, unallocatedPayments: 300,
      totalPaid: 1500, balanceDue: 3000, advanceCredit: 0
    });
  });

  it("reports unused advance separately from allocated amounts", () => {
    const ledger = calculateAccountLedger({
      opdFees: 500, packageFees: 0, homeVisitFees: 0,
      allocatedPayments: 300, unallocatedPayments: 400
    });
    expect(ledger.balanceDue).toBe(0);
    expect(ledger.advanceCredit).toBe(200);
  });

  it("rounds currency to paise before calculating totals", () => {
    const ledger = calculateAccountLedger({
      opdFees: 100.105, packageFees: 0, homeVisitFees: 0,
      allocatedPayments: 0, unallocatedPayments: 50.10
    });
    expect(ledger.totalCharges).toBe(100.11);
    expect(ledger.balanceDue).toBe(50.01);
  });

  it("keeps the existing balance helper backwards compatible", () => {
    expect(calculateBalance(1500, 500)).toEqual({ balanceDue: 1000, advanceCredit: 0 });
  });
});
