import { BOTTLE_VALUES, CORE_VALUES, CAPSULE_VALUES } from "./constants-farmgoal";

const sumByValues = (state, values) =>
  Object.entries(state || {}).reduce(
    (total, [key, count]) => total + count * (values[key] || 0),
    0,
  );

export const getTotalBottleExp = (bottles) =>
  sumByValues(bottles, BOTTLE_VALUES);
export const getTotalCoreExp = (coreEnergy) =>
  sumByValues(coreEnergy, CORE_VALUES);
export const getTotalStaminaFromCapsules = (capsules) =>
  sumByValues(capsules, CAPSULE_VALUES);
