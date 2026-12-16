import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import { getImageUrl } from "@hooks";
import { diamond, wish, getWishExchange } from "@data";
import { SectionCommon } from "./SectionCommon.jsx";
import { ResourceItemRow } from "./ResourceItemRow.jsx";
import { ExchangeSection } from "./ExchangeSection";

export function DiamondsSection({ value, onChange }) {
  const { t } = useTranslation();
  const exchange = getWishExchange(value);
  const { standard, limited, rerun } = exchange.wishes;
  const hasWishes = standard > 0 || limited > 0 || rerun > 0; //вообще это осталось со старого показа разных желаний по отдельности, по идее везде одна и та же сумма

  return (
    <SectionCommon title="Diamonds">
      <div className={styles.itemsGrid}>
        {diamond.map((item) => (
          <ResourceItemRow
            key={item.id}
            id={item.id}
            img={item.img}
            name={item.name}
            value={value}
            onChange={onChange}
          />
        ))}
      </div>

      {hasWishes && (
        <ExchangeSection
          title={`Diamonds ${t("resources.exchange")}`}
          note={t("resources.diamondExchange")}
        >
          <div className={styles.exchangeCard}>
            <div className={styles.exchangeItem}>Wishes</div>
            <div className={styles.wishIcons}>
              <img
                src={getImageUrl(wish[1].img)}
                alt=""
                className={styles.itemIconGray}
              />
              <span>/</span>
              <img
                src={getImageUrl(wish[2].img)}
                alt=""
                className={styles.itemIconGray}
              />
              <span>/</span>
              <img
                src={getImageUrl(wish[0].img)}
                alt=""
                className={styles.itemIconGray}
              />
            </div>
            <div className={styles.exchangeValue}>
              {standard || rerun || limited}
            </div>
          </div>
        </ExchangeSection>
      )}
    </SectionCommon>
  );
}
