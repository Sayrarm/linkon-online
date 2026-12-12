import { useMemo } from "react";
import styles from "./BannersCalendar.module.css";
import { useTranslation } from "react-i18next";
import CalendarHeader from "./CalendarHeader";
import MonthGrid from "./MonthGrid";
import BannersLayer from "./BannersLayer";
import PredictActions from "./PredictActions";
import {
  getMonthDays,
  WEEK_DAY_KEYS,
  BAR_BASE_TOP,
  LANE_STEP,
  BAR_HEIGHT,
  MIN_ROW_HEIGHT,
} from "@data";


export default function MonthView({
  year,
  month,
  bannerColorMap,
  bannerRows,
  todayTime,
  showSpecialDays,
  showPredicts,
  onTogglePredicts,
  onPrevMonth,
  onNextMonth,
  onBackToYear,
  editMode,
  selectedDays,
  monthGridRef,
  handlers,
  selectedPredictId,
  onBannerClick,
  predictsCount,
  onToggleEditMode,
  onAddBanner,
  onCreateCustomBanner,
  onRemoveSelectedPredict,
  onClearAllPredicts,
  isCapturing,
  onSaveScreenshot,
  calendarContentRef,
}) {
  const { t, i18n } = useTranslation();

  const monthDays = useMemo(() => getMonthDays(year, month), [year, month]);
  const firstDayOfWeek = (monthDays[0].getDay() + 6) % 7;
  const totalCells = Math.ceil((firstDayOfWeek + monthDays.length) / 7) * 7;
  const totalWeeks = totalCells / 7;

  const weekMaxLanes = Array(totalWeeks).fill(0);
  bannerRows.forEach((seg) => {
    if (seg.lane !== undefined) {
      weekMaxLanes[seg.row] = Math.max(weekMaxLanes[seg.row], seg.lane);
    }
  });

  const gridTemplateRows = weekMaxLanes
    .map(
      (maxLane) =>
        `minmax(${Math.max(
          MIN_ROW_HEIGHT,
          BAR_BASE_TOP + (maxLane + 1) * LANE_STEP + BAR_HEIGHT,
        )}px, auto)`,
    )
    .join(" ");

  const monthName = useMemo(() => {
    const date = new Date(year, month, 1);
    const monthStr = date.toLocaleString(i18n.language, { month: "long" });
    const capitalized = monthStr.replace(/^./, (c) =>
      c.toLocaleUpperCase(i18n.language),
    );
    return `${capitalized} ${date.getFullYear()}`;
  }, [year, month, i18n.language]);

  return (
    <div className={styles.calendar}>
      <div ref={calendarContentRef}>
        <CalendarHeader
          title={monthName}
          onPrev={onPrevMonth}
          onNext={onNextMonth}
          onTitleClick={onBackToYear}
          titleTooltip={t("BannersCalendar.backToYearTitle")}
          showPredicts={showPredicts}
          onTogglePredicts={onTogglePredicts}
        />

        <div className={styles.weekHeader}>
          {WEEK_DAY_KEYS.map((key) => (
            <div key={key} className={styles.weekDayName}>
              {t(`BannersCalendar.weekDays.${key}`)}
            </div>
          ))}
        </div>

        <div className={styles.monthGridWrapper}>
          <MonthGrid
            monthDays={monthDays}
            firstDayOfWeek={firstDayOfWeek}
            totalCells={totalCells}
            todayTime={todayTime}
            editMode={editMode}
            showSpecialDays={showSpecialDays}
            selectedDays={selectedDays}
            monthGridRef={monthGridRef}
            handlers={handlers}
            gridTemplateRows={gridTemplateRows}
          />

          <BannersLayer
            bannerRows={bannerRows}
            bannerColorMap={bannerColorMap}
            editMode={editMode}
            selectedPredictId={selectedPredictId}
            onBannerClick={onBannerClick}
            gridTemplateRows={gridTemplateRows}
          />
        </div>
      </div>

      <PredictActions
        editMode={editMode}
        onToggleEditMode={onToggleEditMode}
        selectedDaysCount={selectedDays.length}
        onAddBanner={onAddBanner}
        onCreateCustomBanner={onCreateCustomBanner}
        selectedPredictId={selectedPredictId}
        onRemoveSelectedPredict={onRemoveSelectedPredict}
        predictsCount={predictsCount}
        onClearAllPredicts={onClearAllPredicts}
        isCapturing={isCapturing}
        onSaveScreenshot={onSaveScreenshot}
      />
    </div>
  );
}
