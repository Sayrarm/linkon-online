import { useMemo } from "react";

const sumValues = (items, state) =>
  items.reduce((acc, it) => acc + (state[it.id] || 0) * (it.value || 0), 0);

export function useTotals(
  bottles,
  bottlesState,
  coreEnergy,
  coreEnergyState,
  capsules,
  capsulesState,
) {
  return useMemo(
    () => ({
      bottlesExp: sumValues(bottles, bottlesState),
      coreEnergyExp: sumValues(coreEnergy, coreEnergyState),
      staminaExp: sumValues(capsules, capsulesState),
    }),
    [
      bottles,
      bottlesState,
      coreEnergy,
      coreEnergyState,
      capsules,
      capsulesState,
    ],
  );
}
