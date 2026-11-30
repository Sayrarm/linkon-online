import styles from "./MyResources.module.css";

export function SectionCommon({ title, total, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2>{title}</h2>
        {total != null && <div className={styles.totalExp}>{total}</div>}
      </div>
      {children}
    </div>
  );
}
