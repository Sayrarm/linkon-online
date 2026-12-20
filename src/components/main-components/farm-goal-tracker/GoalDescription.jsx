import { Card, ProtocoreBlock } from "@components";
import { getProtocoreById } from "@localstorage";
import { getImageUrl } from "@hooks";
import { useTranslation } from "react-i18next";
import { memoriesData, RARITY_MAP, PROTOCORE_TYPE_FALLBACK } from "@data";
import styles from "./FarmGoalTracker.module.css";

const GoalDescription = ({ goal }) => {
  const { t } = useTranslation();

  if (goal.isCardGoal) {
    const cardData = memoriesData.find(
      (c) => String(c.id) === String(goal.cardId),
    );
    if (!cardData) return <span>Unknown card</span>;
    return (
      <div className={styles.goalDescription}>
        <div className={styles.card}>
          <Card data={cardData} isSmall linkToCard />
        </div>
        <div className={styles.spanLVLMemorySpecific}>
          <span>
            Lvl {goal.currentLevel}
            {goal.currentAscended ? "+" : ""} →
          </span>{" "}
          <span>
            Lvl {goal.targetLevel}
            {goal.targetAscended ? "+" : ""}
          </span>
        </div>
      </div>
    );
  }

  if (goal.type === "memory") {
    return (
      <div className={styles.goalDescription}>
        <div className={styles.titleAndImg}>
          <span className={styles.mainStatTitle}>
            {RARITY_MAP[goal.rarity]} {t("FarmGoalTracker.mainStatTitleMemory")}
          </span>
        </div>
        <div className={styles.spanLVLMemory}>
          <span>Lvl {goal.currentLevel} →</span>{" "}
          <span>Lvl {goal.targetLevel}</span>
        </div>
      </div>
    );
  }

  if (goal.type === "protocore") {
    const protocore = goal.protocoreId
      ? getProtocoreById(goal.protocoreId)
      : null;

    if (!protocore) {
      const type = PROTOCORE_TYPE_FALLBACK[goal.protocoreType];
      return (
        <div className={styles.goalDescription}>
          <div className={styles.titleAndImg}>
            <img
              src={getImageUrl(type.icon)}
              alt={type.label}
              className={styles.protocoreIcon}
            />
            <div className={styles.protocoreName}>
              {type.label}
              <span className={styles.mainStatTitle}>{goal.mainStat}</span>
            </div>
          </div>
          <div className={styles.spanLVL}>
            Lvl {goal.currentLevel} → Lvl {goal.targetLevel}
          </div>
        </div>
      );
    }

    return (
      <div className={styles.goalDescription}>
        <div className={styles.protocorePreview}>
          <ProtocoreBlock
            protocore={protocore}
            hideChange
            hideDelete
            hideGoal
          />
        </div>
        <div className={styles.spanLVLProtocoreSpecific}>
          <span>Lvl {protocore.level} →</span>{" "}
          <span>Lvl {goal.targetLevel}</span>
        </div>
      </div>
    );
  }

  return <span>Unknown goal</span>;
};

export default GoalDescription;
