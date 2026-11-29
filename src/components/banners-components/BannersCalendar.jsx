import React, { useMemo, useRef, useState, useEffect } from "react";
import styles from "./BannersCalendar.module.css";
import {
    getBannerColor,
    getBannerCharacters,
    getBannerTypeLabel,
} from "./bannerColors.js";
import {getBannerColorMap, getImageUrl} from "@hooks";
import {
  ModalWindow,
  useTimezone,
  BannerList,
  BannerDetails,
} from "@components";
import { useTranslation } from "react-i18next";
import { saveShowPredicts } from "@localstorage";
import CustomBannerModal from "./CustomBannerModal.jsx";
import { useScreenshot } from "@hooks";
import {useSearchParams} from "react-router-dom";

// --- Утилиты дат ---
const applyTimezone = (dateInput, serverOffset, isPredict = false) => {
    if (!dateInput) return null;

    // Парсим строку как локальное время пользователя (Москва)
    const localDate = new Date(dateInput);
    if (isNaN(localDate.getTime())) return null;

    // Если это предикт, мы не сдвигаем его по часовому поясу,
    // чтобы он всегда отображался в тех днях, которые выбрал пользователь.
    if (isPredict) {
        return localDate;
    }

    const userOffsetMinutes = -localDate.getTimezoneOffset();

    // Парсим оффсет сервера (например, "+08:00" -> 480 минут)
    const match = serverOffset?.match(/([+-])(\d{2}):(\d{2})/);
    if (!match) return localDate;

    const sign = match[1] === "-" ? -1 : 1;
    const hours = parseInt(match[2], 10);
    const minutes = parseInt(match[3], 10);
    const serverOffsetMinutes = sign * (hours * 60 + minutes);

    // Вычисляем разницу: (Оффсет пользователя - Оффсет сервера)
    const diffMinutes = userOffsetMinutes - serverOffsetMinutes;
    const diffMs = diffMinutes * 60 * 1000;

    // Возвращаем новую дату
    return new Date(localDate.getTime() + diffMs);
};

const startOfDay = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

const getMonthDays = (year, month) => {
    const days = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        days.push(startOfDay(new Date(year, month, day)));
    }
    return days;
};

const parseDate = (value, timezone, isPredict) => {
    if (!value || value === "permanently") return null;
    return applyTimezone(value, timezone, isPredict);
};

const getBannerRange = (banner, monthDays, timezone) => {
    const isPredict = banner.isPredict || banner.isCustom;
    const bannerStart = parseDate(banner.startDate, timezone, isPredict);
    const bannerEnd = parseDate(banner.endDate, timezone, isPredict);
    if (!bannerStart) return null;

    const monthFirst = startOfDay(monthDays[0]);
    const monthLast = startOfDay(monthDays[monthDays.length - 1]);

    const startDay = startOfDay(bannerStart);
    const endDay = bannerEnd ? startOfDay(bannerEnd) : null;

    if (endDay && endDay < monthFirst) return null;
    if (startDay > monthLast) return null;

    let startIndex = 0;
    if (startDay > monthFirst) {
        startIndex = monthDays.findIndex((d) => d >= startDay);
        if (startIndex < 0) startIndex = 0;
    }

    let endIndex = monthDays.length - 1;
    if (endDay && endDay < monthLast) {
        endIndex = monthDays.findIndex((d) => d > endDay) - 1;
        if (endIndex < 0) endIndex = monthDays.length - 1;
    }

    return { startIndex, endIndex };
};

// Нарезает диапазон баннера на сегменты по 7 дней (для календарной сетки)
const getBannerSegments = (startIndex, endIndex, firstDayOfWeek) => {
    const segments = [];
    const startCell = startIndex + firstDayOfWeek;
    const endCell = endIndex + firstDayOfWeek;

    let currentStart = startCell;
    while (currentStart <= endCell) {
        const currentRow = Math.floor(currentStart / 7);
        const rowEndCell = (currentRow + 1) * 7 - 1;
        const segmentEnd = Math.min(endCell, rowEndCell);

        segments.push({
            startCol: (currentStart % 7) + 1,
            span: segmentEnd - currentStart + 1,
            row: currentRow,
        });

        currentStart = segmentEnd + 1;
    }
    return segments;
};

const buildBannerSegments = (banners, monthDays, firstDayOfWeek, timezone) => {
    const allSegments = [];

    // 1. Собираем все сегменты
    banners.forEach((banner) => {
        const range = getBannerRange(banner, monthDays, timezone);
        if (!range) return;

        const segments = getBannerSegments(range.startIndex, range.endIndex, firstDayOfWeek);
        segments.forEach(seg => {
            allSegments.push({
                banner,
                typeLabel: getBannerTypeLabel(banner),
                imageUrl: getImageUrl(banner.image),
                startCol: seg.startCol,
                span: seg.span,
                row: seg.row,
                realStartTime: parseDate(banner.startDate, timezone, banner.isPredict || banner.isCustom)?.getTime() ?? 0,
                realEndTime: parseDate(banner.endDate, timezone, banner.isPredict || banner.isCustom)?.getTime() ?? Infinity,
            });
        });
    });

    // 2. Сортируем сегменты по неделям, затем по реальной дате начала
    allSegments.sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        if (a.realStartTime !== b.realStartTime) return a.realStartTime - b.realStartTime;
        return a.realEndTime - b.realEndTime;
    });

    // 3. Распределяем ЛОКАЛЬНЫЕ lane для каждой недели
    const weekLanes = [];
    const result = [];

    allSegments.forEach((seg) => {
        if (!weekLanes[seg.row]) weekLanes[seg.row] = [];

        const segEnd = seg.startCol + seg.span - 1;
        let laneIndex = 0;

        while (true) {
            if (!weekLanes[seg.row][laneIndex]) weekLanes[seg.row][laneIndex] = [];

            const hasConflict = weekLanes[seg.row][laneIndex].some(
                ([s, e]) => seg.startCol <= e && segEnd >= s
            );

            if (!hasConflict) {
                weekLanes[seg.row][laneIndex].push([seg.startCol, segEnd]);
                break;
            }
            laneIndex++;
        }

        result.push({ ...seg, lane: laneIndex });
    });

    return result;
};

// Специальные диапазоны дат (без года — повторяются каждый год)
const SPECIAL_RANGES = [
    {
        start: { month: 2, day: 1 },
        end: { month: 2, day: 8 },
        color: "rafayel",
    },
    {
        start: { month: 3, day: 13 },
        end: { month: 3, day: 20 },
        color: "sylus",
        skipYears: [2024],
    },
    {
        start: { month: 5, day: 8 },
        end: { month: 5, day: 15 },
        color: "caleb",
        skipYears: [2024],
    },
    {
        start: { month: 8, day: 1 },
        end: { month: 8, day: 7 },
        color: "zayne",
    },
    {
        start: { month: 9, day: 11 },
        end: { month: 9, day: 18 },
        color: "xavier",
    },
];

const getSpecialDayClass = (day) => {
    const month = day.getMonth();
    const date = day.getDate();
    const year = day.getFullYear();

    for (const range of SPECIAL_RANGES) {
        if (range.skipYears && range.skipYears.includes(year)) continue;

        const { start, end } = range;
        if (month < start.month || month > end.month) continue;

        if (start.month === end.month) {
            if (month === start.month && date >= start.day && date <= end.day) {
                return `specialDay${range.color.charAt(0).toUpperCase() + range.color.slice(1)}`;
            }
            continue;
        }

        if (
            (month === start.month && date >= start.day) ||
            (month === end.month && date <= end.day)
        ) {
            return `specialDay${range.color.charAt(0).toUpperCase() + range.color.slice(1)}`;
        }
    }

    return "";
};

// ===== Мини-месяц для режима "год" =====
function MiniMonth({ year, month, banners, onClick, showSpecialDays = true, bannerColorMap }) {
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

    const weekDayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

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
            title={t('BannersCalendar.openMonthTitle', { month: monthName, year })}
        >
            <div className={styles.miniMonthTitle}>{monthName}</div>

            {/* Шапка с днями недели */}
            <div className={styles.miniWeekHeader}>
                {weekDayKeys.map((key) => (
                    <div key={key} className={styles.miniWeekDayName}>
                        {t(`BannersCalendar.weekDays.${key}`)}
                    </div>
                ))}
            </div>

            {/* Сетка чисел и баннеров */}
            <div className={styles.miniGridWrapper}>
                <div
                    className={styles.miniGrid}
                    style={{ gridTemplateRows: `repeat(${totalWeeks}, 1fr)` }}
                >
                    {Array.from({ length: totalCells }).map((_, i) => {
                        const dayIndex = i - firstDayOfWeek;
                        const day = monthDays[dayIndex];
                        const isCurrentMonth = dayIndex >= 0 && dayIndex < monthDays.length;
                        const specialClass = isCurrentMonth && showSpecialDays
                            ? getSpecialDayClass(day)
                            : "";
                        return (
                            <div
                                key={i}
                                className={[
                                    styles.miniDay,
                                    !isCurrentMonth ? styles.miniDayOutside : "",
                                    specialClass ? styles[specialClass] : "",
                                ].filter(Boolean).join(" ")}
                            >
                                {isCurrentMonth ? day.getDate() : ""}
                            </div>
                        );
                    })}
                </div>

                {/* Слой с полосами баннеров */}
                <div
                    className={styles.miniBannersLayer}
                    style={{ gridTemplateRows: `repeat(${totalWeeks}, 1fr)` }}
                >
                    {bannerRows.map((seg, idx) => {
                        const { banner, startCol, span, row, lane } = seg;
                        const color = bannerColorMap.get(banner.id) || getBannerColor(banner);
                        return (
                            <div
                                key={`${banner.id}-${row}-${idx}`}
                                className={styles.miniBannerBar}
                                style={{
                                    gridColumn: `${startCol} / span ${span}`,
                                    gridRow: row + 1,
                                    "--bar-color": color,
                                    marginTop: `${4 + (lane || 0) * 5}px`,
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

// ===== Основной компонент =====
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
  const { t, i18n } = useTranslation();
  const { isCapturing, captureScreenshot } = useScreenshot();
  const [searchParams, setSearchParams] = useSearchParams();

  // читаем из URL при инициализации
  const initialView = searchParams.get("view") === "month" ? "month" : "year";
  const initialYear =
    Number(searchParams.get("year")) || initialDate.getFullYear();
  const initialMonth = searchParams.has("month")
    ? Number(searchParams.get("month"))
    : initialDate.getMonth();

  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [viewMode, setViewMode] = useState(initialView);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);

  const [isDragging, setIsDragging] = useState(false);
  const [dragAction, setDragAction] = useState(null);

  // ===== ТАЧ-ЛОГИКА =====
  const monthGridRef = useRef(null);
  const touchStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    startDayTime: null,
    longPressFired: false,
    dragAction: null,
    lastDayTime: null,
    moved: false,
  });
  const longPressTimerRef = useRef(null);
  const lastTouchTimeRef = useRef(0);
  const [touchDragging, setTouchDragging] = useState(false);

  const LONG_PRESS_MS = 100;
  const TAP_MOVE_THRESHOLD = 8;

  // НОВЫЙ СТЕЙТ: выбранный предикт для удаления
  const [selectedPredictId, setSelectedPredictId] = useState(null);

  const calendarContentRef = useRef();

  // Состояние для модалки
  const [selectedBanner, setSelectedBanner] = useState(null);
  const memoriesModalRef = useRef();

  const [selectedDays, setSelectedDays] = useState([]);
  const predictModalRef = useRef();

  // ===== СОСТОЯНИЕ ДЛЯ КАСТОМНОГО БАННЕРА =====
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  useEffect(() => {
    saveShowPredicts(showPredicts);
  }, [showPredicts]);

  // синхронизация состояния -> URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (viewMode === "month") {
      params.set("view", "month");
      params.set("year", String(selectedYear));
      params.set("month", String(selectedMonth));
    } else {
      params.delete("view");
      params.delete("month");
      params.set("year", String(selectedYear));
    }
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, selectedYear, selectedMonth]);

  // Сброс выбранных дней при выходе из режима
  const handleToggleEditMode = () => {
    const next = !editMode;
    setEditMode(next);
    if (!next) {
      setSelectedDays([]);
      setSelectedPredictId(null);
    }
  };

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    };
  }, []);

  const calendarBanners = useMemo(
    () => banners.filter((b) => b.endDate !== "permanently"),
    [banners],
  );

  const bannerColorMap = useMemo(
    () => getBannerColorMap(calendarBanners),
    [calendarBanners],
  );

  const showMemoriesModal = (banner) => {
    setSelectedBanner(banner);
    memoriesModalRef.current.showModal();
  };

  // ===== Режим "месяц" =====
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

  const goPrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedYear(selectedYear - 1);
      setSelectedMonth(11);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const goNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedYear(selectedYear + 1);
      setSelectedMonth(0);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const goPrevYear = () => setSelectedYear(selectedYear - 1);
  const goNextYear = () => setSelectedYear(selectedYear + 1);

  const openMonth = (monthIdx) => {
    setSelectedMonth(monthIdx);
    setViewMode("month");
  };

  const backToYear = () => {
    setViewMode("year");
  };

  // ===== ОБЩИЕ ХЭНДЛЕРЫ =====
  const applyDayAction = (time, action) => {
    if (time == null) return;
    setSelectedDays((prev) => {
      const has = prev.includes(time);
      if (action === "add") return has ? prev : [...prev, time];
      if (action === "remove")
        return has ? prev.filter((t) => t !== time) : prev;
      return has ? prev.filter((t) => t !== time) : [...prev, time];
    });
  };

  // ===== МЫШЬ (через pointer events) =====
  const handleDayPointerDown = (day, e) => {
    if (!editMode) return;
    // Тач обрабатывается в touch-логике контейнера
    if (e.pointerType === "touch") return;

    const time = day.getTime();
    const isAlreadySelected = selectedDays.includes(time);

    // Определяем, будем мы добавлять или удалять
    setDragAction(isAlreadySelected ? "remove" : "add");
    setIsDragging(true);

    // Сразу применяем действие к первому дню
    setSelectedDays((prev) => {
      if (isAlreadySelected) return prev.filter((t) => t !== time);
      return [...prev, time];
    });
  };

  const handleDayPointerEnter = (day, e) => {
    if (e.pointerType === "touch") return;
    if (!isDragging || !editMode) return;

    const time = day.getTime();
    const isAlreadySelected = selectedDays.includes(time);

    if (dragAction === "add" && !isAlreadySelected) {
      setSelectedDays((prev) => [...prev, time]);
    } else if (dragAction === "remove" && isAlreadySelected) {
      setSelectedDays((prev) => prev.filter((t) => t !== time));
    }
  };

  // Глобальный pointerup — сбрасывает drag для мыши/пера
  useEffect(() => {
    const handleGlobalPointerUp = (e) => {
      if (e.pointerType === "touch") return;
      setIsDragging(false);
      setDragAction(null);
    };
    window.addEventListener("pointerup", handleGlobalPointerUp);
    return () => window.removeEventListener("pointerup", handleGlobalPointerUp);
  }, []);

  // ===== ТАЧ (на контейнере) =====
  const getDayTimeFromPoint = (x, y) => {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const dayEl = el.closest(`[data-day-time]`);
    if (!dayEl) return null;
    const val = dayEl.getAttribute("data-day-time");
    return val ? Number(val) : null;
  };

  const cancelLongPressTimer = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleGridTouchStart = (e) => {
    if (!editMode) return;
    if (e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dayTime = getDayTimeFromPoint(touch.clientX, touch.clientY);
    if (dayTime == null) return;

    const st = touchStateRef.current;
    st.active = true;
    st.startX = touch.clientX;
    st.startY = touch.clientY;
    st.startTime = Date.now();
    st.startDayTime = dayTime;
    st.longPressFired = false;
    st.dragAction = null;
    st.lastDayTime = null;
    st.moved = false;

    cancelLongPressTimer();
    longPressTimerRef.current = setTimeout(() => {
      const s = touchStateRef.current;
      if (!s.active || s.moved) return;

      s.longPressFired = true;
      setTouchDragging(true);

      const has = selectedDays.includes(s.startDayTime);
      s.dragAction = has ? "remove" : "add";
      applyDayAction(s.startDayTime, s.dragAction);
      s.lastDayTime = s.startDayTime;

      if (navigator.vibrate) navigator.vibrate(15);
    }, LONG_PRESS_MS);
  };

  const handleGridTouchEnd = () => {
    if (!editMode) return;
    const st = touchStateRef.current;
    if (!st.active) return;

    cancelLongPressTimer();

    const elapsed = Date.now() - st.startTime;
    const wasLongPress = st.longPressFired || elapsed >= LONG_PRESS_MS;
    const moved = st.moved;

    if (!wasLongPress && !moved && st.startDayTime != null) {
      applyDayAction(st.startDayTime, "toggle");
    }

    st.active = false;
    st.startDayTime = null;
    st.longPressFired = false;
    st.dragAction = null;
    st.lastDayTime = null;
    st.moved = false;
    setTouchDragging(false);
    lastTouchTimeRef.current = Date.now();
  };

  const handleGridTouchCancel = () => {
    cancelLongPressTimer();
    const st = touchStateRef.current;
    st.active = false;
    st.startDayTime = null;
    st.longPressFired = false;
    st.dragAction = null;
    st.lastDayTime = null;
    st.moved = false;
    setTouchDragging(false);
    lastTouchTimeRef.current = Date.now();
  };

  // ===== НАТИВНЫЙ TOUCHMOVE (passive: false) =====
  useEffect(() => {
    const el = monthGridRef.current;
    if (!el) return;

    const onMove = (e) => {
      if (!editMode) return;
      const st = touchStateRef.current;
      if (!st.active) return;

      const touch = e.touches[0];
      const dx = touch.clientX - st.startX;
      const dy = touch.clientY - st.startY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (!st.longPressFired) {
        if (dist > TAP_MOVE_THRESHOLD) {
          st.moved = true;
          cancelLongPressTimer();
        }
        return;
      }

      if (e.cancelable) e.preventDefault();

      const dayTime = getDayTimeFromPoint(touch.clientX, touch.clientY);
      if (dayTime != null && dayTime !== st.lastDayTime) {
        applyDayAction(dayTime, st.dragAction);
        st.lastDayTime = dayTime;
      }
    };

    el.addEventListener("touchmove", onMove, { passive: false });
    return () => el.removeEventListener("touchmove", onMove);
  }, [editMode]);

  // ===== ПРЕДИКТЫ =====
  const handleAddPredict = (banner) => {
    if (selectedDays.length === 0) return;

    const sortedDays = [...selectedDays].sort((a, b) => a - b);

    // ИСПРАВЛЕНО: ставим 00:00:00 для начала и 23:59:59 для конца
    const startDate = new Date(sortedDays[0]);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(sortedDays[sortedDays.length - 1]);
    endDate.setHours(23, 59, 59, 999);

    const predict = {
      ...banner,
      id: `predict-${Date.now()}`,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      isPredict: true,
    };

    onAddPredict(predict);

    setSelectedDays([]);
    // Закрываем модалку
    if (predictModalRef.current) {
      predictModalRef.current.closeModal();
    }
  };

  // ===== СОЗДАНИЕ КАСТОМНОГО БАННЕРА =====
  const handleSaveCustomBanner = (customBanner) => {
    if (selectedDays.length === 0) return;

    const sortedDays = [...selectedDays].sort((a, b) => a - b);

    const startDate = new Date(sortedDays[0]);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(sortedDays[sortedDays.length - 1]);
    endDate.setHours(23, 59, 59, 999);

    // Объединяем данные кастомного баннера с датами
    const predict = {
      ...customBanner,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      isPredict: true,
      isCustom: true,
    };

    onAddPredict(predict);

    setSelectedDays([]);
    setIsCustomModalOpen(false);
  };

  // ===== УДАЛЕНИЕ ВСЕХ ПРЕДИКТОВ =====
  const handleClearAllPredicts = () => {
    if (window.confirm("Вы уверены, что хотите удалить все предикты?")) {
      onClearPredicts();
      setSelectedPredictId(null);
    }
  };

  // ===== УДАЛЕНИЕ ОДНОГО ВЫБРАННОГО ПРЕДИКТА =====
  const handleRemoveSelectedPredict = () => {
    if (!selectedPredictId) return;
    onRemovePredict(selectedPredictId);
    setSelectedPredictId(null);
  };

  const weekDayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

  // ===== РЕНДЕР: режим "год" =====
  if (viewMode === "year") {
    return (
      <div className={styles.calendar}>
        <div className={styles.header}>
          <button onClick={goPrevYear} className={styles.navBtn}>
            ←
          </button>
          <h2 className={styles.title}>{selectedYear}</h2>
          <button onClick={goNextYear} className={styles.navBtn}>
            →
          </button>

          {/* КНОПКА ДЛЯ ПОКАЗА/СКРЫТИЯ ПРЕДИКТОВ В РЕЖИМЕ "ГОД" */}
          <button
            onClick={() => setShowPredicts((prev) => !prev)}
            className={styles.predictButton}
          >
            {showPredicts
              ? t("BannersCalendar.hidePredicts")
              : t("BannersCalendar.showPredicts")}
          </button>
        </div>

        <div className={styles.yearGrid}>
          {Array.from({ length: 12 }).map((_, idx) => (
            <MiniMonth
              key={idx}
              year={selectedYear}
              month={idx}
              banners={calendarBanners}
              onClick={() => openMonth(idx)}
              showSpecialDays={showSpecialDays}
              bannerColorMap={bannerColorMap}
            />
          ))}
        </div>
      </div>
    );
  }

  // ===== РЕНДЕР: режим "месяц" =====
  const monthName = new Date(selectedYear, selectedMonth, 1).toLocaleString(
    i18n.language,
    { month: "long", year: "numeric" },
  );

  const totalCells = Math.ceil((firstDayOfWeek + monthDays.length) / 7) * 7;
  const totalWeeks = totalCells / 7;

  // Сдвигаем "сегодня" в соответствии с выбранным поясом
  const todayTime = applyTimezone(new Date(), timezone)?.getTime();

  const weekMaxLanes = Array(totalWeeks).fill(0);
  bannerRows.forEach((seg) => {
    if (seg.lane !== undefined) {
      weekMaxLanes[seg.row] = Math.max(weekMaxLanes[seg.row], seg.lane);
    }
  });

  const BAR_BASE_TOP = 0;
  const LANE_STEP = 32; // шаг между баннерами
  const BAR_HEIGHT = 30; // высота баннера
  const MIN_ROW_HEIGHT = 118;

  const gridTemplateRows = weekMaxLanes
    .map(
      (maxLane) =>
        `minmax(${Math.max(
          MIN_ROW_HEIGHT,
          BAR_BASE_TOP + (maxLane + 1) * LANE_STEP + BAR_HEIGHT,
        )}px, auto)`,
    )
    .join(" ");

  return (
    <>
      <div className={styles.calendar}>
        {/* ОБОРАЧИВАЕМ КОНТЕНТ В REF ДЛЯ СКРИНШОТА (без кнопок) */}
        <div ref={calendarContentRef}>
          <div className={styles.header}>
            <button onClick={goPrevMonth} className={styles.navBtn}>
              ←
            </button>
            <h2
              className={`${styles.title} ${styles.titleClickable}`}
              onClick={backToYear}
              title={t("BannersCalendar.backToYearTitle")}
            >
              {monthName}
            </h2>
            <button onClick={goNextMonth} className={styles.navBtn}>
              →
            </button>

            {/* КНОПКА ДЛЯ ПОКАЗА/СКРЫТИЯ ПРЕДИКТОВ В РЕЖИМЕ "МЕСЯЦ" */}
            <button
              onClick={() => setShowPredicts((prev) => !prev)}
              className={styles.predictButton}
            >
              {showPredicts
                ? t("BannersCalendar.hidePredicts")
                : t("BannersCalendar.showPredicts")}
            </button>
          </div>

          {/* Шапка дней недели */}
          <div className={styles.weekHeader}>
            {weekDayKeys.map((key) => (
              <div key={key} className={styles.weekDayName}>
                {t(`BannersCalendar.weekDays.${key}`)}
              </div>
            ))}
          </div>

          {/* Сетка календаря */}
          <div className={styles.monthGridWrapper}>
            <div
              ref={monthGridRef}
              className={styles.monthGrid}
              style={{ gridTemplateRows: gridTemplateRows }}
              onTouchStart={handleGridTouchStart}
              onTouchEnd={handleGridTouchEnd}
              onTouchCancel={handleGridTouchCancel}
            >
              {Array.from({ length: totalCells }).map((_, i) => {
                const dayIndex = i - firstDayOfWeek;
                const day = monthDays[dayIndex];
                const isCurrentMonth =
                  dayIndex >= 0 && dayIndex < monthDays.length;

                // ВАЖНО: todayTime уже сдвинут, но startOfDay применяется к нему,
                // чтобы сравнить именно дни (без учета времени)
                const isToday =
                  isCurrentMonth &&
                  day.getTime() === startOfDay(todayTime).getTime();
                const specialClass =
                  isCurrentMonth && showSpecialDays
                    ? getSpecialDayClass(day)
                    : "";
                const isSelectedDay =
                  isCurrentMonth && selectedDays.includes(day.getTime());

                return (
                  <div
                    key={i}
                    data-day-time={isCurrentMonth ? day.getTime() : undefined}
                    onPointerDown={(e) =>
                      isCurrentMonth && handleDayPointerDown(day, e)
                    }
                    onPointerEnter={(e) =>
                      isCurrentMonth && handleDayPointerEnter(day, e)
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

            {/* Слой с полосами баннеров */}
            <div
              className={styles.monthBannersLayer}
              style={{
                gridTemplateRows: gridTemplateRows,
                pointerEvents: editMode ? "none" : "auto",
              }}
            >
              {bannerRows.map((seg, idx) => {
                const {
                  banner,
                  typeLabel,
                  imageUrl,
                  startCol,
                  span,
                  row,
                  lane,
                } = seg;
                const color =
                  bannerColorMap.get(banner.id) || getBannerColor(banner);
                const chars = getBannerCharacters(banner);
                const tooltip = `${banner.name} — ${typeLabel}${chars.length > 0 ? ` (${chars.join(", ")})` : ""}`;
                const isPredictBanner = banner.isPredict || banner.isCustom;
                const isSelectedForDelete = selectedPredictId === banner.id;

                return (
                  <div
                    key={`${banner.id}-${row}-${idx}`}
                    className={[
                      styles.bannerBar,
                      isSelectedForDelete ? styles.bannerBarSelected : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={{
                      gridColumn: `${startCol} / span ${span}`,
                      gridRow: row + 1,
                      "--bar-color": color,
                      marginTop: `${3 + (lane || 0) * 32}px`,
                    }}
                    title={tooltip}
                    onClick={(e) => {
                      if (!editMode) {
                        showMemoriesModal(banner);
                      } else {
                        e.stopPropagation();
                        if (isPredictBanner) {
                          setSelectedPredictId(
                            isSelectedForDelete ? null : banner.id,
                          );
                        }
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && !editMode) {
                        e.preventDefault();
                        showMemoriesModal(banner);
                      }
                    }}
                  >
                    {span > 1 && (
                      <div className={styles.bannerBarText}>{banner.name}</div>
                    )}
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt=""
                        className={`${styles.bannerBarImage} ${banner.isCustom ? styles.customBannerImage : ""}`}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Блок кнопок внизу календаря */}
        <div className={styles.predictContainer}>
          {/* Кнопка входа/выхода из режима редактирования - ТОЛЬКО В РЕЖИМЕ МЕСЯЦА */}
          <button
            onClick={handleToggleEditMode}
            className={`${styles.addPredictButton} ${editMode ? styles.exitEditModeButton : styles.editModeButton}`}
          >
            {editMode
              ? t("BannersCalendar.exitButton")
              : t("BannersCalendar.addPredictButton")}
          </button>

          {/* Остальные кнопки - только если включен режим редактирования */}
          {editMode && (
            <>
              {selectedDays.length > 0 && (
                <button
                  onClick={() => {
                    if (predictModalRef.current) {
                      predictModalRef.current.showModal();
                    }
                  }}
                  className={styles.addBannerButton}
                >
                  {t("BannersCalendar.addBannerButton")} ({selectedDays.length})
                </button>
              )}

              {/* НОВАЯ КНОПКА ДЛЯ СОЗДАНИЯ СВОЕГО БАННЕРА */}
              {selectedDays.length > 0 && (
                <button
                  onClick={() => setIsCustomModalOpen(true)}
                  className={styles.ownBannerButton}
                >
                  {t("BannersCalendar.createBannerButton")}
                </button>
              )}

              {/* КНОПКА УДАЛЕНИЯ ВЫБРАННОГО ПРЕДИКТА */}
              {selectedPredictId && (
                <button
                  onClick={handleRemoveSelectedPredict}
                  className={styles.deletePredict}
                >
                  {t("BannersCalendar.deletePredictButton") ||
                    t("BannersCalendar.deletePredictButton")}
                </button>
              )}

              {predicts.length > 0 && (
                <button
                  onClick={handleClearAllPredicts}
                  className={styles.deleteAllPredictButton}
                >
                  {t("BannersCalendar.deleteAllButton")}
                </button>
              )}
            </>
          )}

          {/* КНОПКА СОХРАНЕНИЯ СКРИНШОТА */}
          <button
            onClick={() => {
              if (calendarContentRef.current) {
                captureScreenshot(
                  calendarContentRef.current,
                  `calendar_${selectedYear}_${selectedMonth + 1}`,
                );
              }
            }}
            disabled={isCapturing}
            className={styles.savePicButton}
          >
            {isCapturing ? "..." : t("BannersCalendar.saveAsImage")}
          </button>
        </div>
      </div>

      {/* Модалка выбора баннера для предикта */}
      <ModalWindow
        ref={predictModalRef}
        title={t("BannersCalendar.titleModalBanner")}
        onClose={() => {}}
        tag={
          <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
            <BannerList
              banners={bannersForPredict}
              showFilters={true}
              onSelect={(banner) => handleAddPredict(banner)}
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

      {/* НОВАЯ МОДАЛКА ДЛЯ СОЗДАНИЯ СВОЕГО БАННЕРА */}
      <CustomBannerModal
        open={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onSave={handleSaveCustomBanner}
      />
    </>
  );
}

export default BannersCalendar;