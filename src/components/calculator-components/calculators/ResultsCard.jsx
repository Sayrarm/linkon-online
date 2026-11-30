import styles from "./Calculator.module.css";

export function ResultsCard({ title, upgradeLabel, children }) {
  return (
    <div className={styles.results}>
      <h2>{title}</h2>
      <div className={styles.resultCard}>
        {upgradeLabel && (
          <div className={styles.resultRowUpgrade}>
            <span className={styles.resultLabel}>{upgradeLabel.label}</span>
            <span>{upgradeLabel.value}</span>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
