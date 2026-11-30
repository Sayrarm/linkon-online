import { useEffect, useRef } from "react";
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

  // 1. «Коробочки» с актуальными колбэками
  const prevRef = useRef(onPrev);
  const nextRef = useRef(onNext);

  // 2. Обновляем их после каждого рендера (без массива зависимостей)
  useEffect(() => {
    prevRef.current = onPrev;
    nextRef.current = onNext;
  });

  // 3. Одна подписка на всю жизнь компонента
  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (el?.closest('[role="dialog"]')) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevRef.current(); // ← всегда свежий onPrev
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextRef.current(); // ← всегда свежий onNext
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []); // пусто — подписка одна

  return (
    <div className={styles.header}>
      <button
        type="button"
        onClick={onPrev}
        className={styles.navBtn}
      >
        ←
      </button>
      <h2
        className={`${styles.title} ${onTitleClick ? styles.titleClickable : ""}`}
        onClick={onTitleClick}
        onKeyDown={(e) => {
          if (onTitleClick && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onTitleClick();
          }
        }}
        tabIndex={onTitleClick ? 0 : undefined}
        role={onTitleClick ? "button" : undefined}
        title={titleTooltip}
      >
        {title}
      </h2>
      <button
        type="button"
        onClick={onNext}
        className={styles.navBtn}
      >
        →
      </button>

      <button
        type="button"
        onClick={onTogglePredicts}
        className={styles.predictButton}
      >
        {showPredicts
          ? t("BannersCalendar.hidePredicts")
          : t("BannersCalendar.showPredicts")}
      </button>
    </div>
  );
}
