export const applyTimezone = (dateInput, serverOffset, isPredict = false) => {
  if (!dateInput) return null;

  const localDate = new Date(dateInput);
  if (isNaN(localDate.getTime())) return null;

  if (isPredict) {
    return localDate;
  }

  const userOffsetMinutes = -localDate.getTimezoneOffset();

  const match = serverOffset?.match(/([+-])(\d{2}):(\d{2})/);
  if (!match) return localDate;

  const sign = match[1] === "-" ? -1 : 1;
  const hours = parseInt(match[2], 10);
  const minutes = parseInt(match[3], 10);
  const serverOffsetMinutes = sign * (hours * 60 + minutes);

  const diffMinutes = userOffsetMinutes - serverOffsetMinutes;
  const diffMs = diffMinutes * 60 * 1000;

  return new Date(localDate.getTime() + diffMs);
};

export const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getMonthDays = (year, month) => {
  const days = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(startOfDay(new Date(year, month, day)));
  }
  return days;
};

export const parseDate = (value, timezone, isPredict) => {
  if (!value || value === "permanently") return null;
  return applyTimezone(value, timezone, isPredict);
};
