import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import { diamond, wish, getWishExchange } from "@data";
import { SectionCommon } from "./SectionCommon.jsx";
import { ResourceItemRow } from "./ResourceItemRow.jsx";
import { ExchangeCard } from "./ExchangeCard";
import { ExchangeSection } from "./ExchangeSection";

export function DiamondsSection({ value, onChange }) {
  const { t } = useTranslation();
  const exchange = getWishExchange(value);
  const { standard, limited, rerun } = exchange.wishes;
  const hasWishes = standard > 0 || limited > 0 || rerun > 0;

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
          {standard > 0 && (
            <ExchangeCard
              label="Empyrean Wish"
              img={wish[0].img}
              value={standard}
            />
          )}
          {t("resources.or")}
          {rerun > 0 && (
            <ExchangeCard label="Time Wish" img={wish[2].img} value={rerun} />
          )}
          {t("resources.or")}
          {limited > 0 && (
            <ExchangeCard
              label="Deepspace Wish"
              img={wish[1].img}
              value={limited}
            />
          )}
        </ExchangeSection>
      )}
    </SectionCommon>
  );
}
