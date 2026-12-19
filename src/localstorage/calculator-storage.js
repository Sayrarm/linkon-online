import { KEYS } from "@localstorage";

// ===== FARM GOALS =====
export const getFarmGoals = () => {
  try {
    const data = localStorage.getItem(KEYS.CALC_RESULT);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveFarmGoals = (goals) => {
  try {
    localStorage.setItem(KEYS.CALC_RESULT, JSON.stringify(goals));
    return true;
  } catch (error) {
    console.error("Ошибка сохранения farm_goals:", error);
    return false;
  }
};

export const addFarmGoal = (goal) => {
  const goals = getFarmGoals();
  goals.push(goal);
  saveFarmGoals(goals);
  return goals;
};

export const completeFarmGoal = (goalId) => {
  const goals = getFarmGoals();
  const newGoals = goals.filter((goal) => goal.id !== goalId);
  saveFarmGoals(newGoals);
  return newGoals;
};

export const deleteFarmGoal = (goalId) => {
  const goals = getFarmGoals();
  const newGoals = goals.filter((goal) => goal.id !== goalId);
  saveFarmGoals(newGoals);
  return newGoals;
};

// ===== USE REPLACEABLE MAP =====
export const getUseReplaceableMap = () => {
  try {
    const data = localStorage.getItem(KEYS.USE_REPLACEABLE_MAP);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const setUseReplaceable = (goalId, value) => {
  try {
    const map = getUseReplaceableMap();
    map[goalId] = value;
    localStorage.setItem(KEYS.USE_REPLACEABLE_MAP, JSON.stringify(map));
    return map;
  } catch (error) {
    console.error("Ошибка сохранения use_replaceable_map:", error);
    return getUseReplaceableMap();
  }
};
