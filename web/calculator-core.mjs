export function calculatePosition(balance, stopLossUnits, riskPercent, rewardMultiplier) {
  const values = [balance, stopLossUnits, riskPercent, rewardMultiplier];
  if (!values.every(Number.isFinite)) throw new TypeError("All calculator inputs must be finite numbers.");
  if (balance <= 0) throw new RangeError("Balance must be greater than zero.");
  if (stopLossUnits <= 0) throw new RangeError("Stop loss must be greater than zero.");
  if (riskPercent <= 0 || riskPercent > 100) throw new RangeError("Risk must be above 0 and at most 100 percent.");
  if (rewardMultiplier <= 0) throw new RangeError("Reward multiplier must be greater than zero.");

  const riskBudgetUsc = balance * riskPercent / 100;
  const priceMoveUsd = stopLossUnits * 0.10;
  // 1 cent lot is modeled as approximately 1 troy ounce:
  // each $0.10 price movement is about 10 USC for one cent lot.
  const lossPerCentLotUsc = stopLossUnits * 10;
  const rawLot = riskBudgetUsc / lossPerCentLotUsc;
  const roundedLot = Math.floor((rawLot + 1e-10) * 100) / 100;
  const lot = roundedLot >= 0.01 ? roundedLot : 0;
  const takeProfitUnits = stopLossUnits * rewardMultiplier;
  const potentialLossUsc = lot * lossPerCentLotUsc;
  const potentialProfitUsc = lot * takeProfitUnits * 10;
  const actualRiskPercent = potentialLossUsc / balance * 100;

  return {
    riskBudgetUsc,
    priceMoveUsd,
    lot,
    takeProfitUnits,
    potentialLossUsc,
    potentialProfitUsc,
    actualRiskPercent,
    belowMinimum: lot < 0.01
  };
}
