import styles from "./BannersCalendar.module.css";
import CalendarHeader from "./CalendarHeader";
import MiniMonth from "./MiniMonth";

export default function YearView({
  year,
  banners,
  bannerColorMap,
  onPrevYear,
  onNextYear,
  onOpenMonth,
  showSpecialDays,
  showPredicts,
  onTogglePredicts,
}) {
  return (
    <div className={styles.calendar}>
      <CalendarHeader
        title={year}
        onPrev={onPrevYear}
        onNext={onNextYear}
        showPredicts={showPredicts}
        onTogglePredicts={onTogglePredicts}
      />

      <div className={styles.yearGrid}>
        {Array.from({ length: 12 }).map((_, idx) => (
          <MiniMonth
            key={idx}
            year={year}
            month={idx}
            banners={banners}
            onClick={() => onOpenMonth(idx)}
            showSpecialDays={showSpecialDays}
            bannerColorMap={bannerColorMap}
          />
        ))}
      </div>
    </div>
  );
}
