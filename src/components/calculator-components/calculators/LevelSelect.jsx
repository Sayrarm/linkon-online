import styles from "./Calculator.module.css";

export function LevelSelect({ id, label, value, onChange, children }) {
  return (
    <div className={styles.formGroup}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles.select}
      >
        {children}
      </select>
    </div>
  );
}
