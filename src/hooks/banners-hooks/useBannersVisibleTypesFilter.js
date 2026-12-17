import { useMemo } from "react";
import { BANNER_TYPE_GROUPS, SPECIAL_GROUPS } from "@data";

export function useBannersVisibleTypesFilter(banners, visibleTypes) {
  return useMemo(() => {
    if (!banners || banners.length === 0) return [];

    if (!visibleTypes || visibleTypes.length === 0) return banners;

    const allowedTypes = new Set(
      visibleTypes
        .filter((g) => BANNER_TYPE_GROUPS[g])
        .flatMap((g) => BANNER_TYPE_GROUPS[g]),
    );

    const specialPredicates = visibleTypes
      .filter((g) => SPECIAL_GROUPS[g])
      .map((g) => SPECIAL_GROUPS[g]);

    return banners.filter((banner) => {
      const byType = allowedTypes.has(banner.type);
      const bySpecial = specialPredicates.some((fn) => fn(banner));
      return byType || bySpecial;
    });
  }, [banners, visibleTypes]);
}
