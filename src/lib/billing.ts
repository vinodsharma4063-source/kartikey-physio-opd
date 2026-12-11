export type AccountLedgerInput = {
  opdFees: number;
  packageFees: number;
  homeVisitFees: number;
  allocatedPayments: number;
  unallocatedPayments: number;
};

const toCents = (value: number) => Math.round((Number.isFinite(Number(value)) ? Number(value) : 0) * 100);
const fromCents = (value: number) => value / 100;

export function calculateAccountLedger(input: AccountLedgerInput) {
  const opdFees = toCents(input.opdFees);
  const packageFees = toCents(input.packageFees);
  const homeVisitFees = toCents(input.homeVisitFees);
  const allocatedPayments = toCents(input.allocatedPayments);
  const unallocatedPayments = toCents(input.unallocatedPayments);
  const totalCharges = opdFees + packageFees + homeVisitFees;
  const totalPaid = allocatedPayments + unallocatedPayments;
  const net = totalCharges - totalPaid;

  return {
    opdFees: fromCents(opdFees),
    packageFees: fromCents(packageFees),
    homeVisitFees: fromCents(homeVisitFees),
    totalCharges: fromCents(totalCharges),
    allocatedPayments: fromCents(allocatedPayments),
    unallocatedPayments: fromCents(unallocatedPayments),
    totalPaid: fromCents(totalPaid),
    balanceDue: fromCents(Math.max(net, 0)),
    advanceCredit: fromCents(Math.max(-net, 0))
  };
}

/** Backwards-compatible helper for screens not yet migrated to the full ledger. */
export function calculateBalance(sessionFees: number, paymentsReceived: number) {
  const ledger = calculateAccountLedger({
    opdFees: sessionFees,
    packageFees: 0,
    homeVisitFees: 0,
    allocatedPayments: 0,
    unallocatedPayments: paymentsReceived
  });
  return { balanceDue: ledger.balanceDue, advanceCredit: ledger.advanceCredit };
}
