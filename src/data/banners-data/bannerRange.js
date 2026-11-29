import { startOfDay, parseDate } from "./dates";
import { getBannerTypeLabel } from "@data";
import { getImageUrl } from "@hooks";

export const getBannerRange = (banner, monthDays, timezone) => {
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

export const getBannerSegments = (startIndex, endIndex, firstDayOfWeek) => {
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

export const buildBannerSegments = (
  banners,
  monthDays,
  firstDayOfWeek,
  timezone,
) => {
  const allSegments = [];

  banners.forEach((banner) => {
    const range = getBannerRange(banner, monthDays, timezone);
    if (!range) return;

    const segments = getBannerSegments(
      range.startIndex,
      range.endIndex,
      firstDayOfWeek,
    );
    segments.forEach((seg) => {
      allSegments.push({
        banner,
        typeLabel: getBannerTypeLabel(banner),
        imageUrl: getImageUrl(banner.image),
        startCol: seg.startCol,
        span: seg.span,
        row: seg.row,
        realStartTime:
          parseDate(
            banner.startDate,
            timezone,
            banner.isPredict || banner.isCustom,
          )?.getTime() ?? 0,
        realEndTime:
          parseDate(
            banner.endDate,
            timezone,
            banner.isPredict || banner.isCustom,
          )?.getTime() ?? Infinity,
      });
    });
  });

  allSegments.sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    if (a.realStartTime !== b.realStartTime)
      return a.realStartTime - b.realStartTime;
    return a.realEndTime - b.realEndTime;
  });

  const weekLanes = [];
  const result = [];

  allSegments.forEach((seg) => {
    if (!weekLanes[seg.row]) weekLanes[seg.row] = [];

    const segEnd = seg.startCol + seg.span - 1;
    let laneIndex = 0;

    while (true) {
      if (!weekLanes[seg.row][laneIndex]) weekLanes[seg.row][laneIndex] = [];

      const hasConflict = weekLanes[seg.row][laneIndex].some(
        ([s, e]) => seg.startCol <= e && segEnd >= s,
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
