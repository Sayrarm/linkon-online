import { useState, useCallback } from "react";
import {
  getBannerSelectedChar,
  saveBannerSelectedChar,
  getBannerFilters,
  saveBannerFilters,
  getDefaultBannerFilters,
  clearAllBannerFilters,
} from "@localstorage";
import { memoriesData } from "@data";

// Вспомогательная функция: получить уникальных персонажей баннера
const getBannerCharacters = (banner) => {
  const chars = new Set();

  // 1. Персонаж из cardIds (как было)
  banner.cardIds?.forEach((cardId) => {
    const memory = memoriesData.find((m) => m.id === cardId);
    if (memory) chars.add(memory.char);
  });
  if (banner.customChar) chars.add(banner.customChar);
  if (banner.char) chars.add(banner.char);
  if (Array.isArray(banner.characters)) {
    banner.characters.forEach((c) => c && chars.add(c));
  }
  return Array.from(chars);
};

export const useBannersFilter = (prefix = "") => {
  const [selectedChar, setSelectedCharState] = useState(() =>
    getBannerSelectedChar(prefix),
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFiltersState] = useState(() => getBannerFilters(prefix));

  const setSelectedChar = useCallback(
    (value) => {
      setSelectedCharState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        saveBannerSelectedChar(prefix, next);
        return next;
      });
    },
    [prefix],
  );

  const applyFilters = useCallback(
    (newFilters) => {
      setFiltersState(newFilters);
      saveBannerFilters(prefix, newFilters);
    },
    [prefix],
  );

  const clearFilters = useCallback(() => {
    const defaultFilters = getDefaultBannerFilters();
    setFiltersState(defaultFilters);
    saveBannerFilters(prefix, defaultFilters);
  }, [prefix]);

  const clearAll = useCallback(() => {
    clearAllBannerFilters(prefix);
    setSelectedCharState("ALL");
    setFiltersState(getDefaultBannerFilters());
  }, [prefix]);

  const filterBanners = useCallback(
    (banners) => {
      return banners.filter((banner) => {
        const bannerChars = getBannerCharacters(banner);
        const matchesChar =
          selectedChar === "ALL" ||
          bannerChars.some(
            (c) => c.toLowerCase() === selectedChar.toLowerCase(),
          );

        const typeFilter = filters.type || [];
        const matchesType =
          typeFilter.length === 0 ||
          (banner.type != null && typeFilter.includes(banner.type));

        const newRerunFilter = filters.newRerun || [];
        const matchesNewRerun =
          newRerunFilter.length === 0 ||
          (newRerunFilter.includes("new") && banner.rerun === false) ||
          (newRerunFilter.includes("rerun") && banner.rerun === true);

        const availabilityFilter = filters.availability || [];
        const matchesAvailability =
          availabilityFilter.length === 0 ||
          (availabilityFilter.includes("active") && banner.active === true) ||
          (availabilityFilter.includes("inactive") && banner.active === false);

        return (
          matchesChar && matchesType && matchesNewRerun && matchesAvailability
        );
      });
    },
    [selectedChar, filters],
  );

  return {
    selectedChar,
    setSelectedChar,
    isModalOpen,
    setIsModalOpen,
    filters,
    applyFilters,
    clearFilters,
    clearAll,
    filterBanners,
  };
};
