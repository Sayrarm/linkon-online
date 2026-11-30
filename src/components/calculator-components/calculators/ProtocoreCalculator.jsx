import { useState } from "react";
import styles from "./Calculator.module.css";
import {
  protocoreTypes,
  getMainStatValue,
  getRequiredExp,
  getRequiredCredits,
  getRequiredDungeonRuns,
  getRequiredStamina,
  getSubstatUpgradeInfo,
  MAX_LEVEL,
  dungeonData,
  SUBSTAT_LEVELS,
  getCreditDungeonRuns,
  getStaminaForCredits,
  creditDungeonData,
} from "@data";
import { getImageUrl, useCalculatorState } from "@hooks";
import { addFarmGoal } from "@localstorage";
import { useTranslation } from "react-i18next";

import { LevelSelect } from "./LevelSelect";
import { DungeonSelect } from "./DungeonSelect";
import { ResultsCard } from "./ResultsCard";
import { DungeonResultBlock } from "./DungeonResultBlock";
import { TotalStaminaRow } from "./TotalStaminaRow";
import { AddToFarmButton } from "./AddToFarmButton";

const getFirstMainStat = (type) =>
  protocoreTypes[type]?.mainStats[0]?.name || "";

// Уровни протокора — статичны
const levelOptions = [...Array(MAX_LEVEL + 1)].map((_, i) => i);

function ProtocoreCalculator() {
  const [protocoreType, setProtocoreType] = useState("alpha");
  const [mainStat, setMainStat] = useState(getFirstMainStat("alpha"));
  const [currentLevel, setCurrentLevel] = useState(0);
  const [targetLevel, setTargetLevel] = useState(15);
  const [dungeonLevel, setDungeonLevel] = useState(10);
  const [creditDungeonLevel, setCreditDungeonLevel] = useState(9);

  const { hasCalculated, result, modalRef, reset, showResult, showModal } =
    useCalculatorState();
  const { t } = useTranslation();

  const availableStats = protocoreTypes[protocoreType]?.mainStats || [];

  const changeAndReset = (setter) => (value) => {
    setter(value);
    reset();
  };

  const handleTypeChange = (type) => {
    setProtocoreType(type);
    setMainStat(getFirstMainStat(type));
    reset();
  };

  const handleCalculate = () => {
    if (currentLevel >= targetLevel) return;

    const expNeeded = getRequiredExp(currentLevel, targetLevel);
    const creditsNeeded = getRequiredCredits(currentLevel, targetLevel);
    const currentStatValue = getMainStatValue(
      protocoreType,
      mainStat,
      currentLevel,
    );
    const targetStatValue = getMainStatValue(
      protocoreType,
      mainStat,
      targetLevel,
    );
    const substatUpgrades = getSubstatUpgradeInfo(currentLevel, targetLevel, t);

    const dungeonRuns = getRequiredDungeonRuns(expNeeded, dungeonLevel);
    const staminaNeeded = getRequiredStamina(expNeeded, dungeonLevel);
    const creditRuns = getCreditDungeonRuns(creditsNeeded, creditDungeonLevel);
    const staminaForCredits = getStaminaForCredits(
      creditsNeeded,
      creditDungeonLevel,
    );

    showResult({
      expNeeded,
      creditsNeeded,
      currentStatValue,
      targetStatValue,
      substatUpgrades,
      dungeonRuns,
      staminaNeeded,
      creditRuns,
      staminaForCredits,
    });
  };

  const substatLevelsReached = SUBSTAT_LEVELS.filter(
    (level) => level > currentLevel && level <= targetLevel,
  );

  const handleAddToFarm = () => {
    const goal = {
      id: Date.now(),
      type: "protocore",
      protocoreType,
      mainStat,
      currentLevel,
      targetLevel,
      neededExp: result.expNeeded,
      neededCredits: result.creditsNeeded,
      expDungeonLevel: dungeonLevel,
      creditDungeonLevel,
      neededCrystals: null,
      createdAt: new Date().toISOString(),
    };
    addFarmGoal(goal);
    showModal();
  };

  const isInvalid = currentLevel >= targetLevel;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        {t("ProtocoreCalculator.titleContainer")}
      </h1>

      {/* Type */}
      <div className={styles.formGroup}>
        <div>{t("ProtocoreCalculator.type")}</div>
        <div className={styles.buttonGroup}>
          {Object.entries(protocoreTypes).map(([key, value]) => (
            <button
              key={key}
              className={`${styles.typeButton} ${protocoreType === key ? styles.active : ""}`}
              onClick={() => handleTypeChange(key)}
            >
              <img
                src={getImageUrl(value.image)}
                alt={value.name}
                width={30}
                height={30}
              />
              {value.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main stat */}
      <LevelSelect
        id="main-stat-select"
        label={t("ProtocoreCalculator.mainStat")}
        value={mainStat}
        onChange={changeAndReset(setMainStat)}
      >
        {availableStats.map((stat, idx) => (
          <option key={idx} value={stat.name}>
            {stat.name}
          </option>
        ))}
      </LevelSelect>

      {/* Current / Target */}
      <div className={styles.row}>
        <LevelSelect
          id="current-lvl-select"
          label={t("ProtocoreCalculator.current")}
          value={currentLevel}
          onChange={changeAndReset((v) => setCurrentLevel(Number(v)))}
        >
          {levelOptions.map((i) => (
            <option key={i} value={i}>
              Lvl {i}
            </option>
          ))}
        </LevelSelect>

        <LevelSelect
          id="target-lvl-select"
          label={t("ProtocoreCalculator.target")}
          value={targetLevel}
          onChange={changeAndReset((v) => setTargetLevel(Number(v)))}
        >
          {levelOptions.map((i) => (
            <option key={i} value={i}>
              Lvl {i}
            </option>
          ))}
        </LevelSelect>
      </div>

      {/* Core hunt */}
      <DungeonSelect
        id="core-hunt-lvl-select"
        label={t("ProtocoreCalculator.coreHunt")}
        value={dungeonLevel}
        onChange={changeAndReset((v) => setDungeonLevel(Number(v)))}
        data={dungeonData}
        renderOption={(d) =>
          `Fusion Arena Lvl ${d.level} (+${d.exp} EXP ${t("ProtocoreCalculator.perRun")})`
        }
      />

      {/* Beanie */}
      <DungeonSelect
        id="credits-lvl-select"
        label={t("ProtocoreCalculator.beanie")}
        value={creditDungeonLevel}
        onChange={changeAndReset((v) => setCreditDungeonLevel(Number(v)))}
        data={creditDungeonData}
        renderOption={(d) =>
          `Lvl ${d.level} (+${d.credits.toLocaleString()} Credits ${t("ProtocoreCalculator.perRun")})`
        }
      />

      <button
        className={styles.calculateButton}
        onClick={handleCalculate}
        disabled={isInvalid}
      >
        {t("ProtocoreCalculator.calculateButton")}
      </button>

      {isInvalid && (
        <div className={styles.warning}>
          {t("ProtocoreCalculator.warningTarget")}
        </div>
      )}

      {hasCalculated && result && !isInvalid && (
        <ResultsCard
          title={t("ProtocoreCalculator.results")}
          upgradeLabel={{
            label: t("ProtocoreCalculator.statGrowth"),
            value: (
              <>
                {result.currentStatValue} → {result.targetStatValue}
                {typeof result.targetStatValue === "number" &&
                  typeof result.currentStatValue === "number" &&
                  ` (+${(result.targetStatValue - result.currentStatValue).toFixed(2)})`}
                {mainStat === "HP" || mainStat === "ATK" ? ` ${mainStat}` : "%"}
              </>
            ),
          }}
        >
          {/* Sub-stats */}
          {result.substatUpgrades.length > 0 && (
            <div className={styles.substatSection}>
              <div className={styles.substatTitle}>
                {t("ProtocoreCalculator.subStats")}
              </div>
              {result.substatUpgrades.map((upgrade, idx) => (
                <div key={idx} className={styles.substatRow}>
                  <span className={styles.substatIcon}>
                    {upgrade.type === "new" ? "✨" : "⬆️"}
                  </span>
                  <span>{upgrade.message}</span>
                </div>
              ))}
              <div className={styles.substatNote}>
                {t("ProtocoreCalculator.subStatsReached", {
                  substatLevelsReached: substatLevelsReached.length,
                })}
              </div>
            </div>
          )}

          <DungeonResultBlock
            title="EXP:"
            amount={`${result.expNeeded.toLocaleString()} EXP`}
            runsLabel={t("ProtocoreCalculator.coreHuntRuns")}
            runs={result.dungeonRuns}
            level={dungeonLevel}
            stamina={result.staminaNeeded}
          />

          <DungeonResultBlock
            title="Credits:"
            amount={`${result.creditsNeeded.toLocaleString()} credits`}
            runsLabel={t("ProtocoreCalculator.beanieRuns")}
            runs={result.creditRuns}
            level={creditDungeonLevel}
            stamina={result.staminaForCredits}
          />

          <TotalStaminaRow
            value={result.staminaNeeded + result.staminaForCredits}
            totalKey="ProtocoreCalculator.totalStamina"
          />
        </ResultsCard>
      )}

      {hasCalculated && result && !isInvalid && (
        <AddToFarmButton
          onClick={handleAddToFarm}
          modalRef={modalRef}
          buttonText={t("ProtocoreCalculator.addButton")}
          alertText={t("ProtocoreCalculator.addGoalAlert")}
          mainButtonText={t("ProtocoreCalculator.mainButton")}
        />
      )}
    </div>
  );
}

export default ProtocoreCalculator;
