import { useRef, useState, useMemo } from "react";
import styles from "./BannerList.module.css";
import {
  FlexibleTimer,
  ModalWindow,
  FilterSortBarBanners,
  BannerDetails,
} from "@components";
import {
  getImageUrl,
  useBannersFilter,
  useBannersSearch,
  useBannersSort,
  useBannersVisibleTypes,
  useBannersPipeline,
} from "@hooks";
import { useTranslation } from "react-i18next";

const DEFAULT_STORAGE_PREFIX = "banners-list";

// Внешний компонент — задаёт key, чтобы при смене префикса всё перемонтировалось
function BannerList(props) {
  const { storagePrefix = DEFAULT_STORAGE_PREFIX } = props;
  return <BannerListInner {...props} key={storagePrefix} />;
}

function BannerListInner({
  banners,
  showFilters = false,
  onSelect = null,
  source = null,
  hideTypeSelect = true,
  hiddenTypeOptions = [],
  storagePrefix = DEFAULT_STORAGE_PREFIX, //позволяет разделять localstorage для фильтра-сортировки разных BannerList
}) {
  const [selectedBanner, setSelectedBanner] = useState(null);
  const memoriesModalRef = useRef();
  const filterModalRef = useRef();
  const { t } = useTranslation();

  const STORAGE_PREFIX = storagePrefix;

  const {
    selectedChar,
    setSelectedChar,
    isModalOpen,
    setIsModalOpen,
    applyFilters,
    clearFilters,
    clearAll,
    filterBanners,
  } = useBannersFilter(STORAGE_PREFIX);

  const { searchQuery, onSearch, clearSearch } =
    useBannersSearch(STORAGE_PREFIX);

  const { sortCriteria, handleSortChange, clearSorting, sortBanners } =
    useBannersSort(STORAGE_PREFIX);

  const [visibleTypes, setVisibleTypes] = useBannersVisibleTypes(
    STORAGE_PREFIX,
    [],
  );

  const effectiveVisibleTypes =
    showFilters && !hideTypeSelect ? visibleTypes : [];
  const effectiveFilterBanners = showFilters ? filterBanners : (list) => list;
  const effectiveSearchQuery = showFilters ? searchQuery : "";
  const effectiveSortBanners = showFilters ? sortBanners : null;

  const normalizedBanners = useMemo(() => {
    if (!source) return banners;
    if (!banners) return banners;
    return banners.map((b) => ({ ...b, source }));
  }, [banners, source]);

  const processedBanners = useBannersPipeline({
    banners: normalizedBanners,
    visibleTypes: effectiveVisibleTypes,
    filterBanners: effectiveFilterBanners,
    searchQuery: effectiveSearchQuery,
    sortBanners: effectiveSortBanners,
    emptyWhenNoTypes: false,
  });

  const resetAllSettings = () => {
    clearAll();
    clearSearch();
    clearSorting();
    setVisibleTypes([]);
    if (filterModalRef.current) {
      filterModalRef.current.clearAll();
    }
  };

  const showMemoriesModal = (banner) => {
    if (onSelect) {
      onSelect(banner);
      return;
    }
    setSelectedBanner(banner);
    memoriesModalRef.current.showModal();
  };

  return (
    <>
      {showFilters && (
        <FilterSortBarBanners
          onSearch={onSearch}
          sortCriteria={sortCriteria}
          handleSortChange={handleSortChange}
          clearSorting={clearSorting}
          selectedChar={selectedChar}
          setSelectedChar={setSelectedChar}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          applyFilters={applyFilters}
          clearFilters={clearFilters}
          filterModalRef={filterModalRef}
          resetAllSettings={resetAllSettings}
          storagePrefix={STORAGE_PREFIX}
          hideTypeSelect={hideTypeSelect}
          visibleTypes={effectiveVisibleTypes}
          setVisibleTypes={setVisibleTypes}
          hiddenTypeOptions={hiddenTypeOptions}
        />
      )}

      {(!normalizedBanners || normalizedBanners.length === 0) && (
        <div className={styles.noBanners}> {t("BannerList.noBanners")}</div>
      )}

      {normalizedBanners &&
        normalizedBanners.length > 0 &&
        processedBanners.length === 0 && (
          <div className={styles.noBanners}>{t("BannerList.noMatch")}</div>
        )}

      <div className={styles.bannersGrid}>
        {processedBanners.map((banner) => (
          <button
            key={banner.id}
            onClick={() => showMemoriesModal(banner)}
            className={styles.bannerCard}
          >
            <img
              className={styles.bannerImage}
              src={getImageUrl(banner.image)}
              alt={banner.name}
              loading="lazy"
              width={275}
              height={93}
              decoding="async"
            />
            <div className={styles.bannerTitle}>
              {banner.name} {banner.rerun === true && " (Rerun)"}
            </div>
            <FlexibleTimer
              startDateTime={banner.startDate}
              endDateTime={banner.endDate}
            />
          </button>
        ))}
      </div>

      <ModalWindow
        ref={memoriesModalRef}
        title={selectedBanner?.name}
        tag={<BannerDetails banner={selectedBanner} source={source} />}
      />
    </>
  );
}

export default BannerList;
