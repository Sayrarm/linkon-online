import styles from "./BannersCalendar.module.css";
import { getBannerColor, getBannerCharacters, LANE_STEP } from "@data";

export default function BannersLayer({
  bannerRows,
  bannerColorMap,
  editMode,
  selectedPredictId,
  onBannerClick,
  gridTemplateRows,
}) {
  return (
    <div
      className={styles.monthBannersLayer}
      style={{
        gridTemplateRows,
        pointerEvents: editMode ? "none" : "auto",
      }}
    >
      {bannerRows.map((seg, idx) => {
        const { banner, typeLabel, imageUrl, startCol, span, row, lane } = seg;
        const color = bannerColorMap.get(banner.id) || getBannerColor(banner);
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
              marginTop: `${3 + (lane || 0) * LANE_STEP}px`,
            }}
            title={tooltip}
            onClick={(e) => onBannerClick(banner, isPredictBanner, e)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !editMode) {
                e.preventDefault();
                onBannerClick(banner, isPredictBanner, e, true);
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
  );
}
