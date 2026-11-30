import { getImageUrl } from "@hooks";
import styles from "./MyResources.module.css";

export function ExchangeCard({ label, img, value }) {
  return (
    <div className={styles.exchangeCard}>
      <div className={styles.exchangeItem}>{label}</div>
      {img && (
        <img
          src={getImageUrl(img)}
          alt={label}
          className={styles.itemIconGray}
        />
      )}
      <div className={styles.exchangeValue}>{value}</div>
    </div>
  );
}
