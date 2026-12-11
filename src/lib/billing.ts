export function calculateBalance(sessionFees: number, paymentsReceived: number) {
  const net = Number(sessionFees) - Number(paymentsReceived);
  return {
    balanceDue: Math.max(net, 0),
    advanceCredit: Math.max(-net, 0)
  };
}
