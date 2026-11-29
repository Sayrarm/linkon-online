import { useMemo } from "react";
import styles from "./BannersCalendar.module.css";
import { useTimezone } from "@components";
import { useTranslation } from "react-i18next";
import {
  getBannerColor,
  getMonthDays,
  buildBannerSegments,
  getSpecialDayClass,
  WEEK_DAY_KEYS,
  MINI_BAR_TOP,
  MINI_LANE_STEP,
} from "@data";

export default function MiniMonth({
  year,
  month,
  banners,
  onClick,
  showSpecialDays = true,
  bannerColorMap,
}) {
  const { timezone } = useTimezone();
  const { t, i18n } = useTranslation();
  const monthDays = useMemo(() => getMonthDays(year, month), [year, month]);

  const firstDayOfWeek = (monthDays[0].getDay() + 6) % 7;

  const bannerRows = useMemo(
    () => buildBannerSegments(banners, monthDays, firstDayOfWeek, timezone),
    [banners, monthDays, firstDayOfWeek, timezone],
  );

  const monthName = new Date(year, month, 1).toLocaleString(i18n.language, {
    month: "long",
  });

  const totalCells = Math.ceil((firstDayOfWeek + monthDays.length) / 7) * 7;
  const totalWeeks = totalCells / 7;

  return (
    <div
      className={styles.miniMonth}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick();
      }}
      title={t("BannersCalendar.openMonthTitle", { month: monthName, year })}
    >
      <div className={styles.miniMonthTitle}>{monthName}</div>

      <div className={styles.miniWeekHeader}>
        {WEEK_DAY_KEYS.map((key) => (
          <div key={key} className={styles.miniWeekDayName}>
            {t(`BannersCalendar.weekDays.${key}`)}
          </div>
        ))}
      </div>

      <div className={styles.miniGridWrapper}>
        <div
          className={styles.miniGrid}
          style={{ gridTemplateRows: `repeat(${totalWeeks}, 1fr)` }}
        >
          {Array.from({ length: totalCells }).map((_, i) => {
            const dayIndex = i - firstDayOfWeek;
            const day = monthDays[dayIndex];
            const isCurrentMonth = dayIndex >= 0 && dayIndex < monthDays.length;
            const specialClass =
              isCurrentMonth && showSpecialDays ? getSpecialDayClass(day) : "";
            return (
              <div
                key={i}
                className={[
                  styles.miniDay,
                  !isCurrentMonth ? styles.miniDayOutside : "",
                  specialClass ? styles[specialClass] : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {isCurrentMonth ? day.getDate() : ""}
              </div>
            );
          })}
        </div>

        <div
          className={styles.miniBannersLayer}
          style={{ gridTemplateRows: `repeat(${totalWeeks}, 1fr)` }}
        >
          {bannerRows.map((seg, idx) => {
            const { banner, startCol, span, row, lane } = seg;
            const color =
              bannerColorMap.get(banner.id) || getBannerColor(banner);
            return (
              <div
                key={`${banner.id}-${row}-${idx}`}
                className={styles.miniBannerBar}
                style={{
                  gridColumn: `${startCol} / span ${span}`,
                  gridRow: row + 1,
                  "--bar-color": color,
                  marginTop: `${MINI_BAR_TOP + (lane || 0) * MINI_LANE_STEP}px`,
                }}
                title={banner.name}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
