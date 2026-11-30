import { useRef } from "react";
import {
  saveCardLevel,
  saveCardAscend,
  getProtocoreById,
  updateProtocore,
  updateProtocoreInAllCards,
} from "@localstorage";
import { protocoreTypes } from "@data";

const getMainStatValue = (typeKey, level, statName) =>
  protocoreTypes[typeKey]?.mainStats.find((s) => s.name === statName)?.values[
    level
  ] ?? null;

export const useGoalActions = (completeGoal) => {
  const protocoreModalRef = useRef(null);
  const pendingProtocoreGoalIdRef = useRef(null);

  const handleComplete = (goal) => {
    if (goal.isCardGoal && goal.cardId) {
      saveCardLevel(goal.cardId, goal.targetLevel);
      saveCardAscend(goal.cardId, !!goal.targetAscended);
      window.dispatchEvent(
        new CustomEvent("cardGoalCompleted", {
          detail: {
            cardId: goal.cardId,
            targetLevel: goal.targetLevel,
            targetAscended: !!goal.targetAscended,
          },
        }),
      );
      completeGoal(goal.id);
      return;
    }

    if (goal.type === "protocore" && goal.protocoreId) {
      const protocore = getProtocoreById(goal.protocoreId);
      if (!protocore) {
        completeGoal(goal.id);
        return;
      }

      const newMainStatValue = getMainStatValue(
        protocore.type,
        goal.targetLevel,
        protocore.mainStat,
      );
      const updated = {
        ...protocore,
        level: goal.targetLevel,
        mainStatValue:
          newMainStatValue !== null
            ? newMainStatValue
            : protocore.mainStatValue,
      };
      updateProtocore(updated);
      updateProtocoreInAllCards(updated);
      window.dispatchEvent(new CustomEvent("protocoresUpdated"));
      protocoreModalRef.current?.showModal(updated);
      pendingProtocoreGoalIdRef.current = goal.id;
      return;
    }

    completeGoal(goal.id);
  };

  const handleProtocoreUpdate = (updatedProtocore) => {
    if (!updatedProtocore) return;
    updateProtocore(updatedProtocore);
    updateProtocoreInAllCards(updatedProtocore);
    window.dispatchEvent(new CustomEvent("protocoresUpdated"));
    if (pendingProtocoreGoalIdRef.current) {
      completeGoal(pendingProtocoreGoalIdRef.current);
      pendingProtocoreGoalIdRef.current = null;
    }
  };

  return { protocoreModalRef, handleComplete, handleProtocoreUpdate };
};
