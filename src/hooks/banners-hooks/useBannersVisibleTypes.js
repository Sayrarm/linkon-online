import { useState, useCallback } from "react";
import { getBannerVisibleTypes, saveBannerVisibleTypes } from "@localstorage";

export function useBannersVisibleTypes(
  storagePrefix = "banners",
  defaultTypes = [],
) {
  const [visibleTypes, setVisibleTypesState] = useState(() => {
    const stored = getBannerVisibleTypes(storagePrefix, defaultTypes);
    return stored ?? defaultTypes;
  });

  const setVisibleTypes = useCallback(
    (value) => {
      setVisibleTypesState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        saveBannerVisibleTypes(storagePrefix, next);
        return next;
      });
    },
    [storagePrefix],
  );

  return [visibleTypes, setVisibleTypes];
}
