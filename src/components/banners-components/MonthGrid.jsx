import styles from "./BannersCalendar.module.css";
import { startOfDay, getSpecialDayClass } from "@data";

export default function MonthGrid({
  monthDays,
  firstDayOfWeek,
  totalCells,
  todayTime,
  editMode,
  showSpecialDays,
  selectedDays,
  monthGridRef,
  handlers,
  gridTemplateRows,
}) {
  return (
    <div
      ref={monthGridRef}
      className={styles.monthGrid}
      style={{ gridTemplateRows }}
      onTouchStart={handlers.onGridTouchStart}
      onTouchEnd={handlers.onGridTouchEnd}
      onTouchCancel={handlers.onGridTouchCancel}
    >
      {Array.from({ length: totalCells }).map((_, i) => {
        const dayIndex = i - firstDayOfWeek;
        const day = monthDays[dayIndex];
        const isCurrentMonth = dayIndex >= 0 && dayIndex < monthDays.length;

        const isToday =
          isCurrentMonth && day.getTime() === startOfDay(todayTime).getTime();
        const specialClass =
          isCurrentMonth && showSpecialDays ? getSpecialDayClass(day) : "";
        const isSelectedDay =
          isCurrentMonth && selectedDays.includes(day.getTime());

        return (
          <div
            key={i}
            data-day-time={isCurrentMonth ? day.getTime() : undefined}
            onPointerDown={(e) =>
              isCurrentMonth && handlers.onDayPointerDown(day, e)
            }
            onPointerEnter={(e) =>
              isCurrentMonth && handlers.onDayPointerEnter(day, e)
            }
            className={[
              styles.monthDay,
              !isCurrentMonth ? styles.monthDayOutside : "",
              specialClass ? styles[specialClass] : "",
              isToday ? styles.monthDayToday : "",
              isSelectedDay ? styles.monthDaySelected : "",
              editMode && isCurrentMonth ? styles.monthDayEdit : "",
              editMode && isCurrentMonth ? styles.monthDayTouch : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {isCurrentMonth ? day.getDate() : ""}
          </div>
        );
      })}
    </div>
  );
}
