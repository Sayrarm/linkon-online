import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {useTimezone} from "@components";
import { useScreenshot, getBannerColorMap } from "@hooks";
import { ModalWindow, BannerList, BannerDetails } from "@components";
import { saveShowPredicts } from "@localstorage";
import { useCalendarNavigation, usePredictEditing } from "@hooks";
import { buildBannerSegments, getMonthDays, applyTimezone } from "@data";
import YearView from "./YearView";
import MonthView from "./MonthView";
import CustomBannerModal from "./CustomBannerModal.jsx";

function BannersCalendar({
  banners,
  initialDate = new Date(),
  editMode,
  setEditMode,
  showSpecialDays = true,
  bannersForPredict,
  predicts,
  showPredicts,
  setShowPredicts,
  onAddPredict,
  onRemovePredict,
  onClearPredicts,
}) {
  const { timezone } = useTimezone();
  const { t } = useTranslation();
  const { isCapturing, captureScreenshot } = useScreenshot();

  const {
    selectedYear,
    selectedMonth,
    viewMode,
    goPrevMonth,
    goNextMonth,
    goPrevYear,
    goNextYear,
    openMonth,
    backToYear,
  } = useCalendarNavigation(initialDate);

  const { selectedDays, monthGridRef, clearSelection, handlers } =
    usePredictEditing(editMode);

  const [selectedPredictId, setSelectedPredictId] = useState(null);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const calendarContentRef = useRef();
  const memoriesModalRef = useRef();
  const predictModalRef = useRef();

  useEffect(() => {
    saveShowPredicts(showPredicts);
  }, [showPredicts]);

  const calendarBanners = useMemo(
    () => banners.filter((b) => b.endDate !== "permanently"),
    [banners],
  );

  const bannerColorMap = useMemo(
    () => getBannerColorMap(calendarBanners),
    [calendarBanners],
  );

  // Сегодняшняя дата с поправкой на часовой пояс сервера (считаем один раз)
  const todayTime = useMemo(
    () => applyTimezone(new Date(), timezone)?.getTime() ?? Date.now(),
    [timezone],
  );

  // Баннеры для режима "месяц"
  const monthDays = useMemo(
    () => getMonthDays(selectedYear, selectedMonth),
    [selectedYear, selectedMonth],
  );
  const firstDayOfWeek = (monthDays[0].getDay() + 6) % 7;
  const bannerRows = useMemo(
    () =>
      buildBannerSegments(calendarBanners, monthDays, firstDayOfWeek, timezone),
    [calendarBanners, monthDays, firstDayOfWeek, timezone],
  );

  const handleToggleEditMode = () => {
    const next = !editMode;
    setEditMode(next);
    if (!next) {
      clearSelection();
      setSelectedPredictId(null);
    }
  };

  const showMemoriesModal = (banner) => {
    setSelectedBanner(banner);
    memoriesModalRef.current.showModal();
  };

  const handleBannerClick = (
    banner,
    isPredictBanner,
    e,
    isKeyboard = false,
  ) => {
    if (!editMode) {
      showMemoriesModal(banner);
      return;
    }
    if (isKeyboard) return;
    e.stopPropagation();
    if (isPredictBanner) {
      setSelectedPredictId((prev) => (prev === banner.id ? null : banner.id));
    }
  };

  const buildPredictDates = () => {
    const sorted = [...selectedDays].sort((a, b) => a - b);
    const startDate = new Date(sorted[0]);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(sorted[sorted.length - 1]);
    endDate.setHours(23, 59, 59, 999);
    return {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };
  };

  const handleAddPredict = (banner) => {
    if (selectedDays.length === 0) return;
    const dates = buildPredictDates();
    onAddPredict({
      ...banner,
      id: `predict-${Date.now()}`,
      ...dates,
      isPredict: true,
    });
    clearSelection();
    predictModalRef.current?.closeModal();
  };

  const handleSaveCustomBanner = (customBanner) => {
    if (selectedDays.length === 0) return;
    const dates = buildPredictDates();
    onAddPredict({
      ...customBanner,
      ...dates,
      isPredict: true,
      isCustom: true,
    });
    clearSelection();
    setIsCustomModalOpen(false);
  };

  const handleClearAllPredicts = () => {
    if (window.confirm("Вы уверены, что хотите удалить все предикты?")) {
      onClearPredicts();
      setSelectedPredictId(null);
    }
  };

  const handleRemoveSelectedPredict = () => {
    if (!selectedPredictId) return;
    onRemovePredict(selectedPredictId);
    setSelectedPredictId(null);
  };

  const handleSaveScreenshot = () => {
    if (calendarContentRef.current) {
      captureScreenshot(
        calendarContentRef.current,
        `calendar_${selectedYear}_${selectedMonth + 1}`,
      );
    }
  };

  return (
    <>
      {viewMode === "year" ? (
        <YearView
          year={selectedYear}
          banners={calendarBanners}
          bannerColorMap={bannerColorMap}
          onPrevYear={goPrevYear}
          onNextYear={goNextYear}
          onOpenMonth={openMonth}
          showSpecialDays={showSpecialDays}
          showPredicts={showPredicts}
          onTogglePredicts={() => setShowPredicts((p) => !p)}
        />
      ) : (
        <MonthView
          year={selectedYear}
          month={selectedMonth}
          banners={calendarBanners}
          bannerColorMap={bannerColorMap}
          bannerRows={bannerRows}
          todayTime={todayTime}
          showSpecialDays={showSpecialDays}
          showPredicts={showPredicts}
          onTogglePredicts={() => setShowPredicts((p) => !p)}
          onPrevMonth={goPrevMonth}
          onNextMonth={goNextMonth}
          onBackToYear={backToYear}
          editMode={editMode}
          selectedDays={selectedDays}
          monthGridRef={monthGridRef}
          handlers={handlers}
          selectedPredictId={selectedPredictId}
          onBannerClick={handleBannerClick}
          predictsCount={predicts.length}
          onToggleEditMode={handleToggleEditMode}
          onAddBanner={() => predictModalRef.current?.showModal()}
          onCreateCustomBanner={() => setIsCustomModalOpen(true)}
          onRemoveSelectedPredict={handleRemoveSelectedPredict}
          onClearAllPredicts={handleClearAllPredicts}
          isCapturing={isCapturing}
          onSaveScreenshot={handleSaveScreenshot}
          calendarContentRef={calendarContentRef}
        />
      )}

      <ModalWindow
        ref={predictModalRef}
        title={t("BannersCalendar.titleModalBanner")}
        onClose={() => {}}
        tag={
          <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
            <BannerList
              banners={bannersForPredict}
              showFilters={true}
              onSelect={handleAddPredict}
            />
          </div>
        }
      />

      {/* Существующая модалка для просмотра карточек */}
      <ModalWindow
        ref={memoriesModalRef}
        title={selectedBanner?.name}
        tag={<BannerDetails banner={selectedBanner} />}
      />

      {/* МОДАЛКА ДЛЯ СОЗДАНИЯ СВОЕГО БАННЕРА */}
      <CustomBannerModal
        open={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSave={handleSaveCustomBanner}
      />
    </>
  );
}

export default BannersCalendar;
