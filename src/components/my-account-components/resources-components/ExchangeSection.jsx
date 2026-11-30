import styles from "./MyResources.module.css";

export function ExchangeSection({ title, note, children, withContent }) {
  return (
    <div className={styles.exchangeSection}>
      <h3 className={styles.exchangeTitle}>{title}</h3>
      {withContent ? (
        <div className={styles.exchangeContent}>
          <div className={styles.exchangeGrid}>{children}</div>
        </div>
      ) : (
        <div className={styles.exchangeGrid}>{children}</div>
      )}
      {note && <div className={styles.exchangeNote}>{note}</div>}
    </div>
  );
}