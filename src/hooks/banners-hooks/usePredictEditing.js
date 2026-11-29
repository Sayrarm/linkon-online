import { useEffect, useRef, useState } from "react";
import { LONG_PRESS_MS, TAP_MOVE_THRESHOLD } from "@data";

export function usePredictEditing(editMode) {
  const [selectedDays, setSelectedDays] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragAction, setDragAction] = useState(null);
  const [touchDragging, setTouchDragging] = useState(false);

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

  // ===== ОБЩИЕ =====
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

  const clearSelection = () => setSelectedDays([]);

  // ===== МЫШЬ =====
  const handleDayPointerDown = (day, e) => {
    if (!editMode) return;
    if (e.pointerType === "touch") return;

    const time = day.getTime();
    const isAlreadySelected = selectedDays.includes(time);

    setDragAction(isAlreadySelected ? "remove" : "add");
    setIsDragging(true);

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

  useEffect(() => {
    const handleGlobalPointerUp = (e) => {
      if (e.pointerType === "touch") return;
      setIsDragging(false);
      setDragAction(null);
    };
    window.addEventListener("pointerup", handleGlobalPointerUp);
    return () => window.removeEventListener("pointerup", handleGlobalPointerUp);
  }, []);

  // ===== ТАЧ =====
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

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    };
  }, []);

  return {
    selectedDays,
    isDragging,
    touchDragging,
    monthGridRef,
    clearSelection,
    handlers: {
      onDayPointerDown: handleDayPointerDown,
      onDayPointerEnter: handleDayPointerEnter,
      onGridTouchStart: handleGridTouchStart,
      onGridTouchEnd: handleGridTouchEnd,
      onGridTouchCancel: handleGridTouchCancel,
    },
  };
}
