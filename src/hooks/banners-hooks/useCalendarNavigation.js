import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export function useCalendarNavigation(initialDate = new Date()) {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialView = searchParams.get("view") === "month" ? "month" : "year";
  const initialYear =
    Number(searchParams.get("year")) || initialDate.getFullYear();
  const initialMonth = searchParams.has("month")
    ? Number(searchParams.get("month"))
    : initialDate.getMonth();

  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [viewMode, setViewMode] = useState(initialView);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);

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

  const backToYear = () => setViewMode("year");

  return {
    selectedYear,
    selectedMonth,
    viewMode,
    goPrevMonth,
    goNextMonth,
    goPrevYear,
    goNextYear,
    openMonth,
    backToYear,
  };
}
