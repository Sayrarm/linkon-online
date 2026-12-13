import React, { useMemo } from "react";
import { getImageUrl } from "@hooks";
import { useTimezone } from "@components";

/**
 * Универсальный компонент для динамической смены картинок
 * @param {Object} props
 * @param {Array} props.roster - массив объектов с правилами отображения
 * @param {string} props.basePath - базовый путь до папки с картинками
 * @param {string} props.type - тип условия ('weekday' или 'month')
 * @param {string} props.className - дополнительные CSS классы
 * @param {string} props.alt - альтернативный текст
 * @param {number} props.dayStartHour - час начала нового дня (по умолчанию 5)
 */
const DynamicImage = ({
  roster,
  basePath = "/images",
  type = "weekday",
  className = "",
  containerClassName = "",
  alt = "Dynamic image",
  dayStartHour = 5,
}) => {
  const { timezone } = useTimezone();

  // Парсим смещение вида "+02:00" / "-07:00" в минуты
  const offsetMinutes = useMemo(() => {
    const match = /^([+-])(\d{2}):(\d{2})$/.exec(timezone || "+00:00");
    if (!match) return 0;
    const sign = match[1] === "-" ? -1 : 1;
    return sign * (Number(match[2]) * 60 + Number(match[3]));
  }, [timezone]);

  // Получаем текущую дату в выбранном таймзоне с учётом начала дня
  const currentDate = useMemo(() => {
    const now = new Date();

    const serverTime = new Date(
      now.getTime() + (offsetMinutes + now.getTimezoneOffset()) * 60_000,
    );

    if (serverTime.getHours() < dayStartHour) {
      serverTime.setDate(serverTime.getDate() - 1);
    }

    return serverTime;
  }, [offsetMinutes, dayStartHour]);

  // Определяем текущий день недели или месяц
  const currentCondition = useMemo(() => {
    if (type === "weekday") {
      // getDay(): 0 - воскресенье, 1 - понедельник, ..., 6 - суббота
      const weekdays = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      return weekdays[currentDate.getDay()];
    }

    if (type === "month") {
      // getMonth(): 0 - январь, 1 - февраль, ..., 11 - декабрь
      const months = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
      ];
      return months[currentDate.getMonth()];
    }

    return null;
  }, [type, currentDate]);

  // Находим подходящую картинку из ростра
  const matchingImages = useMemo(() => {
    const matchedRules = roster.filter((rule) =>
      rule.conditions.includes(currentCondition),
    );
    return matchedRules.map((rule) => {
      const imagePath = rule.image.startsWith("/")
        ? rule.image
        : `/${rule.image}`;
      return { src: `${basePath}${imagePath}`, id: rule.id };
    });
  }, [roster, currentCondition, basePath]);

  if (matchingImages.length === 0) return null;

  return (
    <div className={containerClassName}>
      {matchingImages.map((image, index) => (
        <img
          key={image.id}
          src={getImageUrl(image.src)}
          alt={`${alt} ${index + 1}`}
          className={className}
        />
      ))}
    </div>
  );
};

export default DynamicImage;
