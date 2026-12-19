import { useState, useCallback } from "react";
import { getBannerSortCriteria, saveBannerSortCriteria } from "@localstorage";

const compareFunctions = {
  new: (a, b) => (a.rerun === b.rerun ? 0 : a.rerun ? 1 : -1),
  rerun: (a, b) => (a.rerun === b.rerun ? 0 : a.rerun ? -1 : 1),
  active: (a, b) => (a.active === b.active ? 0 : a.active ? -1 : 1),
  inactive: (a, b) => (a.active === b.active ? 0 : a.active ? 1 : -1),
  name: (a, b) => a.name.localeCompare(b.name),
  startDate: (a, b) => new Date(a.startDate) - new Date(b.startDate),
};

const multiSort = (banners, criteria) => {
  if (criteria.length === 0) return banners;
  const sorted = [...banners];
  return sorted.sort((a, b) => {
    for (const criterion of criteria) {
      const compare = compareFunctions[criterion];
      if (!compare) continue;
      const result = compare(a, b);
      if (result !== 0) return result;
    }
    return 0;
  });
};

export const useBannersSort = (prefix = "") => {
  const [sortCriteria, setSortCriteria] = useState(() =>
    getBannerSortCriteria(prefix),
  );

  const handleSortChange = useCallback(
    (values) => {
      setSortCriteria(values);
      saveBannerSortCriteria(prefix, values);
    },
    [prefix],
  );

  const clearSorting = useCallback(() => {
    setSortCriteria([]);
    saveBannerSortCriteria(prefix, []);
  }, [prefix]);

  const sortBanners = useCallback(
    (banners) => multiSort(banners, sortCriteria),
    [sortCriteria],
  );

  return { sortCriteria, handleSortChange, clearSorting, sortBanners };
};
