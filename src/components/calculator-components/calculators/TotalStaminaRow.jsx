import styles from "./Calculator.module.css";
import { ResourceRow } from "./ResourceRow";
import { useTranslation } from "react-i18next";

export function TotalStaminaRow({
  value,
  totalKey = "Calculator.totalStamina",
}) {
  const { t } = useTranslation();
  return (
    <ResourceRow label={t(totalKey)}>
      <span className={styles.totalStamina}>{value} stamina</span>
    </ResourceRow>
  );
}
