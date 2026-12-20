import { getImageUrl } from "@hooks";
import { useTranslation } from "react-i18next";
import { DAILY_STAMINA, getDungeonIcon } from "@data";
import styles from "./FarmGoalTracker.module.css";

const GoalFarmingPlan = ({
  goal,
  remaining,
  expFarming,
  creditsFarming,
  crystalsFarming,
  expDungeonLvl,
  creditDungeonLvl,
  crystalDungeonLvl,
  totalDays,
  totalStaminaFromCapsules,
}) => {
  const { t } = useTranslation();
  const hasExp = remaining.exp > 0;
  const hasCredits = remaining.credits > 0;
  const hasCrystals =
    remaining.crystals &&
    (remaining.crystals.N > 0 ||
      remaining.crystals.R > 0 ||
      remaining.crystals.SR > 0);

  if (!hasExp && !hasCredits && !hasCrystals) return null;

  return (
    <div className={styles.farmingSection}>
      <h4>{t("FarmGoalTracker.titleFarmingSection")}</h4>
      <div className={styles.farmingList}>
        <div className={styles.farmingDungeons}>
          {hasExp && (
            <div className={styles.farmingCard}>
              <div className={styles.farmingItem}>
                {goal.type === "memory"
                  ? "EXP (Bottles):"
                  : "EXP (Core Energy):"}
              </div>
              <img
                src={getImageUrl(getDungeonIcon(goal))}
                alt=""
                className={styles.itemIcon}
              />
              <span className={styles.farmingItem}>(Lvl {expDungeonLvl})</span>
              <span className={styles.farmingItem}>
                {expFarming.runs} {t("FarmGoalTracker.runs")}
              </span>
              <span className={styles.farmingValue}>
                {expFarming.stamina} stamina
              </span>
            </div>
          )}
          {hasCrystals && crystalsFarming && (
            <div className={styles.farmingCard}>
              <div className={styles.farmingItem}>Crystals:</div>
              <img
                src={getImageUrl(getDungeonIcon(goal, goal.crystalColor))}
                alt=""
                className={styles.itemIcon}
              />
              <span className={styles.farmingItem}>
                (Lvl {crystalDungeonLvl})
              </span>
              <span className={styles.farmingItem}>
                {crystalsFarming.runs} {t("FarmGoalTracker.runs")}
              </span>
              <span className={styles.farmingValue}>
                {crystalsFarming.stamina} stamina
              </span>
            </div>
          )}
          {hasCredits && (
            <div className={styles.farmingCard}>
              <div className={styles.farmingItem}>Credits:</div>
              <img
                src={getImageUrl("../assets/icons/beanie.png")}
                alt=""
                className={styles.itemIcon}
              />
              <span className={styles.farmingItem}>
                (Lvl {creditDungeonLvl})
              </span>
              <span className={styles.farmingItem}>
                {creditsFarming.runs} {t("FarmGoalTracker.runs")}
              </span>
              <span className={styles.farmingValue}>
                {creditsFarming.stamina} stamina
              </span>
            </div>
          )}
        </div>

        <div className={styles.farmingRow}>
          ⏱️ {t("FarmGoalTracker.estimated")}:{" "}
          <strong>~{t("FarmGoalTracker.days", { count: totalDays })}</strong> (
          {t("FarmGoalTracker.basedOn")}{" "}
          {t("FarmGoalTracker.staminaPerDay", { count: DAILY_STAMINA })}
          {totalStaminaFromCapsules > 0 && (
            <>
              {" "}
              {t("FarmGoalTracker.fromCapsules", {
                count: totalStaminaFromCapsules,
              })}
            </>
          )}
          )
        </div>
      </div>
    </div>
  );
};

export default GoalFarmingPlan;
