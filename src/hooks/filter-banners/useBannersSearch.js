import { useState, useCallback } from "react";
import { getBannerSearchQuery, saveBannerSearchQuery } from "@localstorage";

export const useBannersSearch = (prefix = "") => {
  const [searchQuery, setSearchQuery] = useState(() =>
    getBannerSearchQuery(prefix),
  );

  const onSearch = useCallback(
    (value) => {
      const next = value.toLowerCase();
      setSearchQuery(next);
      saveBannerSearchQuery(prefix, next);
    },
    [prefix],
  );

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    saveBannerSearchQuery(prefix, "");
  }, [prefix]);

  return { searchQuery, onSearch, clearSearch };
};
