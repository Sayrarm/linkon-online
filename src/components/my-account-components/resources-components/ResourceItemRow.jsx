import styles from "./MyResources.module.css";
import { getImageUrl, useNumberInput } from "@hooks";

export function ResourceItemRow({
  id,
  img,
  name,
  value,
  onChange,
  bonusText,
  label,
}) {
  const inputProps = useNumberInput(onChange);

  const handleClear = () => {
    onChange(0); // или onChange("") — зависит от того, что ожидает useNumberInput/updateCount
  };

  const showClear = value != null && value !== "" && Number(value) !== 0;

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
        <div className={styles.inputWrapper}>
          <input
            id={`input-${id}`}
            name="item"
            type="number"
            min="0"
            value={value ?? ""}
            className={styles.itemInput}
            {...inputProps}
          />
          {showClear && (
            <button
              type="button"
              className={styles.clearInputButton}
              onClick={handleClear}
              aria-label="Clear"
              title="Clear"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
