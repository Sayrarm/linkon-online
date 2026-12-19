import { useEffect, useState } from "react";
import { KEYS } from "@localstorage";
import { getHeartsandExchange, getCrystalBoxExchange } from "@data";

export const useReplaceableResources = () => {
  const [heartsandState, setHeartsandState] = useState(() =>
    JSON.parse(localStorage.getItem(KEYS.INVENTORY_HEARTSAND) || "{}"),
  );
  const [crystalBoxesState, setCrystalBoxesState] = useState(() =>
    JSON.parse(localStorage.getItem(KEYS.INVENTORY_CRYSTAL_BOXES) || "{}"),
  );

  useEffect(() => {
    const update = () => {
      setHeartsandState(
        JSON.parse(localStorage.getItem(KEYS.INVENTORY_HEARTSAND) || "{}"),
      );
      setCrystalBoxesState(
        JSON.parse(localStorage.getItem(KEYS.INVENTORY_CRYSTAL_BOXES) || "{}"),
      );
    };

    const handleStorage = (e) => {
      if (
        e.key === KEYS.INVENTORY_HEARTSAND ||
        e.key === KEYS.INVENTORY_CRYSTAL_BOXES
      ) {
        update();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("resourcesUpdated", update);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("resourcesUpdated", update);
    };
  }, []);

  return {
    heartsandState,
    crystalBoxesState,
    heartsandExchange: getHeartsandExchange(heartsandState),
    crystalBoxExchange: getCrystalBoxExchange(crystalBoxesState),
  };
};
