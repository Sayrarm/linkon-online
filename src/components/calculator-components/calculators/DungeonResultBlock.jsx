import styles from "./Calculator.module.css";
import { ResourceRow } from "./ResourceRow";
import { useTranslation } from "react-i18next";

export function DungeonResultBlock({
  title, // "EXP:", "Crystals:", "Credits:"
  amount, // "1 234 EXP"
  runsLabel, // "Hearbreaker runs:"
  runs, // 12
  level, // 9
  stamina, // 120
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.resultContainer}>
      <ResourceRow label={title}>{amount}</ResourceRow>
      <ResourceRow label={runsLabel}>
        {runs} {t("CalculatorCommon.run")} (Lvl {level})
      </ResourceRow>
      <ResourceRow label="Stamina:">{stamina} stamina</ResourceRow>
    </div>
  );
}
