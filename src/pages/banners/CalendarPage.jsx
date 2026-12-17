import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./Banners.module.css";
import { bannersDataFull, battlePassData, eventsData } from "@data";
import { AsideList, BannersCalendar, FilterSortBarBanners } from "@components";
import {
  useBannersFilter,
  useBannersSearch,
  useBannersVisibleTypes,
  useBannersPipeline,
} from "@hooks";
import { useTranslation } from "react-i18next";
import {
  addPredict,
  clearPredicts,
  getPredicts,
  getShowPredicts,
  getShowSpecialDays,
  removePredict,
  saveShowSpecialDays,
} from "@localstorage";

const STORAGE_PREFIX = "banners";

function CalendarPage() {
  const filterModalRef = useRef();
  const [editMode, setEditMode] = useState(false);
  const DEFAULT_VISIBLE_TYPES = ["banner"];
  const [predicts, setPredicts] = useState(() => getPredicts());
  const [showPredicts, setShowPredicts] = useState(getShowPredicts);
  const [visibleTypes, setVisibleTypes] = useBannersVisibleTypes(
    STORAGE_PREFIX,
    DEFAULT_VISIBLE_TYPES,
  );
  const [showSpecialDays, setShowSpecialDays] = useState(() =>
    getShowSpecialDays(STORAGE_PREFIX),
  );
  const { t } = useTranslation();

  // Подключаем фильтрацию и поиск (без сортировки)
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

  // Перечитываем предикты при монтировании/возврате на страницу,
  // если их меняют где-то ещё (не обязательно, если только здесь)
  useEffect(() => {
    setPredicts(getPredicts());
  }, []);

  useEffect(() => {
    saveShowSpecialDays(STORAGE_PREFIX, showSpecialDays);
  }, [showSpecialDays]);

  // 2. Функция полного сброса (без clearSorting)
  const resetAllSettings = () => {
    clearAll();
    clearSearch();
    setVisibleTypes(DEFAULT_VISIBLE_TYPES);
    setShowSpecialDays(true);
    if (filterModalRef.current) {
      filterModalRef.current.clearAll();
    }
  };

  // Нормализуем Promise-баннеры: уникальный id (на случай коллизий)
  const battlePassAsBanners = useMemo(
    () =>
      battlePassData.map((bp) => ({
        ...bp,
        id: `bp-${bp.id}`,
        source: "promise",
      })),
    [],
  );

  // Нормализуем Event-баннеры: уникальный id (на случай коллизий)
  const eventsAsBanners = useMemo(
    () =>
      eventsData.map((bp) => ({
        ...bp,
        id: `ev-${bp.id}`,
        source: "events",
      })),
    [],
  );

  const allBanners = useMemo(() => {
    const base = [
      ...bannersDataFull.map((b) => ({ ...b, source: "banners" })),
      ...battlePassAsBanners,
      ...eventsAsBanners,
    ];
    if (showPredicts) {
      return [...base, ...predicts];
    }
    return base;
  }, [battlePassAsBanners, eventsAsBanners, predicts, showPredicts]);

  const processedBanners = useBannersPipeline({
    banners: allBanners,
    visibleTypes,
    filterBanners,
    searchQuery,
    sortBanners: null,
    emptyWhenNoTypes: true,
  });

  const items = [
    {
      key: "1",
      label: t("CalendarPage.hintsLabel"),
      children: (
        <div className={styles.disclaimerContent}>
          <strong className={styles.titleMain}>
            {t("CalendarPage.hintsTitle")}
          </strong>
          <p>{t("CalendarPage.hintPink")}</p>
          <p>{t("CalendarPage.hintPurple")}</p>
          <p>{t("CalendarPage.hintBlue")}</p>
          <p>{t("CalendarPage.hintRed")}</p>
          <p>{t("CalendarPage.hintOrange")}</p>
          <p>{t("CalendarPage.hintGreen")}</p>
          <p>{t("CalendarPage.hintDarkBlue")}</p>
          <br />
          <p>{t("CalendarPage.hintRafaelBirthday")}</p>
          <p>{t("CalendarPage.hintSilusBirthday")}</p>
          <p>{t("CalendarPage.hintCalebBirthday")}</p>
          <p>{t("CalendarPage.hintZaneBirthday")}</p>
          <p>{t("CalendarPage.hintXavierBirthday")}</p>
        </div>
      ),
    },
  ];

  const handleAddPredict = (predict) => {
    const updated = addPredict(predict);
    setPredicts(updated);
  };
  const handleRemovePredict = (id) => {
    const updated = removePredict(id);
    setPredicts(updated);
  };
  const handleClearPredicts = () => {
    clearPredicts();
    setPredicts([]);
  };

  return (
    <section className={styles.calendarContainer}>
      <nav className={styles.navigationContainer}>
        <FilterSortBarBanners
          onSearch={onSearch}
          // Для скрытой сортировки передаем заглушки, чтобы не ломать пропсы компонента
          sortCriteria={[]}
          handleSortChange={() => {}}
          clearSorting={() => {}}
          selectedChar={selectedChar}
          setSelectedChar={setSelectedChar}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          applyFilters={applyFilters}
          clearFilters={clearFilters}
          filterModalRef={filterModalRef}
          resetAllSettings={resetAllSettings}
          hideSort={true}
          storagePrefix={STORAGE_PREFIX}
          hideTypeSelect={false}
          visibleTypes={visibleTypes}
          setVisibleTypes={setVisibleTypes}
          showSpecialDays={showSpecialDays}
          onToggleSpecialDays={() => setShowSpecialDays((v) => !v)}
        />

        <div className={styles.AsideListContainer}>
          <AsideList items={items} />
        </div>
      </nav>

      <BannersCalendar
        banners={processedBanners}
        editMode={editMode}
        setEditMode={setEditMode}
        showSpecialDays={showSpecialDays}
        bannersForPredict={bannersDataFull}
        predicts={predicts}
        showPredicts={showPredicts}
        setShowPredicts={setShowPredicts}
        onAddPredict={handleAddPredict}
        onRemovePredict={handleRemovePredict}
        onClearPredicts={handleClearPredicts}
      />
    </section>
  );
}

export default CalendarPage;
