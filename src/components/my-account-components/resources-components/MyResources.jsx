import { useTranslation } from "react-i18next";
import styles from "./MyResources.module.css";
import {
  bottles,
  hearts,
  coreEnergy,
  capsules,
  wish,
  buildClearMessage,
  getWishExchange,
} from "@data";
import { useResources } from "@hooks";

import { SectionCommon } from "./SectionCommon";
import { ResourceItemRow } from "./ResourceItemRow";
import { ResourceSection } from "./ResourceSection";
import { CrystalSection } from "./CrystalSection";
import { CreditsSection } from "./CreditsSection";
import { DiamondsSection } from "./DiamondsSection";
import { CrystalBoxSection } from "./CrystalBoxSection";
import { HeartsandSection } from "./HeartsandSection";
import { ExpBreakdown } from "./ExpBreakdown";
import { ProtocoreBreakdown } from "./ProtocoreBreakdown";
import { useTotals } from "@hooks";

function MyResources() {
  const {
    bottles: bottlesState,
    heartsand: heartsandState,
    crystals: crystalsState,
    crystalBoxes: crystalBoxesState,
    hearts: heartsState,
    coreEnergy: coreEnergyState,
    credits: creditsState,
    selectedCrystalColor,
    setSelectedCrystalColor,
    diamonds: diamondsState,
    wish: wishState,
    capsules: capsulesState,
    setBottles,
    setHeartsand,
    setCrystals,
    setCrystalBoxes,
    setHearts,
    setCoreEnergy,
    setCredits,
    setDiamonds,
    setWish,
    setCapsules,
    updateCount,
    resetAll,
  } = useResources();
  const { t } = useTranslation();

  const totals = useTotals(
    bottles,
    bottlesState,
    coreEnergy,
    coreEnergyState,
    capsules,
    capsulesState,
  );

  const exchange = getWishExchange(diamondsState);
  const { standard, limited, rerun } = exchange.wishes;
  const wishBonusBase = standard || rerun || limited;

  const clearAllResources = () => {
    if (!window.confirm(buildClearMessage(t))) return;
    resetAll();
    window.dispatchEvent(new CustomEvent("resourcesUpdated"));
    alert(t("resources.alert"));
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t("resources.title")}</h1>

      <ResourceSection
        title="Bottles of Wishes"
        items={bottles}
        state={bottlesState}
        setState={setBottles}
        updateCount={updateCount}
        total={totals.bottlesExp}
        totalSuffix="EXP"
        showBonus
        valueSuffix="EXP"
        extraContent={<ExpBreakdown total={totals.bottlesExp} />}
      />

      <CrystalSection
        selectedColor={selectedCrystalColor}
        onColorChange={setSelectedCrystalColor}
        crystalsState={crystalsState}
        setCrystals={setCrystals}
      />

      <ResourceSection
        title="Core Energy"
        items={coreEnergy}
        state={coreEnergyState}
        setState={setCoreEnergy}
        updateCount={updateCount}
        total={totals.coreEnergyExp}
        totalSuffix="EXP"
        showBonus
        valueSuffix="EXP"
        extraContent={<ProtocoreBreakdown total={totals.coreEnergyExp} />}
      />

      <CreditsSection value={creditsState} onChange={setCredits} />

      <ResourceSection
        title="Awakening Hearts"
        items={hearts}
        state={heartsState}
        setState={setHearts}
        updateCount={updateCount}
      />

      <CrystalBoxSection
        state={crystalBoxesState}
        setState={setCrystalBoxes}
        updateCount={updateCount}
      />

      <HeartsandSection
        state={heartsandState}
        setState={setHeartsand}
        updateCount={updateCount}
      />

      <DiamondsSection value={diamondsState} onChange={setDiamonds} />

      <SectionCommon title="Wishes">
        <div className={styles.itemsGrid}>
          {wish.map((item) => {
            const userValue = Number(wishState?.[item.id] ?? 0);
            const bonus = wishBonusBase + userValue;
            return (
              <ResourceItemRow
                key={item.id}
                id={item.id}
                img={item.img}
                name={item.name}
                value={wishState?.[item.id]}
                onChange={(v) => updateCount(wishState, setWish, item.id, v)}
                bonusText={bonus > 0 ? `${bonus} =` : undefined}
              />
            );
          })}
        </div>
      </SectionCommon>

      <ResourceSection
        title="Energy Capsules"
        items={capsules}
        state={capsulesState}
        setState={setCapsules}
        updateCount={updateCount}
        total={totals.staminaExp}
        totalSuffix="stamina"
        showBonus
        valueSuffix="stamina"
      />

      <button className={styles.clearAllButton} onClick={clearAllResources}>
        🗑️ {t("resources.clearButton")}
      </button>
    </div>
  );
}

export default MyResources;
