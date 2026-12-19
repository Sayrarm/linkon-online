import {
  DUNGEON_COST,
  CREDIT_DUNGEON_COST,
  DUNGEON_COST_PROTOCORE,
  expDungeonData,
  dungeonData,
  creditDungeonData,
  crystalDungeonData,
} from "@data";
import { DAILY_STAMINA } from "./constants-farmgoal";
import { getTotalBottleExp, getTotalCoreExp } from "./resources";

export const calculateExpFarmingMemory = (remainingExp, dungeonLevel) => {
  if (remainingExp <= 0) return { runs: 0, stamina: 0, days: 0 };
  const dungeon = expDungeonData.find((d) => d.level === dungeonLevel);
  const expPerRun = dungeon?.exp ?? 380;
  const runs = Math.ceil(remainingExp / expPerRun);
  const stamina = runs * DUNGEON_COST;
  return { runs, stamina, days: Math.ceil(stamina / DAILY_STAMINA), expPerRun };
};

export const calculateExpFarmingProtocore = (remainingExp, dungeonLevel) => {
  if (remainingExp <= 0) return { runs: 0, stamina: 0, days: 0 };
  const dungeon = dungeonData.find((d) => d.level === dungeonLevel);
  const expPerRun = dungeon?.exp ?? 1300;
  const runs = Math.ceil(remainingExp / expPerRun);
  const stamina = runs * DUNGEON_COST_PROTOCORE;
  return { runs, stamina, days: Math.ceil(stamina / DAILY_STAMINA), expPerRun };
};

export const calculateCreditsFarming = (
  remainingCredits,
  dungeonLevel,
  isProtocore = false,
) => {
  if (remainingCredits <= 0) return { runs: 0, stamina: 0, days: 0 };
  const dungeon = creditDungeonData.find((d) => d.level === dungeonLevel);
  const creditsPerRun = dungeon?.credits ?? 7600;
  const runs = Math.ceil(remainingCredits / creditsPerRun);
  const cost = isProtocore ? CREDIT_DUNGEON_COST : DUNGEON_COST;
  const stamina = runs * cost;
  return {
    runs,
    stamina,
    days: Math.ceil(stamina / DAILY_STAMINA),
    creditsPerRun,
  };
};

export const calculateCrystalsFarming = (neededCrystals, dungeonLevel) => {
  if (!neededCrystals) return { runs: 0, stamina: 0, days: 0, details: {} };
  const dungeon = crystalDungeonData.find((d) => d.level === dungeonLevel);
  if (!dungeon) return { runs: 0, stamina: 0, days: 0, details: {} };

  let maxRuns = 0;
  const details = {};

  for (const tier of ["N", "R", "SR"]) {
    const needed = neededCrystals[tier] || 0;
    const perRun = dungeon.crystals[tier] || 0;
    if (needed > 0 && perRun > 0) {
      const runs = Math.ceil(needed / perRun);
      details[tier] = { needed, runs, perRun };
      maxRuns = Math.max(maxRuns, runs);
    }
  }

  const stamina = maxRuns * DUNGEON_COST;
  return {
    runs: maxRuns,
    stamina,
    days: Math.ceil(stamina / DAILY_STAMINA),
    details,
  };
};

export const calculateRemaining = (
  goal,
  userResources,
  getCrystalCount,
  getHeartCount,
  replaceable = null,
) => {
  const totalExp =
    goal.type === "memory"
      ? getTotalBottleExp(userResources.bottles)
      : goal.type === "protocore"
        ? getTotalCoreExp(userResources.coreEnergy)
        : 0;

  const remainingExp = Math.max(
    0,
    goal.neededExp - totalExp - (replaceable?.expCovered || 0),
  );
  const remainingCredits = Math.max(
    0,
    goal.neededCredits -
      (userResources.credits || 0) -
      (replaceable?.creditsCovered || 0),
  );

  let remainingCrystals = null;
  if (
    goal.type === "memory" &&
    (goal.neededCrystalsN > 0 ||
      goal.neededCrystalsR > 0 ||
      goal.neededCrystalsSR > 0)
  ) {
    const color = goal.crystalColor || "emerald";
    remainingCrystals = {
      N: Math.max(
        0,
        (goal.neededCrystalsN || 0) -
          getCrystalCount(color, "crystal_n") -
          (replaceable?.crystalsCovered?.N || 0),
      ),
      R: Math.max(
        0,
        (goal.neededCrystalsR || 0) -
          getCrystalCount(color, "crystal_r") -
          (replaceable?.crystalsCovered?.R || 0),
      ),
      SR: Math.max(
        0,
        (goal.neededCrystalsSR || 0) -
          getCrystalCount(color, "crystal_sr") -
          (replaceable?.crystalsCovered?.SR || 0),
      ),
    };
  }

  let remainingHeart = null;
  if (goal.type === "memory" && goal.heart) {
    remainingHeart = Math.max(0, 1 - getHeartCount(goal.heart));
  }

  return {
    exp: remainingExp,
    credits: remainingCredits,
    crystals: remainingCrystals,
    heart: remainingHeart,
  };
};
