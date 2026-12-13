import { useMemo } from "react";
import { solar4Stars } from "@data";
import { getCardRank } from "@localstorage";
import { useCompanionData } from "@hooks";

export const useSolarPair = (solarCards) => {
  const { showcaseSpecific, showcaseDefault5star, showcaseDefault4star } =
    useCompanionData();

  // ID solar-карточек (отсортированные)
  const solarCardIds = useMemo(() => {
    return solarCards
      .filter((card) => card !== null)
      .map((card) => card.id)
      .sort((a, b) => a - b);
  }, [solarCards]);

  // Минимальный ранг среди solar-карточек
  const solarRank = useMemo(() => {
    const nonNullCards = solarCards.filter((card) => card !== null);
    if (nonNullCards.length < 2) return 0;
    const ranks = nonNullCards.map((card) => getCardRank(card.id) || 0);
    return Math.min(...ranks);
  }, [solarCards]);

  // Компаньон с совпадающими cardIds — из локализованного showcase
  const matchingCompanion = useMemo(() => {
    if (solarCardIds.length < 2) return null;

    return (
      showcaseSpecific.find((item) => {
        if (!item.cardIds || item.cardIds.length === 0) return false;
        const sortedItemIds = [...item.cardIds].sort((a, b) => a - b);
        return (
          sortedItemIds.length === solarCardIds.length &&
          sortedItemIds.every((id, index) => id === solarCardIds[index])
        );
      }) || null
    );
  }, [solarCardIds, showcaseSpecific]);

  const hasSolarPair5Star = useMemo(
    () => matchingCompanion !== null,
    [matchingCompanion],
  );

  const hasSolarPair4Star = useMemo(() => {
    if (solarCardIds.length < 2) return false;

    return solar4Stars.some((pair) => {
      const sortedPairIds = [...pair.cardIds].sort((a, b) => a - b);
      return (
        sortedPairIds.length === solarCardIds.length &&
        sortedPairIds.every((id, index) => id === solarCardIds[index])
      );
    });
  }, [solarCardIds]);

  const hasAnySolarPair = hasSolarPair5Star || hasSolarPair4Star;

  // Default Buffs — тоже локализованные
  const defaultBuffs = hasSolarPair5Star
    ? showcaseDefault5star
    : hasSolarPair4Star
      ? showcaseDefault4star
      : null;

  const teamDmgBonus = useMemo(() => {
    if (!hasAnySolarPair || !defaultBuffs) return 0;

    let bonus = 0;
    bonus += defaultBuffs.buffEidolon0Stats?.teamDMG || 0;
    if (solarRank >= 3) {
      bonus += defaultBuffs.buffEidolon3Stats?.teamDMG || 0;
    }
    return bonus;
  }, [hasAnySolarPair, defaultBuffs, solarRank]);

  return {
    solarCardIds,
    solarRank,
    matchingCompanion,
    hasSolarPair5Star,
    hasSolarPair4Star,
    hasAnySolarPair,
    defaultBuffs,
    teamDmgBonus,
  };
};
