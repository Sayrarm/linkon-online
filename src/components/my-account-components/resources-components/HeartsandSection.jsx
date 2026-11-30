import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import { heartSand, bottles, credits, getHeartsandExchange } from "@data";
import { ResourceSection } from "./ResourceSection";
import { ExchangeCard } from "./ExchangeCard";
import { ExchangeSection } from "./ExchangeSection";

const bottleImgById = Object.fromEntries(bottles.map((b) => [b.id, b.img]));
const creditsImg = credits[0]?.img;

export function HeartsandSection({ state, setState, updateCount }) {
  const { t } = useTranslation();
  const exchange = getHeartsandExchange(state);
  const hasBottles = exchange.bottles.hasAny;
  const hasCredits = exchange.credits.total > 0;
  const showExchange = hasBottles || hasCredits;

  return (
    <ResourceSection
      title="Memory Heartsand"
      items={heartSand}
      state={state}
      setState={setState}
      updateCount={updateCount}
    >
      {showExchange && (
        <ExchangeSection
          title={`Memory Heartsand ${t("resources.exchange")}`}
          note={
            <>
              {t("resources.memoryExchange1")}
              <br />
              {t("resources.memoryExchange2")}
            </>
          }
        >
          {hasBottles && (
            <div className={styles.exchangeGridBottles}>
              {exchange.bottles.R > 0 && (
                <ExchangeCard
                  label="Bottle of Wishes"
                  img={bottleImgById["bottle_r"]}
                  value={`R: ${exchange.bottles.R}`}
                />
              )}
              {exchange.bottles.SR > 0 && (
                <ExchangeCard
                  label="Bottle of Wishes"
                  img={bottleImgById["bottle_sr"]}
                  value={`SR: ${exchange.bottles.SR}`}
                />
              )}
              {exchange.bottles.SSR > 0 && (
                <ExchangeCard
                  label="Bottle of Wishes"
                  img={bottleImgById["bottle_ssr"]}
                  value={`SSR: ${exchange.bottles.SSR}`}
                />
              )}
            </div>
          )}
          {t("resources.or")}
          {hasCredits && (
            <div className={styles.exchangeValue}>
              <ExchangeCard
                label="Credits"
                img={creditsImg}
                value={exchange.credits.total.toLocaleString()}
              />
            </div>
          )}
        </ExchangeSection>
      )}
    </ResourceSection>
  );
}