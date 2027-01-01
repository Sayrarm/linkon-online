import {
  createEmptyStats,
  applyBaseCritDmgBonus,
  calculateFinalStats,
  mergeStats,
  computeKitDamage,
  detectDamageType,
  getCardBaseStats,
  createBaseStatsCache,
  filterByStella,
  splitProtocoresByType,
  statMatches,
} from "@data";

// ===== Клонирование results =====
const cloneResults = (results) => ({
  solar1: results.solar1 ? { ...results.solar1 } : null,
  solar2: results.solar2 ? { ...results.solar2 } : null,
  lunar1: results.lunar1 ? { ...results.lunar1 } : null,
  lunar2: results.lunar2 ? { ...results.lunar2 } : null,
  lunar3: results.lunar3 ? { ...results.lunar3 } : null,
  lunar4: results.lunar4 ? { ...results.lunar4 } : null,
});

// ===== Сбор использованных id из results =====
const collectUsedIds = (results) => {
  const ids = new Set();
  Object.values(results).forEach((slot) => {
    if (!slot) return;
    Object.values(slot).forEach((p) => {
      if (p) ids.add(p.id);
    });
  });
  return ids;
};

// ===== Сортировка слотов по потенциалу карточки =====
const sortSlotsByPotential = (slotIds, cards, getBaseStatsFn) => {
  return [...slotIds].sort((a, b) => {
    const cardA = cards[a];
    const cardB = cards[b];

    const baseA = cardA ? getBaseStatsFn(cardA) : null;
    const baseB = cardB ? getBaseStatsFn(cardB) : null;

    const potA = (baseA?.hp || 0) + (baseA?.atk || 0) + (baseA?.def || 0);
    const potB = (baseB?.hp || 0) + (baseB?.atk || 0) + (baseB?.def || 0);

    if (potB !== potA) return potB - potA;

    return (cardA?.id || 0) - (cardB?.id || 0);
  });
};

// ===== Жёсткий фильтр по main stat (без fallback) =====
// ← NEW: если нужного main stat нет — возвращаем пустой пул,
// а не весь пул. Это гарантирует, что выбранный delta/beta
// будет стоять именно там, где требуется, или слот останется пустым.
const filterByMainStatStrict = (pool, mainStatFilter) => {
  if (!mainStatFilter) return pool;
  return pool.filter((p) => statMatches(p.mainStat, mainStatFilter));
};

// ===== Расчёт статов команды =====
export const calculateTeamStats = (
  cards,
  results,
  getBaseStatsFn = getCardBaseStats,
) => {
  const total = createEmptyStats();

  Object.entries(cards).forEach(([slotId, card]) => {
    if (!card) return;

    const baseStats = getBaseStatsFn(card);
    if (!baseStats) return;

    const slotResults = results[slotId] || {};
    const protocores = Object.values(slotResults).filter(Boolean);

    const cardFinalStats = calculateFinalStats(card, baseStats, protocores);
    if (cardFinalStats) {
      mergeStats(total, cardFinalStats);
    }
  });

  return applyBaseCritDmgBonus(total);
};

// ===== Оценка урона команды =====
const evaluateTeamDamage = (
  cards,
  results,
  context,
  damageType,
  getBaseStatsFn,
) => {
  const teamStats = calculateTeamStats(cards, results, getBaseStatsFn);
  const { baseSum, weakenedSum, critSum } = computeKitDamage(
    teamStats,
    context,
  );

  switch (damageType) {
    case "weakened":
      return weakenedSum;
    case "crit":
      return critSum;
    case "base":
    default:
      return baseSum;
  }
};

// ===== Greedy: подбор лучшей пары для слота =====
const pickBestPairForSlot = ({
  slotId,
  poolA,
  poolB,
  currentResults,
  isSolar,
  cards,
  context,
  damageType,
  getBaseStatsFn,
  usedIds,
}) => {
  const candidatesA = poolA.filter((p) => !usedIds.has(p.id));
  const candidatesB = poolB.filter((p) => !usedIds.has(p.id));

  // Если нет ни A, ни B — слот пропускаем (останется пустым)
  if (candidatesA.length === 0 && candidatesB.length === 0) {
    return null;
  }

  // Если B (beta/delta) нет — ставим только A (alpha/gamma), если он есть.
  // Это позволяет слоту быть частично заполненным, но не ломает оптимизацию.
  if (candidatesB.length === 0) {
    if (candidatesA.length === 0) return null;
    // Ставим лучший A без B
    let bestA = null;
    let bestDamage = -Infinity;
    for (const a of candidatesA) {
      const trialResults = {
        ...currentResults,
        [slotId]: isSolar
          ? { alpha: a, beta: null }
          : { gamma: a, delta: null },
      };
      const damage = evaluateTeamDamage(
        cards,
        trialResults,
        context,
        damageType,
        getBaseStatsFn,
      );
      if (damage > bestDamage) {
        bestDamage = damage;
        bestA = a;
      }
    }
    return isSolar
      ? { alpha: bestA, beta: null }
      : { gamma: bestA, delta: null };
  }

  const listA = candidatesA.length > 0 ? candidatesA : [null];
  const listB = candidatesB;

  let bestPair = null;
  let bestDamage = -Infinity;

  for (const a of listA) {
    for (const b of listB) {
      const trialResults = {
        ...currentResults,
        [slotId]: isSolar ? { alpha: a, beta: b } : { gamma: a, delta: b },
      };

      const damage = evaluateTeamDamage(
        cards,
        trialResults,
        context,
        damageType,
        getBaseStatsFn,
      );

      if (damage > bestDamage) {
        bestDamage = damage;
        bestPair = isSolar ? { alpha: a, beta: b } : { gamma: a, delta: b };
      }
    }
  }

  return bestPair;
};

// ← NEW: перестановки (для 4 delta-целей)
const permutations = (arr) => {
  if (arr.length <= 1) return [arr];
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const perm of permutations(rest)) {
      result.push([arr[i], ...perm]);
    }
  }
  return result;
};

// ← NEW: уникальные перестановки (если среди целей есть одинаковые)
const uniquePermutations = (arr) => {
  const seen = new Set();
  const out = [];
  for (const p of permutations(arr)) {
    const key = p.map((x) => x ?? "__null__").join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
};

// ===== Главная функция оптимизации =====
export const optimizeTeam = ({
  cards,
  allProtocores,
  targets,
  context,
  damageTypeOverride,
  randomizeSeed,
}) => {
  // ← CHANGED: определяем damageType по первому непустому delta
  const primaryDelta =
    targets.delta1 ||
    targets.delta2 ||
    targets.delta3 ||
    targets.delta4 ||
    null;
  const damageType = damageTypeOverride || detectDamageType(primaryDelta);

  // Если randomizeSeed — перемешиваем пулы перед greedy
  if (randomizeSeed !== undefined) {
    const shuffle = (arr) => {
      const copy = [...arr];
      let seed = randomizeSeed;
      const rand = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    allProtocores = shuffle(allProtocores);
  }
  const getBaseStatsFn = createBaseStatsCache();

  const { alpha, beta, gamma, delta } = splitProtocoresByType(allProtocores);

  const emptyResults = {
    solar1: null,
    solar2: null,
    lunar1: null,
    lunar2: null,
    lunar3: null,
    lunar4: null,
  };

  // =========================================================
  // ФАЗА 1: GREEDY
  // =========================================================

  // ---------- SOLAR ----------
  const solarSlots = ["solar1", "solar2"];
  const solarSlotOrder = sortSlotsByPotential(
    solarSlots,
    cards,
    getBaseStatsFn,
  );

  const betaAssignments = [
    { solar1: targets.beta1, solar2: targets.beta2 },
    { solar1: targets.beta2, solar2: targets.beta1 },
  ];

  let bestSolarResult = null;
  let bestSolarDamage = -Infinity;
  let bestSolarAssignment = null;

  for (const assignment of betaAssignments) {
    const usedIds = new Set();
    const solarResults = { ...emptyResults };

    for (const slotId of solarSlotOrder) {
      const card = cards[slotId];
      if (!card) continue;

      const alphaPool = filterByStella(alpha, card);
      // ← CHANGED: strict-фильтр вместо fallback
      const betaPool = filterByMainStatStrict(
        filterByStella(beta, card),
        assignment[slotId],
      );

      const bestPair = pickBestPairForSlot({
        slotId,
        poolA: alphaPool,
        poolB: betaPool,
        currentResults: solarResults,
        isSolar: true,
        cards,
        context,
        damageType,
        getBaseStatsFn,
        usedIds,
      });

      if (bestPair) {
        solarResults[slotId] = bestPair;
        if (bestPair.alpha) usedIds.add(bestPair.alpha.id);
        if (bestPair.beta) usedIds.add(bestPair.beta.id);
      }
    }

    const solarDamage = evaluateTeamDamage(
      cards,
      solarResults,
      context,
      damageType,
      getBaseStatsFn,
    );

    if (solarDamage > bestSolarDamage) {
      bestSolarDamage = solarDamage;
      bestSolarResult = solarResults;
      bestSolarAssignment = assignment;
    }
  }

  // ---------- LUNAR ----------
  const lunarSlots = ["lunar1", "lunar2", "lunar3", "lunar4"];
  const lunarSlotOrder = sortSlotsByPotential(
    lunarSlots,
    cards,
    getBaseStatsFn,
  );

  // ← CHANGED: 4 конкретных delta-цели + перебор перестановок
  const deltaTargets = [
    targets.delta1 || null,
    targets.delta2 || null,
    targets.delta3 || null,
    targets.delta4 || null,
  ];

  // ← NEW: если хоть один null — не перебираем перестановки
  const hasNullDelta = deltaTargets.some((d) => !d);

  const deltaAssignments = hasNullDelta
    ? [
        {
          lunar1: deltaTargets[0],
          lunar2: deltaTargets[1],
          lunar3: deltaTargets[2],
          lunar4: deltaTargets[3],
        },
      ]
    : uniquePermutations(deltaTargets).map(([d1, d2, d3, d4]) => ({
        lunar1: d1,
        lunar2: d2,
        lunar3: d3,
        lunar4: d4,
      }));

  let bestLunarResult = null;
  let bestLunarDamage = -Infinity;
  let bestDeltaAssignment = null;

  for (const assignment of deltaAssignments) {
    const usedIdsLunar = new Set();
    const lunarResults = { ...emptyResults };

    for (const slotId of lunarSlotOrder) {
      const card = cards[slotId];
      if (!card) continue;

      const deltaFilter = assignment[slotId];
      const gammaPool = filterByStella(gamma, card);
      // ← CHANGED: strict-фильтр вместо fallback
      const deltaPool = filterByMainStatStrict(
        filterByStella(delta, card),
        deltaFilter,
      );

      const bestPair = pickBestPairForSlot({
        slotId,
        poolA: gammaPool,
        poolB: deltaPool,
        currentResults: lunarResults,
        isSolar: false,
        cards,
        context,
        damageType,
        getBaseStatsFn,
        usedIds: usedIdsLunar,
      });

      if (bestPair) {
        lunarResults[slotId] = bestPair;
        if (bestPair.gamma) usedIdsLunar.add(bestPair.gamma.id);
        if (bestPair.delta) usedIdsLunar.add(bestPair.delta.id);
      }
    }

    const lunarDamage = evaluateTeamDamage(
      cards,
      lunarResults,
      context,
      damageType,
      getBaseStatsFn,
    );

    if (lunarDamage > bestLunarDamage) {
      bestLunarDamage = lunarDamage;
      bestLunarResult = lunarResults;
      bestDeltaAssignment = assignment;
    }
  }

  // Объединяем
  let bestResults = {
    solar1: bestSolarResult?.solar1 || null,
    solar2: bestSolarResult?.solar2 || null,
    lunar1: bestLunarResult?.lunar1 || null,
    lunar2: bestLunarResult?.lunar2 || null,
    lunar3: bestLunarResult?.lunar3 || null,
    lunar4: bestLunarResult?.lunar4 || null,
  };

  let bestDamage = evaluateTeamDamage(
    cards,
    bestResults,
    context,
    damageType,
    getBaseStatsFn,
  );

  // =========================================================
  // ФАЗА 2: LOCAL SEARCH
  // =========================================================

  // Фильтры по main stat для каждого слота
  const mainStatFilterBySlot = {
    solar1: { alpha: null, beta: bestSolarAssignment?.solar1 || null },
    solar2: { alpha: null, beta: bestSolarAssignment?.solar2 || null },
    lunar1: { gamma: null, delta: bestDeltaAssignment?.lunar1 || null },
    lunar2: { gamma: null, delta: bestDeltaAssignment?.lunar2 || null },
    lunar3: { gamma: null, delta: bestDeltaAssignment?.lunar3 || null },
    lunar4: { gamma: null, delta: bestDeltaAssignment?.lunar4 || null },
  };

  // Пулы по цвету + strict-фильтр по main stat (для replace и swap)
  const solarPoolsBySlot = {};
  for (const slotId of solarSlots) {
    const card = cards[slotId];
    if (!card) continue;

    const betaFilter = mainStatFilterBySlot[slotId]?.beta;
    solarPoolsBySlot[slotId] = {
      alpha: filterByStella(alpha, card),
      // ← CHANGED: strict-фильтр
      beta: filterByMainStatStrict(filterByStella(beta, card), betaFilter),
    };
  }

  const lunarPoolsBySlot = {};
  for (const slotId of lunarSlots) {
    const card = cards[slotId];
    if (!card) continue;

    const deltaFilter = mainStatFilterBySlot[slotId]?.delta;
    lunarPoolsBySlot[slotId] = {
      gamma: filterByStella(gamma, card),
      // ← CHANGED: strict-фильтр
      delta: filterByMainStatStrict(filterByStella(delta, card), deltaFilter),
    };
  }

  // ---------- SWAP внутри типа ----------
  const trySwapWithinType = (type) => {
    const slots = type === "alpha" || type === "beta" ? solarSlots : lunarSlots;

    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const slotA = slots[i];
        const slotB = slots[j];

        const cardA = cards[slotA];
        const cardB = cards[slotB];
        if (!cardA || !cardB) continue;

        const protoA = bestResults[slotA]?.[type];
        const protoB = bestResults[slotB]?.[type];

        if (!protoA || !protoB) continue;
        if (protoA.id === protoB.id) continue;

        // Проверка цвета
        if (cardA.stellaName && protoB.stellactrum !== cardA.stellaName)
          continue;
        if (cardB.stellaName && protoA.stellactrum !== cardB.stellaName)
          continue;

        // Проверка main stat filter
        const filterA = mainStatFilterBySlot[slotA]?.[type];
        const filterB = mainStatFilterBySlot[slotB]?.[type];

        // ← CHANGED: защита от null + strict-проверка
        if (filterA && (!protoB || !statMatches(protoB.mainStat, filterA)))
          continue;
        if (filterB && (!protoA || !statMatches(protoA.mainStat, filterB)))
          continue;

        const trial = cloneResults(bestResults);
        trial[slotA][type] = protoB;
        trial[slotB][type] = protoA;

        const trialDamage = evaluateTeamDamage(
          cards,
          trial,
          context,
          damageType,
          getBaseStatsFn,
        );

        if (trialDamage > bestDamage) {
          bestDamage = trialDamage;
          bestResults = trial;
        }
      }
    }
  };

  // ---------- REPLACE: заменить протокор на свободный ----------
  const tryReplace = (type) => {
    const isSolarType = type === "alpha" || type === "beta";
    const slots = isSolarType ? solarSlots : lunarSlots;
    const poolsBySlot = isSolarType ? solarPoolsBySlot : lunarPoolsBySlot;

    for (const slotId of slots) {
      const card = cards[slotId];
      if (!card) continue;

      const pool = poolsBySlot[slotId]?.[type] || [];
      const currentProto = bestResults[slotId]?.[type];

      // Пересчитываем usedIds перед каждым слотом
      const usedIds = collectUsedIds(bestResults);

      const freeProtos = pool.filter(
        (p) => !usedIds.has(p.id) || p.id === currentProto?.id,
      );

      for (const candidate of freeProtos) {
        if (currentProto && candidate.id === currentProto.id) continue;

        const trial = cloneResults(bestResults);
        trial[slotId][type] = candidate;

        const trialDamage = evaluateTeamDamage(
          cards,
          trial,
          context,
          damageType,
          getBaseStatsFn,
        );

        if (trialDamage > bestDamage) {
          bestDamage = trialDamage;
          bestResults = trial;
          break;
        }
      }
    }
  };

  // ---------- Итерации ----------
  let improved = true;
  let iterations = 0;
  const MAX_ITERATIONS = 20;

  while (improved && iterations < MAX_ITERATIONS) {
    improved = false;
    iterations++;

    const before = bestDamage;

    trySwapWithinType("alpha");
    trySwapWithinType("beta");
    trySwapWithinType("gamma");
    trySwapWithinType("delta");

    tryReplace("alpha");
    tryReplace("beta");
    tryReplace("gamma");
    tryReplace("delta");

    if (bestDamage > before) {
      improved = true;
    }
  }

  return { results: bestResults };
};
