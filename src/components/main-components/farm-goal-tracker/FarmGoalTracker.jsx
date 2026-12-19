import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./FarmGoalTracker.module.css";
import { useFarmGoals } from "@hooks";
import { ModalWindowProtocore } from "@components";
import AsideReplaceableResources from "./AsideReplaceableResources.jsx";
import GoalDescription from "./GoalDescription.jsx";
import GoalResources from "./GoalResources.jsx";
import GoalFarmingPlan from "./GoalFarmingPlan.jsx";
import {
  useGoalActions,
  DAILY_STAMINA,
  DEFAULT_DUNGEON_LEVELS,
  getTotalStaminaFromCapsules,
  calculateExpFarmingMemory,
  calculateExpFarmingProtocore,
  calculateCreditsFarming,
  calculateCrystalsFarming,
  calculateRemaining,
  calculateReplaceable,
  crystalDungeonData,
} from "@data";
import {
  getUseReplaceableMap,
  setUseReplaceable as persistUseReplaceable,
} from "@localstorage";
import { useReplaceableResources } from "@hooks";
import { useTranslation } from "react-i18next";

function FarmGoalTracker() {
  const { t } = useTranslation();
  const {
    goals,
    userResources,
    loading,
    completeGoal,
    deleteGoal,
    getCrystalCount,
    getHeartCount,
  } = useFarmGoals();

  const { protocoreModalRef, handleComplete, handleProtocoreUpdate } =
    useGoalActions(completeGoal);

  const [useReplaceableMap, setUseReplaceableMap] =
    useState(getUseReplaceableMap);
  const toggleReplaceable = (goalId) => {
    const next = !useReplaceableMap[goalId];
    persistUseReplaceable(goalId, next);
    setUseReplaceableMap({ ...useReplaceableMap, [goalId]: next });
  };

  const { heartsandState, crystalBoxesState } = useReplaceableResources();

  const totalCapsulesStamina = getTotalStaminaFromCapsules(
    userResources.capsules,
  );

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.noGoals}>{t("FarmGoalTracker.loading")}</div>
      </div>
    );
  }

  if (goals.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.noGoals}>
          <p>{t("FarmGoalTracker.titleNoGoals")}</p>
          <p>{t("FarmGoalTracker.textNoGoals")}</p>
          <p className={styles.linkContainer}>
            <Link className={styles.link} to="calculator/protocore-calculator">
              {t("FarmGoalTracker.titleProtocoreCalc")}
            </Link>
            <Link className={styles.link} to="calculator/memory-calculator">
              {t("FarmGoalTracker.titleMemoryCalc")}
            </Link>
          </p>
          <p>{t("FarmGoalTracker.textNoGoalsSpecific")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.goalsList}>
        {goals.map((goal) => {
          const useRep = !!useReplaceableMap[goal.id];
          const baseRemaining = calculateRemaining(
            goal,
            userResources,
            getCrystalCount,
            getHeartCount,
          );
          const replaceable = useRep
            ? calculateReplaceable(
                goal,
                baseRemaining,
                heartsandState,
                crystalBoxesState,
                crystalDungeonData,
              )
            : null;
          const remaining = useRep
            ? calculateRemaining(
                goal,
                userResources,
                getCrystalCount,
                getHeartCount,
                replaceable,
              )
            : baseRemaining;

          const expDungeonLvl =
            goal.expDungeonLevel ||
            (goal.type === "memory"
              ? DEFAULT_DUNGEON_LEVELS.memoryExp
              : DEFAULT_DUNGEON_LEVELS.protocoreExp);
          const creditDungeonLvl =
            goal.creditDungeonLevel || DEFAULT_DUNGEON_LEVELS.credits;
          const crystalDungeonLvl =
            goal.crystalDungeonLevel || DEFAULT_DUNGEON_LEVELS.crystals;

          const expFarming =
            goal.type === "memory"
              ? calculateExpFarmingMemory(remaining.exp, expDungeonLvl)
              : calculateExpFarmingProtocore(remaining.exp, expDungeonLvl);
          const creditsFarming = calculateCreditsFarming(
            remaining.credits,
            creditDungeonLvl,
            goal.type === "protocore",
          );
          const crystalsFarming = remaining.crystals
            ? calculateCrystalsFarming(remaining.crystals, crystalDungeonLvl)
            : null;

          let totalStamina = 0;
          if (remaining.exp > 0) totalStamina += expFarming.stamina;
          if (remaining.credits > 0) totalStamina += creditsFarming.stamina;
          if (remaining.crystals && crystalsFarming) {
            const c = remaining.crystals;
            if (c.N > 0 || c.R > 0 || c.SR > 0)
              totalStamina += crystalsFarming.stamina;
          }
          const totalDays = Math.ceil(
            Math.max(0, totalStamina - totalCapsulesStamina) / DAILY_STAMINA,
          );

          return (
            <div key={goal.id} className={styles.goalCard}>
              <div className={styles.goalHeader}>
                <h3 className={styles.goalTitle}>
                  <GoalDescription goal={goal} />
                </h3>
                <div className={styles.goalActions}>
                  <button
                    className={styles.completeButton}
                    onClick={() => handleComplete(goal)}
                  >
                    {t("FarmGoalTracker.completeButton")}
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => deleteGoal(goal.id)}
                  >
                    {t("FarmGoalTracker.deleteButton")}
                  </button>
                </div>
              </div>

              <div className={styles.goalContent}>
                <GoalResources goal={goal} remaining={remaining} />
                <div className={styles.linkRow}>
                  <button
                    className={styles.replaceableButton}
                    onClick={() => toggleReplaceable(goal.id)}
                  >
                    {useRep
                      ? t("FarmGoalTracker.useReplaceableOn")
                      : t("FarmGoalTracker.useReplaceableOff")}
                  </button>
                  <Link
                    className={styles.linktoResources}
                    to="/my-account/inventory"
                  >
                    {t("FarmGoalTracker.linktoResources")}
                  </Link>
                </div>
                <div className={styles.asideResources}>
                  <AsideReplaceableResources
                    goal={goal}
                    remaining={baseRemaining}
                    replaceable={replaceable}
                    heartsandExchange={undefined}
                  />
                </div>

                <GoalFarmingPlan
                  goal={goal}
                  remaining={remaining}
                  expFarming={expFarming}
                  creditsFarming={creditsFarming}
                  crystalsFarming={crystalsFarming}
                  expDungeonLvl={expDungeonLvl}
                  creditDungeonLvl={creditDungeonLvl}
                  crystalDungeonLvl={crystalDungeonLvl}
                  totalDays={totalDays}
                  totalStaminaFromCapsules={totalCapsulesStamina}
                />

                {remaining.exp === 0 &&
                  remaining.credits === 0 &&
                  (!remaining.crystals ||
                    (remaining.crystals.N === 0 &&
                      remaining.crystals.R === 0 &&
                      remaining.crystals.SR === 0)) && (
                    <div className={styles.enoughResources}>
                      {t("FarmGoalTracker.enough")}
                    </div>
                  )}
              </div>
            </div>
          );
        })}
      </div>

      <ModalWindowProtocore
        ref={protocoreModalRef}
        title={t("FarmGoalTracker.titleEditProtocore")}
        onUpdate={handleProtocoreUpdate}
      />
    </div>
  );
}

export default FarmGoalTracker;
