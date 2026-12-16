import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import { levelUpData, MAX_LEVEL } from "@data";

function getExpToLevel(level) {
  let sum = 0;
  for (let lvl = 1; lvl <= level; lvl++) {
    sum += levelUpData[lvl]?.exp ?? 0;
  }
  return sum;
}

function getMaxLevelForExp(exp) {
  let sum = 0;
  let level = 0;
  for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
    const need = levelUpData[lvl]?.exp ?? 0;
    if (sum + need > exp) break;
    sum += need;
    level = lvl;
  }
  return level;
}

function getProtocoreBreakdown(total) {
  if (!total || total <= 0) return null;

  const fullCost = getExpToLevel(MAX_LEVEL);
  const fullCards = fullCost > 0 ? Math.floor(total / fullCost) : 0;

  if (fullCards > 0) {
    const rem = total - fullCards * fullCost;
    const extraLevel = rem > 0 ? getMaxLevelForExp(rem) : 0;
    return {
      fullCards,
      extraLevel: extraLevel >= 1 ? extraLevel : null,
    };
  }

  const level = getMaxLevelForExp(total);
  if (level >= 1) {
    return {
      fullCards: 0,
      extraLevel: level,
    };
  }

  return null;
}

export function ProtocoreBreakdown({ total }) {
  const { t } = useTranslation();
  const row = getProtocoreBreakdown(total);
  if (!row) return null;

  return (
    <div className={styles.expBreakdown}>
      <div className={styles.expBreakdownTitle}>
        {t("resources.protocoreBreakdownTitle")}
      </div>
      <div className={styles.expBreakdownRow}>
        {row.fullCards > 0 && (
          <>
            SSR:
            <span className={styles.expHighlight}>{row.fullCards}</span>{" "}
            {t("resources.expBreakdownCards")}{" "}
            {t("resources.expBreakdownUntil")}{" "}
            <span className={styles.expHighlight}>{MAX_LEVEL}</span>{" "}
            {t("resources.expBreakdownLvl")}
          </>
        )}
        {row.fullCards > 0 && row.extraLevel && " + "}
        {row.extraLevel && (
          <>
            <span className={styles.expHighlight}>1</span>{" "}
            {t("resources.expBreakdownCards")}{" "}
            {t("resources.expBreakdownUntil")}{" "}
            <span className={styles.expHighlight}>{row.extraLevel}</span>{" "}
            {t("resources.expBreakdownLvl")}
          </>
        )}
      </div>
    </div>
  );
}
