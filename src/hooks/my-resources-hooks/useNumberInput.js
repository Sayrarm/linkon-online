import { useCallback } from "react";

/**
 * Пропсы для <input type="number">:
 * - при фокусе на "0" поле очищается
 * - пустая строка остаётся пустой (никаких "0" ни на change, ни на blur)
 * - принимаем только пустое или неотрицательное число
 */
export function useNumberInput(onChange) {
  const handleFocus = useCallback((e) => {
    if (e.target.value === "0") e.target.value = "";
  }, []);

  const handleChange = useCallback(
    (e) => {
      const raw = e.target.value;
      if (raw === "") {
        onChange("");
        return;
      }
      if (Number(raw) >= 0) onChange(raw);
    },
    [onChange],
  );

  const handleBlur = useCallback(
    (e) => {
      const raw = e.target.value;
      if (raw === "") {
        onChange(""); // пусто
      } else {
        onChange(String(Number(raw)));
      }
    },
    [onChange],
  );

  return { onFocus: handleFocus, onChange: handleChange, onBlur: handleBlur };
}
