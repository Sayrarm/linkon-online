import styles from "./BannersCalendar.module.css";
import { useTranslation } from "react-i18next";

export default function CalendarHeader({
  title,
  onPrev,
  onNext,
  onTitleClick,
  titleTooltip,
  showPredicts,
  onTogglePredicts,
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.header}>
      <button onClick={onPrev} className={styles.navBtn}>
        ←
      </button>
      <h2
        className={`${styles.title} ${onTitleClick ? styles.titleClickable : ""}`}
        onClick={onTitleClick}
        title={titleTooltip}
      >
        {title}
      </h2>
      <button onClick={onNext} className={styles.navBtn}>
        →
      </button>

      <button onClick={onTogglePredicts} className={styles.predictButton}>
        {showPredicts
          ? t("BannersCalendar.hidePredicts")
          : t("BannersCalendar.showPredicts")}
      </button>
    </div>
  );
}
