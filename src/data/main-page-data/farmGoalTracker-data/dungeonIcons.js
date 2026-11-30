import { bossImg } from "@data";
import { CRYSTAL_BOSS_MAP } from "./constants-farmgoal.js";

export const getDungeonIcon = (goal, crystalColor = null) => {
  if (goal.type === "memory" && crystalColor) {
    const bossId = CRYSTAL_BOSS_MAP[crystalColor];
    if (bossId) return bossImg.find((b) => b.id === bossId)?.img ?? null;
  }
  if (goal.type === "memory")
    return bossImg.find((b) => b.id === "Heartbreaker")?.img ?? null;
  if (goal.type === "protocore")
    return bossImg.find((b) => b.id === "Core_Hunt")?.img ?? null;
  return null;
};
