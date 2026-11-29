const SPECIAL_RANGES = [
  { start: { month: 2, day: 1 }, end: { month: 2, day: 8 }, color: "rafayel" },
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
  { start: { month: 8, day: 1 }, end: { month: 8, day: 7 }, color: "zayne" },
  {
    start: { month: 9, day: 11 },
    end: { month: 9, day: 18 },
    color: "xavier",
  },
];

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const getSpecialDayClass = (day) => {
  const month = day.getMonth();
  const date = day.getDate();
  const year = day.getFullYear();

  for (const range of SPECIAL_RANGES) {
    if (range.skipYears && range.skipYears.includes(year)) continue;

    const { start, end } = range;
    if (month < start.month || month > end.month) continue;

    if (start.month === end.month) {
      if (month === start.month && date >= start.day && date <= end.day) {
        return `specialDay${capitalize(range.color)}`;
      }
      continue;
    }

    if (
      (month === start.month && date >= start.day) ||
      (month === end.month && date <= end.day)
    ) {
      return `specialDay${capitalize(range.color)}`;
    }
  }

  return "";
};
