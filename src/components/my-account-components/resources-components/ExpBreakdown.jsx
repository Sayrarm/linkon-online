import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import { rarityLevels } from "@data";

const MAX_LEVEL = 80;

function getExpToLevel(expRanges, level) {
  let sum = 0;
  for (let lvl = 2; lvl <= level; lvl++) {
    sum += expRanges[lvl] ?? 0;
  }
  return sum;
}

function getMaxLevelForExp(expRanges, exp) {
  let sum = 0;
  let level = 1;
  for (let lvl = 2; lvl <= MAX_LEVEL; lvl++) {
    const need = expRanges[lvl] ?? 0;
    if (sum + need > exp) break;
    sum += need;
    level = lvl;
  }
  return level;
}

function getExpBreakdown(total) {
  if (!total || total <= 0) return [];

  const order = ["5-star", "4-star", "3-star"];
  const result = [];

  for (const key of order) {
    const rarity = rarityLevels[key];
    if (!rarity) continue;

    const expRanges = rarity.expRanges;
    const fullCost = getExpToLevel(expRanges, MAX_LEVEL);
    const fullCards = fullCost > 0 ? Math.floor(total / fullCost) : 0;

    if (fullCards > 0) {
      const rem = total - fullCards * fullCost;
      const extraLevel = rem > 0 ? getMaxLevelForExp(expRanges, rem) : 1;
      result.push({
        name: rarity.name,
        fullCards,
        extraLevel: extraLevel >= 2 ? extraLevel : null,
      });
      continue;
    }

    const level = getMaxLevelForExp(expRanges, total);
    if (level >= 2) {
      result.push({
        name: rarity.name,
        fullCards: 0,
        extraLevel: level,
      });
    }
  }

  return result;
}

export function ExpBreakdown({ total }) {
  const { t } = useTranslation();
  const rows = getExpBreakdown(total);
  if (rows.length === 0) return null;

  return (
    <div className={styles.expBreakdown}>
      <div className={styles.expBreakdownTitle}>
        {t("resources.expBreakdownTitle")}
      </div>
      {rows.map((row, index) => (
        <div key={row.name}>
          <div className={styles.expBreakdownRow}>
            <span>{row.name}: </span>
            {row.fullCards > 0 && (
              <>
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
          {index < rows.length - 1 && (
            <div className={styles.expBreakdownOr}>{t("resources.or")}</div>
          )}
        </div>
      ))}
    </div>
  );
}
