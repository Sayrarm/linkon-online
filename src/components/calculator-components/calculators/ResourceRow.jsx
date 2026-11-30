import styles from "./Calculator.module.css";

export function ResourceRow({ label, children }) {
  return (
    <div className={styles.resultRow}>
      <span className={styles.resultLabel}>{label}</span>
      <span>{children}</span>
    </div>
  );
}
