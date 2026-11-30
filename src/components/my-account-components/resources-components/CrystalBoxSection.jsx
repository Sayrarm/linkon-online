import { useTranslation } from "react-i18next";
import { crystalBox, getCrystalBoxExchange } from "@data";
import { ResourceSection } from "./ResourceSection";
import { ExchangeCard } from "./ExchangeCard";
import { ExchangeSection } from "./ExchangeSection";

export function CrystalBoxSection({ state, setState, updateCount }) {
  const { t } = useTranslation();
  const hasBoxes = (state["box_general"] || 0) > 0;

  return (
    <ResourceSection
      title="Ascension Crystal Box"
      items={crystalBox}
      state={state}
      setState={setState}
      updateCount={updateCount}
    >
      {hasBoxes && (
        <ExchangeSection
          withContent
          title={`Ascension Crystal Box: General ${t("resources.exchange")}`}
          note={t("resources.crystalExchange")}
        >
          {(() => {
            const exchange = getCrystalBoxExchange(state);
            return (
              <>
                <ExchangeCard
                  label="Crystal"
                  img="../assets/icons/gray-n.png"
                  value={`N: ${exchange.toN}`}
                />
                {t("resources.or")}
                <ExchangeCard
                  label="Crystal"
                  img="../assets/icons/gray-r.png"
                  value={`R: ${exchange.toR}`}
                />
                {t("resources.or")}
                <ExchangeCard
                  label="Crystal"
                  img="../assets/icons/gray-sr.png"
                  value={`SR: ${exchange.toSR}`}
                />
              </>
            );
          })()}
        </ExchangeSection>
      )}
    </ResourceSection>
  );
}
