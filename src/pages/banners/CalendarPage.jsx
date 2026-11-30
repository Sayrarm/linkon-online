import {useEffect, useMemo, useRef, useState} from "react";
import styles from "./Banners.module.css";
import {
    BANNER_TYPE_GROUPS,
    SPECIAL_GROUPS,
    bannersDataFull,
    battlePassData,
    eventsData
} from "@data";
import {
    AsideList,
    BannersCalendar,
    FilterSortBarBanners,
} from "@components";
import { useBannersFilter, useBannersSearch } from "@hooks";
import { useTranslation } from "react-i18next";
import {
  addPredict,
  clearPredicts,
  getBannerVisibleTypes,
  getPredicts,
  getShowPredicts,
  getShowSpecialDays,
  removePredict,
  saveBannerVisibleTypes,
  saveShowSpecialDays,
} from "@localstorage";

function CalendarPage() {
  const filterModalRef = useRef();
  const [editMode, setEditMode] = useState(false); // Режим редактирования
  const DEFAULT_VISIBLE_TYPES = ["banner"];
  const [predicts, setPredicts] = useState(() => getPredicts());
  const [showPredicts, setShowPredicts] = useState(getShowPredicts);
  const [visibleTypes, setVisibleTypes] = useState(
    () => getBannerVisibleTypes("banners"), // initial — из storage
  );
  const [showSpecialDays, setShowSpecialDays] = useState(() =>
    getShowSpecialDays("banners"),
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
  } = useBannersFilter("banners");

  const { searchQuery, onSearch, clearSearch } = useBannersSearch("banners");

  // Перечитываем предикты при монтировании/возврате на страницу,
  // если их меняют где-то ещё (не обязательно, если только здесь)
  useEffect(() => {
    setPredicts(getPredicts());
  }, []);

  // сохраняем при каждом изменении
  useEffect(() => {
    console.log("visibleTypes changed:", visibleTypes);
    saveBannerVisibleTypes("banners", visibleTypes);
  }, [visibleTypes]);

  useEffect(() => {
    saveShowSpecialDays("banners", showSpecialDays);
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

  // 3. Применяем только фильтры и поиск
  const processedBanners = useMemo(() => {
    let result = allBanners;

    if (visibleTypes.length > 0) {
      // 1. Обычные группы — по type
      const allowedTypes = new Set(
        visibleTypes
          .filter((g) => BANNER_TYPE_GROUPS[g])
          .flatMap((g) => BANNER_TYPE_GROUPS[g]),
      );

      // 2. Спец-группы — по предикату
      const specialPredicates = visibleTypes
        .filter((g) => SPECIAL_GROUPS[g])
        .map((g) => SPECIAL_GROUPS[g]);

      result = result.filter((banner) => {
        const byType = allowedTypes.has(banner.type);
        const bySpecial = specialPredicates.some((fn) => fn(banner));
        return byType || bySpecial;
      });
    } else {
      return [];
    }

    // фильтрация (useBannersFilter)
    result = filterBanners(result);

    // поиск
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((banner) => {
        const nameMatch = banner.name.toLowerCase().includes(query);
        const rerunMatch = query === "rerun" && banner.rerun === true;
        return nameMatch || rerunMatch;
      });
    }

    return result;
  }, [allBanners, visibleTypes, filterBanners, searchQuery]);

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
          storagePrefix="banners"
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