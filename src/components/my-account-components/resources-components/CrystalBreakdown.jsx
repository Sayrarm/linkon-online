import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import { rarityLevels } from "@data";

function getSteps(rarity) {
  const ascend = rarity.ascend ?? {};
  const awaken = rarity.awaken ?? {};
  return [
    ...Object.entries(ascend).map(([name, data]) => ({ name, ...data })),
    ...Object.entries(awaken).map(([name, data]) => ({ name, ...data })),
  ];
}

function getFullCost(steps) {
  const total = { N: 0, R: 0, SR: 0 };
  for (const step of steps) {
    total.N += step.crystals?.N ?? 0;
    total.R += step.crystals?.R ?? 0;
    total.SR += step.crystals?.SR ?? 0;
  }
  return total;
}

function cardsFromResources(have, need) {
  let count = Infinity;
  for (const key of ["N", "R", "SR"]) {
    const n = need[key] ?? 0;
    if (n > 0) {
      count = Math.min(count, Math.floor((have[key] ?? 0) / n));
    }
  }
  return count === Infinity ? 0 : count;
}

function maxStepForResources(have, steps) {
  let used = { N: 0, R: 0, SR: 0 };
  let last = null;
  for (const step of steps) {
    const need = step.crystals ?? {};
    const next = {
      N: used.N + (need.N ?? 0),
      R: used.R + (need.R ?? 0),
      SR: used.SR + (need.SR ?? 0),
    };
    if (
      next.N <= (have.N ?? 0) &&
      next.R <= (have.R ?? 0) &&
      next.SR <= (have.SR ?? 0)
    ) {
      used = next;
      last = step.name;
    } else {
      break;
    }
  }
  return last;
}

export function CrystalBreakdown({ color, crystalsState }) {
  const { t } = useTranslation();
  const have = {
    N: Number(crystalsState?.[`${color}_crystal_n`] ?? 0),
    R: Number(crystalsState?.[`${color}_crystal_r`] ?? 0),
    SR: Number(crystalsState?.[`${color}_crystal_sr`] ?? 0),
  };

  const order = ["5-star", "4-star", "3-star"];
  const rows = [];

  for (const key of order) {
    const rarity = rarityLevels[key];
    if (!rarity) continue;
    const steps = getSteps(rarity);
    const fullCost = getFullCost(steps);
    const fullCards = cardsFromResources(have, fullCost);

    if (fullCards > 0) {
      const rem = {
        N: have.N - fullCards * fullCost.N,
        R: have.R - fullCards * fullCost.R,
        SR: have.SR - fullCards * fullCost.SR,
      };
      const extraStep = maxStepForResources(rem, steps);
      rows.push({ name: rarity.name, fullCards, extraStep });
      continue;
    }

    const step = maxStepForResources(have, steps);
    if (step) {
      rows.push({ name: rarity.name, fullCards: 0, extraStep: step });
    }
  }

  if (rows.length === 0) return null;

  return (
    <div className={styles.expBreakdown}>
      <div className={styles.expBreakdownTitle}>
        {t("resources.crystalBreakdownTitle")}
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
                <span className={styles.expHighlight}>Awaken 80</span>
              </>
            )}
            {row.fullCards > 0 && row.extraStep && " + "}
            {row.extraStep && (
              <>
                <span className={styles.expHighlight}>1</span>{" "}
                {t("resources.expBreakdownCards")}{" "}
                {t("resources.expBreakdownUntil")}{" "}
                <span className={styles.expHighlight}>{row.extraStep}</span>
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
