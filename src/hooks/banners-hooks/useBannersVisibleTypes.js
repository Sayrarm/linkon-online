import { useEffect, useState } from "react";
import { getBannerVisibleTypes, saveBannerVisibleTypes } from "@localstorage";

export function useBannersVisibleTypes(
  storagePrefix = "banners",
  defaultTypes = [],
) {
  const [visibleTypes, setVisibleTypes] = useState(() => {
    const stored = getBannerVisibleTypes(storagePrefix, defaultTypes);
    return stored ?? defaultTypes;
  });

  useEffect(() => {
    saveBannerVisibleTypes(storagePrefix, visibleTypes);
  }, [storagePrefix, visibleTypes]);

  return [visibleTypes, setVisibleTypes];
}
