import { useMemo } from "react";
import { useBannersVisibleTypesFilter } from "@hooks";

export function useBannersPipeline({
  banners,
  visibleTypes,
  filterBanners,
  searchQuery,
  sortBanners = null,
  emptyWhenNoTypes = false,
}) {
  const bannersByTypes = useBannersVisibleTypesFilter(banners, visibleTypes);

  return useMemo(() => {
    if (emptyWhenNoTypes && (!visibleTypes || visibleTypes.length === 0)) {
      return [];
    }

    if (!bannersByTypes || bannersByTypes.length === 0) return [];

    let result = bannersByTypes;

    result = filterBanners(result);

    if (searchQuery?.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((banner) => {
        const nameMatch = banner.name.toLowerCase().includes(query);
        const rerunMatch = query === "rerun" && banner.rerun === true;
        return nameMatch || rerunMatch;
      });
    }

    if (sortBanners) {
      result = sortBanners(result);
    }

    return result;
  }, [
    bannersByTypes,
    visibleTypes,
    filterBanners,
    searchQuery,
    sortBanners,
    emptyWhenNoTypes,
  ]);
}
