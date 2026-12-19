import {
  getHeartsandExchange,
  getCrystalBoxExchange,
} from "@data";
import { BOTTLE_VALUES } from "./constants-farmgoal";

// Коэффициенты обмена heartsand -> bottles / credits (из getHeartsandExchange)
// heartsandR: 10 шт -> 5 bottles.R; 100 шт -> 50000 credits
// heartsandSR: 5 шт -> 5 bottles.SR; 10 шт -> 50000 credits
// heartsandSSR: 4 шт -> 5 bottles.SSR; 2 шт -> 50000 credits
const HEARTSAND_RULES = {
  R: {
    bottleKey: "R",
    bottleValue: BOTTLE_VALUES.bottle_r,
    perBottle: 10, // heartsand на 5 бутылок
    bottlesPerBatch: 5,
    perCredits: 100, // heartsand на 50000 credits
    creditsPerBatch: 50000,
  },
  SR: {
    bottleKey: "SR",
    bottleValue: BOTTLE_VALUES.bottle_sr,
    perBottle: 5,
    bottlesPerBatch: 5,
    perCredits: 10,
    creditsPerBatch: 50000,
  },
  SSR: {
    bottleKey: "SSR",
    bottleValue: BOTTLE_VALUES.bottle_ssr,
    perBottle: 4,
    bottlesPerBatch: 5,
    perCredits: 2,
    creditsPerBatch: 50000,
  },
};

// Эффективность heartsand по EXP (EXP за 1 heartsand)
// R: 5 бутылок * 50 EXP / 10 = 25 EXP/heartsand
// SR: 5 * 250 / 5 = 250 EXP/heartsand
// SSR: 5 * 1000 / 4 = 1250 EXP/heartsand
const HEARTSAND_EXP_EFFICIENCY = {
  R: (5 * BOTTLE_VALUES.bottle_r) / 10,
  SR: (5 * BOTTLE_VALUES.bottle_sr) / 5,
  SSR: (5 * BOTTLE_VALUES.bottle_ssr) / 4,
};

/**
 * Рассчитывает, сколько заменяемых ресурсов можно потратить на покрытие remaining.
 * Приоритет: EXP -> Credits. Для кристаллов — жадный алгоритм по maxRuns.
 *
 * @param {object} goal
 * @param {object} remaining — базовый remaining (после вычета обычных ресурсов)
 * @param {object} heartsandState — состояние INVENTORY_HEARTSAND
 * @param {object} crystalBoxesState — состояние INVENTORY_CRYSTAL_BOXES
 * @param {object} crystalDungeonData — данные данжей кристаллов (для maxRuns)
 * @returns {object} детализация покрытия
 */
export const calculateReplaceable = (
  goal,
  remaining,
  heartsandState,
  crystalBoxesState,
  crystalDungeonData,
) => {
  const heartsandExchange = getHeartsandExchange(heartsandState);
  const crystalBoxExchange = getCrystalBoxExchange(crystalBoxesState);

  const heartsandUsage = {
    R: { toBottles: 0, toCredits: 0 },
    SR: { toBottles: 0, toCredits: 0 },
    SSR: { toBottles: 0, toCredits: 0 },
  };

  let expCovered = 0;
  let creditsCovered = 0;

  // ===== HEARTSAND =====
  // Для protocore — только credits. Для memory — bottles (EXP) + credits.
  const needExp = goal.type === "memory" ? remaining.exp || 0 : 0;
  const needCredits = remaining.credits || 0;

  // Доступные heartsand по типам
  const available = {
    R: heartsandState["heartsand_r"] || 0,
    SR: heartsandState["heartsand_sr"] || 0,
    SSR: heartsandState["heartsand_ssr"] || 0,
  };

  // Шаг 1: закрываем EXP (только для memory).
  // Идём от самого эффективного типа (SSR -> SR -> R), но не перерасходуем:
  // тратим ровно столько пачек, сколько нужно, чтобы покрыть остаток EXP.
  if (needExp > 0) {
    let expLeft = needExp;
    for (const type of ["SSR", "SR", "R"]) {
      if (expLeft <= 0) break;
      const rule = HEARTSAND_RULES[type];
      const expPerBatch = rule.bottlesPerBatch * rule.bottleValue;
      const batchesAvailable = Math.floor(available[type] / rule.perBottle);
      if (batchesAvailable <= 0) continue;

      const batchesNeeded = Math.ceil(expLeft / expPerBatch);
      const batchesUsed = Math.min(batchesAvailable, batchesNeeded);
      if (batchesUsed <= 0) continue;

      const heartsandUsed = batchesUsed * rule.perBottle;
      heartsandUsage[type].toBottles = heartsandUsed;
      available[type] -= heartsandUsed;
      expCovered += batchesUsed * expPerBatch;
      expLeft -= batchesUsed * expPerBatch;
    }
  }

  // Шаг 2: остаток heartsand пускаем на credits (для memory и protocore).
  if (needCredits > 0) {
    let creditsLeft = needCredits;
    for (const type of ["SSR", "SR", "R"]) {
      if (creditsLeft <= 0) break;
      const rule = HEARTSAND_RULES[type];
      const batchesAvailable = Math.floor(available[type] / rule.perCredits);
      if (batchesAvailable <= 0) continue;

      const batchesNeeded = Math.ceil(creditsLeft / rule.creditsPerBatch);
      const batchesUsed = Math.min(batchesAvailable, batchesNeeded);
      if (batchesUsed <= 0) continue;

      const heartsandUsed = batchesUsed * rule.perCredits;
      heartsandUsage[type].toCredits = heartsandUsed;
      available[type] -= heartsandUsed;
      creditsCovered += batchesUsed * rule.creditsPerBatch;
      creditsLeft -= batchesUsed * rule.creditsPerBatch;
    }
  }

  // ===== CRYSTAL BOXES (только memory) =====
  const crystalsCovered = { N: 0, R: 0, SR: 0 };
  const boxUsage = {
    box_n: 0,
    box_r: 0,
    box_sr: 0,
    box_general: { toN: 0, toR: 0, toSR: 0 },
  };

  if (goal.type === "memory" && remaining.crystals) {
    let needN = remaining.crystals.N || 0;
    let needR = remaining.crystals.R || 0;
    let needSR = remaining.crystals.SR || 0;

    // box_n / box_r / box_sr — 1:1
    const useDirect = (boxKey, need, setNeed) => {
      const avail = crystalBoxExchange[boxKey] || 0;
      const used = Math.min(avail, need);
      if (used > 0) {
        boxUsage[boxKey] = used;
        crystalsCovered[
          boxKey.replace("box_", "").toUpperCase() === "N"
            ? "N"
            : boxKey.replace("box_", "").toUpperCase()
        ] = used;
        setNeed(need - used);
      }
    };
    // Явно, без трюков с именами:
    {
      const avail = crystalBoxExchange.box_n || 0;
      const used = Math.min(avail, needN);
      if (used > 0) {
        boxUsage.box_n = used;
        crystalsCovered.N += used;
        needN -= used;
      }
    }
    {
      const avail = crystalBoxExchange.box_r || 0;
      const used = Math.min(avail, needR);
      if (used > 0) {
        boxUsage.box_r = used;
        crystalsCovered.R += used;
        needR -= used;
      }
    }
    {
      const avail = crystalBoxExchange.box_sr || 0;
      const used = Math.min(avail, needSR);
      if (used > 0) {
        boxUsage.box_sr = used;
        crystalsCovered.SR += used;
        needSR -= used;
      }
    }

    // box_general — жадный по maxRuns
    let general = crystalBoxExchange.box_general || 0;
    const dungeon = crystalDungeonData?.find(
      (d) => d.level === (goal.crystalDungeonLevel || 9),
    );
    const perRun = {
      N: dungeon?.crystals?.N || 1,
      R: dungeon?.crystals?.R || 1,
      SR: dungeon?.crystals?.SR || 1,
    };
    const runsFor = (n, r, sr) =>
      Math.max(
        Math.ceil(n / perRun.N),
        Math.ceil(r / perRun.R),
        Math.ceil(sr / perRun.SR),
      );

    while (general > 0 && (needN > 0 || needR > 0 || needSR > 0)) {
      // Сколько general box нужно, чтобы закрыть каждый тип
      const costN = Math.ceil(needN / 5);
      const costR = Math.ceil(needR / 2);
      const costSR = Math.ceil(needSR);

      // Текущий maxRuns
      const currentRuns = runsFor(needN, needR, needSR);

      // Пробуем потратить 1 general на каждый тип и смотрим, кто сильнее снизит maxRuns
      const candidates = [];
      if (needN > 0) {
        const newRuns = runsFor(Math.max(0, needN - 5), needR, needSR);
        candidates.push({ type: "N", newRuns });
      }
      if (needR > 0) {
        const newRuns = runsFor(needN, Math.max(0, needR - 2), needSR);
        candidates.push({ type: "R", newRuns });
      }
      if (needSR > 0) {
        const newRuns = runsFor(needN, needR, Math.max(0, needSR - 1));
        candidates.push({ type: "SR", newRuns });
      }
      if (candidates.length === 0) break;

      // Выбираем тип с минимальным newRuns (сильнее всего снижает)
      candidates.sort((a, b) => a.newRuns - b.newRuns);
      const best = candidates[0];
      if (best.newRuns >= currentRuns) {
        // Ничего не улучшает — всё равно тратим на самый дефицитный тип
        // (наибольший runs)
        const deficit = [
          { type: "N", runs: Math.ceil(needN / perRun.N) },
          { type: "R", runs: Math.ceil(needR / perRun.R) },
          { type: "SR", runs: Math.ceil(needSR / perRun.SR) },
        ]
          .filter((x) => x.runs > 0)
          .sort((a, b) => b.runs - a.runs)[0];
        if (!deficit) break;
        best.type = deficit.type;
      }

      general -= 1;
      if (best.type === "N") {
        const used = Math.min(5, needN);
        needN -= used;
        crystalsCovered.N += used;
        boxUsage.box_general.toN += 1;
      } else if (best.type === "R") {
        const used = Math.min(2, needR);
        needR -= used;
        crystalsCovered.R += used;
        boxUsage.box_general.toR += 1;
      } else {
        const used = Math.min(1, needSR);
        needSR -= used;
        crystalsCovered.SR += used;
        boxUsage.box_general.toSR += 1;
      }
    }
  }

  return {
    expCovered,
    creditsCovered,
    crystalsCovered,
    heartsandUsage,
    boxUsage,
  };
};
