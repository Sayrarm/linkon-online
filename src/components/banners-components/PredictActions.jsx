import styles from "./BannersCalendar.module.css";
import { useTranslation } from "react-i18next";

export default function PredictActions({
  editMode,
  onToggleEditMode,
  selectedDaysCount,
  onAddBanner,
  onCreateCustomBanner,
  selectedPredictId,
  onRemoveSelectedPredict,
  predictsCount,
  onClearAllPredicts,
  isCapturing,
  onSaveScreenshot,
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.predictContainer}>
      <button
        onClick={onToggleEditMode}
        className={`${styles.addPredictButton} ${editMode ? styles.exitEditModeButton : styles.editModeButton}`}
      >
        {editMode
          ? t("BannersCalendar.exitButton")
          : t("BannersCalendar.addPredictButton")}
      </button>

      {editMode && (
        <>
          {selectedDaysCount > 0 && (
            <button onClick={onAddBanner} className={styles.addBannerButton}>
              {t("BannersCalendar.addBannerButton")} ({selectedDaysCount})
            </button>
          )}

          {selectedDaysCount > 0 && (
            <button
              onClick={onCreateCustomBanner}
              className={styles.ownBannerButton}
            >
              {t("BannersCalendar.createBannerButton")}
            </button>
          )}

          {selectedPredictId && (
            <button
              onClick={onRemoveSelectedPredict}
              className={styles.deletePredict}
            >
              {t("BannersCalendar.deletePredictButton")}
            </button>
          )}

          {predictsCount > 0 && (
            <button
              onClick={onClearAllPredicts}
              className={styles.deleteAllPredictButton}
            >
              {t("BannersCalendar.deleteAllButton")}
            </button>
          )}
        </>
      )}

      <button
        onClick={onSaveScreenshot}
        disabled={isCapturing}
        className={styles.savePicButton}
      >
        {isCapturing ? "..." : t("BannersCalendar.saveAsImage")}
      </button>
    </div>
  );
}
