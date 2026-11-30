import { useState } from "react";
import styles from "./Calculator.module.css";
import { getImageUrl, useCalculatorState } from "@hooks";
import {
  rarityLevels,
  expDungeonData,
  crystalDungeonData,
  getExpNeeded,
  getUpgradeResources,
  getExpDungeonRuns,
  getCrystalDungeonRuns,
  getCrystalDungeonByColor,
  getStaminaCost,
  crystalTypesDungeons,
  creditDungeonData,
  getCreditDungeonRuns,
  crystalColors,
  getHeartInfo,
} from "@data";
import { addFarmGoal } from "@localstorage";
import { useTranslation } from "react-i18next";

import { LevelSelect } from "./LevelSelect";
import { DungeonSelect } from "./DungeonSelect";
import { ResultsCard } from "./ResultsCard";
import { DungeonResultBlock } from "./DungeonResultBlock";
import { ResourceRow } from "./ResourceRow";
import { TotalStaminaRow } from "./TotalStaminaRow";
import { AddToFarmButton } from "./AddToFarmButton";

// Создаём полный список уровней один раз на модуле
const allLevels = [];
for (let i = 1; i <= 80; i++) {
  allLevels.push(String(i));
  if (i === 10) allLevels.push("Ascend 10+");
  else if (i === 20) allLevels.push("Ascend 20+");
  else if (i === 30) allLevels.push("Ascend 30+");
  else if (i === 40) allLevels.push("Ascend 40+");
  else if (i === 50) allLevels.push("Ascend 50+");
  else if (i === 60) allLevels.push("Ascend 60+");
  else if (i === 70) allLevels.push("Ascend 70+");
}
allLevels.push("Awaken 80");

const getDisplayLevel = (level) => {
  if (level.includes("Ascend")) return level;
  if (level === "Awaken 80") return "Awaken 80";
  return `${level} lvl`;
};

const getLevelNumber = (level) => {
  if (typeof level === "number") return level;
  const match = String(level).match(/\d+/);
  return match ? parseInt(match[0]) : 0;
};

function MemoryUpCalculator() {
  const [rarity, setRarity] = useState("5-star");
  const [currentLevel, setCurrentLevel] = useState("1");
  const [targetLevel, setTargetLevel] = useState("Awaken 80");
  const [expDungeonLevel, setExpDungeonLevel] = useState(9);
  const [crystalDungeonLevel, setCrystalDungeonLevel] = useState(9);
  const [creditDungeonLevel, setCreditDungeonLevel] = useState(9);
  const [selectedColor, setSelectedColor] = useState("Emerald");

  const { hasCalculated, result, modalRef, reset, showResult, showModal } =
    useCalculatorState();
  const { t } = useTranslation();

  const crystalDungeonType = getCrystalDungeonByColor(selectedColor);
  const crystalDungeonName =
    crystalTypesDungeons.find((d) => d.id === crystalDungeonType)?.name ||
    "Lemonette";

  const handleCalculate = () => {
    const currentIndex = allLevels.indexOf(String(currentLevel));
    const targetIndex = allLevels.indexOf(String(targetLevel));

    const expNeeded = getExpNeeded(
      rarity,
      getLevelNumber(currentLevel),
      getLevelNumber(targetLevel),
    );
    const resources = getUpgradeResources(
      rarity,
      allLevels,
      currentIndex,
      targetIndex,
    );

    const expRuns = getExpDungeonRuns(expNeeded, expDungeonLevel);
    const crystalRuns = getCrystalDungeonRuns(
      resources.crystals,
      crystalDungeonLevel,
    );
    const creditRuns = getCreditDungeonRuns(
      resources.credits,
      creditDungeonLevel,
    );

    const staminaForExp = getStaminaCost(expRuns);
    const staminaForCrystals = getStaminaCost(crystalRuns);
    const staminaForCredits = getStaminaCost(creditRuns);

    showResult({
      expNeeded,
      ...resources,
      expRuns,
      crystalRuns,
      creditRuns,
      staminaForExp,
      staminaForCrystals,
      staminaForCredits,
      totalStamina: staminaForExp + staminaForCrystals + staminaForCredits,
    });
  };

  const handleAddToFarm = () => {
    const goal = {
      id: Date.now(),
      type: "memory",
      rarity,
      currentLevel,
      targetLevel,
      neededExp: result.expNeeded,
      neededCrystalsN: result.crystals.N,
      neededCrystalsR: result.crystals.R,
      neededCrystalsSR: result.crystals.SR,
      crystalColor: selectedColor,
      neededCredits: result.credits,
      expDungeonLevel,
      creditDungeonLevel,
      crystalDungeonLevel,
      heart: result.heart || null,
      createdAt: new Date().toISOString(),
    };
    addFarmGoal(goal);
    showModal();
  };

  // Обёртка сброса + setter
  const changeAndReset = (setter) => (value) => {
    setter(value);
    reset();
  };

  const isInvalid =
    allLevels.indexOf(String(currentLevel)) >=
    allLevels.indexOf(String(targetLevel));
  const currentIndex = allLevels.indexOf(String(currentLevel));

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t("MemoryUpCalculator.titleContainer")}</h1>

      {/* Rarity */}
      <div className={styles.formGroup}>
        <div>{t("MemoryUpCalculator.rarity")}</div>
        <div className={styles.buttonGroup}>
          {Object.entries(rarityLevels).map(([key, value]) => (
            <button
              key={key}
              className={`${styles.typeButton} ${rarity === key ? styles.active : ""}`}
              onClick={() => changeAndReset(setRarity)(key)}
            >
              {value.name}
            </button>
          ))}
        </div>
      </div>

      {/* Current / Target level */}
      <div className={styles.row}>
        <LevelSelect
          id="current-lvl-select"
          label={t("MemoryUpCalculator.current")}
          value={currentLevel}
          onChange={changeAndReset(setCurrentLevel)}
        >
          {allLevels.map((level) =>
            level === "Awaken 80" ? null : (
              <option key={level} value={level}>
                {getDisplayLevel(level)}
              </option>
            ),
          )}
        </LevelSelect>

        <LevelSelect
          id="target-lvl-select"
          label={t("MemoryUpCalculator.target")}
          value={targetLevel}
          onChange={changeAndReset(setTargetLevel)}
        >
          {allLevels.map((level) => {
            if (allLevels.indexOf(String(level)) < currentIndex) return null;
            return (
              <option key={level} value={level}>
                {getDisplayLevel(level)}
              </option>
            );
          })}
        </LevelSelect>
      </div>

      {/* Crystal color */}
      <div className={styles.formGroup}>
        <div>{t("MemoryUpCalculator.crystalColor")}</div>
        <div className={styles.colorButtons}>
          {crystalColors.map((color) => (
            <button
              key={color.id}
              className={`${styles.colorButton} ${selectedColor === color.id ? styles.active : ""}`}
              onClick={() => changeAndReset(setSelectedColor)(color.id)}
            >
              <img
                src={getImageUrl(color.img)}
                alt={color.name}
                className={styles.colorIcon}
              />
              {color.name}
            </button>
          ))}
        </div>
      </div>

      {/* Hearbreaker dungeon */}
      <DungeonSelect
        id="bottle-lvl-select"
        label={t("MemoryUpCalculator.heartbreaker")}
        value={expDungeonLevel}
        onChange={changeAndReset((v) => setExpDungeonLevel(Number(v)))}
        data={expDungeonData}
        renderOption={(d) =>
          `Lvl ${d.level} (+${d.exp} EXP ${t("MemoryUpCalculator.perRun")})`
        }
      />

      {/* Crystals dungeon */}
      <DungeonSelect
        id="crystal-lvl-select"
        label={t("MemoryUpCalculator.crystals", { crystalDungeonName })}
        value={crystalDungeonLevel}
        onChange={changeAndReset((v) => setCrystalDungeonLevel(Number(v)))}
        data={crystalDungeonData}
        renderOption={(d) =>
          `Lvl ${d.level} (N:${d.crystals.N} R:${d.crystals.R || 0} SR:${d.crystals.SR || 0} ${t("MemoryUpCalculator.perRun")})`
        }
      />

      {/* Beanie dungeon */}
      <DungeonSelect
        id="credits-lvl-select"
        label={t("MemoryUpCalculator.beanie")}
        value={creditDungeonLevel}
        onChange={changeAndReset((v) => setCreditDungeonLevel(Number(v)))}
        data={creditDungeonData}
        renderOption={(d) =>
          `Lvl ${d.level} (+${d.credits.toLocaleString()} Credits ${t("MemoryUpCalculator.perRun")})`
        }
      />

      <button
        className={styles.calculateButton}
        onClick={handleCalculate}
        disabled={isInvalid}
      >
        {t("MemoryUpCalculator.calculateButton")}
      </button>

      {isInvalid && (
        <div className={styles.warning}>
          {t("MemoryUpCalculator.warningTarget")}
        </div>
      )}

      {hasCalculated && result && (
        <ResultsCard
          title={t("MemoryUpCalculator.results")}
          upgradeLabel={{
            label: t("MemoryUpCalculator.upgrade"),
            value: `${getDisplayLevel(currentLevel)} → ${getDisplayLevel(targetLevel)}`,
          }}
        >
          <DungeonResultBlock
            title="EXP:"
            amount={`${result.expNeeded.toLocaleString()} EXP`}
            runsLabel={t("MemoryUpCalculator.hearbreakerRuns")}
            runs={result.expRuns}
            level={expDungeonLevel}
            stamina={result.staminaForExp}
          />

          <DungeonResultBlock
            title="Crystals:"
            amount={
              <>
                N: {result.crystals.N}
                {result.crystals.R > 0 && ` | R: ${result.crystals.R}`}
                {result.crystals.SR > 0 && ` | SR: ${result.crystals.SR}`}
              </>
            }
            runsLabel={t("MemoryUpCalculator.crystalsRuns", {
              crystalDungeonName,
            })}
            runs={result.crystalRuns}
            level={crystalDungeonLevel}
            stamina={result.staminaForCrystals}
          />

          <DungeonResultBlock
            title="Credits:"
            amount={`${result.credits.toLocaleString()} credits`}
            runsLabel={t("MemoryUpCalculator.beanieRuns")}
            runs={result.creditRuns}
            level={creditDungeonLevel}
            stamina={result.staminaForCredits}
          />

          {result.heart &&
            (() => {
              const heartInfo = getHeartInfo(result.heart);
              if (!heartInfo) return null;
              return (
                <div className={styles.resultContainer}>
                  <ResourceRow label={t("MemoryUpCalculator.specialItem")}>
                    <div className={styles.heartContainer}>
                      <img
                        src={getImageUrl(heartInfo.img)}
                        alt={heartInfo.name}
                        className={styles.heartIcon}
                      />
                      <span className={styles.heartRequired}>
                        {heartInfo.name}
                      </span>{" "}
                      x1
                    </div>
                  </ResourceRow>
                </div>
              );
            })()}

          <TotalStaminaRow
            value={result.totalStamina}
            totalKey="MemoryUpCalculator.totalStamina"
          />
        </ResultsCard>
      )}

      {hasCalculated && result && (
        <AddToFarmButton
          onClick={handleAddToFarm}
          modalRef={modalRef}
          buttonText={t("MemoryUpCalculator.addButton")}
          alertText={t("MemoryUpCalculator.addGoalAlert")}
          mainButtonText={t("MemoryUpCalculator.mainButton")}
        />
      )}
    </div>
  );
}

export default MemoryUpCalculator;
