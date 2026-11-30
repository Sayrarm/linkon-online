import { getImageUrl } from "@hooks";
import { useTranslation } from "react-i18next";
import {
  credits,
  bottles,
  coreEnergy,
  getHeartInfo,
  crystalColors,
} from "@data";
import styles from "./FarmGoalTracker.module.css";

// Иконка цвета кристалла по имени
const getCrystalColorIcon = (colorName) => {
  if (!colorName) return null;
  const color = crystalColors.find(
    (c) => c.id.toLowerCase() === String(colorName).toLowerCase(),
  );
  return color ? color.img : null;
};

// Лейбл EXP с опциональной иконкой
const ExpLabel = ({ goal, showIcon = false }) => {
  const isMemory = goal.type === "memory";
  const source = isMemory ? bottles[3] : coreEnergy[3];

  return (
    <div className={styles.expRow}>
      {showIcon && (
        <img
          src={getImageUrl(source.img)}
          alt={isMemory ? "bottles" : "core energy"}
          className={styles.heartIconSmall}
        />
      )}
      {isMemory ? "EXP (Bottles):" : "EXP (Core Energy):"}
    </div>
  );
};

const GoalResources = ({ goal, remaining }) => {
  const { t } = useTranslation();

  // Флаги завершённости для блока "Remaining to Farm"
  const expCompleted = remaining.exp <= 0;
  const creditsCompleted = remaining.credits <= 0;

  let crystalsCompleted = true;
  if (remaining.crystals) {
    crystalsCompleted =
      remaining.crystals.N <= 0 &&
      remaining.crystals.R <= 0 &&
      remaining.crystals.SR <= 0;
  }

  // Есть ли вообще кристаллы в цели
  const hasCrystals =
    goal.type === "memory" &&
    (goal.neededCrystalsN > 0 ||
      goal.neededCrystalsR > 0 ||
      goal.neededCrystalsSR > 0);

  return (
    <>
      {/* ===== Resources Needed ===== */}
      <div className={styles.resourcesSection}>
        <h4>{t("FarmGoalTracker.resourcesNeeded")}</h4>
        <div className={styles.resourcesList}>
          {goal.neededExp > 0 && (
            <div className={styles.expRow}>
              <ExpLabel goal={goal} showIcon />
              {goal.neededExp.toLocaleString()}
            </div>
          )}

          {hasCrystals && (
            <div className={styles.crystalRow}>
              <img
                src={getImageUrl(getCrystalColorIcon(goal.crystalColor))}
                alt={goal.crystalColor}
                className={styles.crystalColorIcon}
              />
              {goal.crystalColor} Crystals:
              {goal.neededCrystalsN > 0 && ` N: ${goal.neededCrystalsN}`}
              {goal.neededCrystalsR > 0 && ` | R: ${goal.neededCrystalsR}`}
              {goal.neededCrystalsSR > 0 && ` | SR: ${goal.neededCrystalsSR}`}
            </div>
          )}

          {goal.type === "memory" &&
            goal.heart &&
            (() => {
              const heartInfo = getHeartInfo(goal.heart);
              if (!heartInfo) return null;
              return (
                <div className={styles.heartRow}>
                  <img
                    src={getImageUrl(heartInfo.img)}
                    alt={heartInfo.name}
                    className={styles.heartIconSmall}
                  />
                  {heartInfo.name} x1
                </div>
              );
            })()}

          {goal.neededCredits > 0 && (
            <div className={styles.creditRow}>
              <img
                src={getImageUrl(credits[0].img)}
                alt="Credits"
                className={styles.creditIconSmall}
              />
              Credits: {goal.neededCredits.toLocaleString()}
            </div>
          )}
        </div>
      </div>

      {/* ===== Remaining to Farm ===== */}
      <div className={styles.remainingSection}>
        <h4>{t("FarmGoalTracker.remainingToFarm")}</h4>
        <div className={styles.remainingList}>
          {goal.neededExp > 0 && (
            <div
              className={`${expCompleted ? styles.completed : styles.notCompleted} ${styles.expRow}`}
            >
              <ExpLabel goal={goal} showIcon />
              {remaining.exp.toLocaleString()}
            </div>
          )}

          {hasCrystals && (
            <div
              className={`${crystalsCompleted ? styles.completed : styles.notCompleted} ${styles.crystalRow}`}
            >
              <img
                src={getImageUrl(getCrystalColorIcon(goal.crystalColor))}
                alt={goal.crystalColor}
                className={styles.crystalColorIcon}
              />
              {goal.crystalColor} Crystals:
              {/* Показываем все типы кристаллов, даже если их 0 */}
              {` N: ${remaining.crystals?.N ?? 0}`}
              {` | R: ${remaining.crystals?.R ?? 0}`}
              {` | SR: ${remaining.crystals?.SR ?? 0}`}
            </div>
          )}

          {goal.type === "memory" &&
            goal.heart &&
            (() => {
              const heartInfo = getHeartInfo(goal.heart);
              if (!heartInfo) return null;
              const heartRemaining = remaining.heart ?? 1;
              const heartCompleted = heartRemaining <= 0;
              return (
                <div
                  className={`${heartCompleted ? styles.completed : styles.notCompleted} ${styles.heartRow}`}
                >
                  <img
                    src={getImageUrl(heartInfo.img)}
                    alt={heartInfo.name}
                    className={styles.heartIconSmall}
                  />
                  {heartInfo.name} x{heartRemaining}
                </div>
              );
            })()}

          {goal.neededCredits > 0 && (
            <div
              className={`${creditsCompleted ? styles.completed : styles.notCompleted} ${styles.creditRow}`}
            >
              <img
                src={getImageUrl(credits[0].img)}
                alt="Credits"
                className={styles.creditIconSmall}
              />
              Credits: {remaining.credits.toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default GoalResources;
