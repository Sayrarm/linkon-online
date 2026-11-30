import styles from "./MyResources.module.css";
import { getImageUrl, useNumberInput } from "@hooks";

export function ResourceItemRow({
  id,
  img,
  name,
  value,
  onChange,
  bonusText, // опционально: "+5 EXP", "+60 stamina"
  label, // опционально: переопределить текст label (для кристаллов)
}) {
  const inputProps = useNumberInput(onChange);

  return (
    <div className={styles.itemRow}>
      <div className={styles.itemDiv}>
        {img && (
          <img src={getImageUrl(img)} alt={name} className={styles.itemIcon} />
        )}
        <label htmlFor={`input-${id}`} className={styles.itemName}>
          {label ?? name}
        </label>
      </div>
      <div className={styles.itemDiv}>
        {bonusText && <span className={styles.itemValue}>{bonusText}</span>}
        <input
          id={`input-${id}`}
          name="item"
          type="number"
          min="0"
          value={value ?? ""}
          className={styles.itemInput}
          {...inputProps}
        />
      </div>
    </div>
  );
}
