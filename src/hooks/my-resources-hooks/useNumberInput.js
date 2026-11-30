import { useCallback } from "react";

/**
 * Возвращает пропсы для <input type="number"> с поведением:
 * - при фокусе на "0" поле очищается
 * - на blur пустое значение превращается в 0
 * - onChange прокидывается наружу
 */
export function useNumberInput(onChange, { min = 0 } = {}) {
  const handleFocus = useCallback((e) => {
    if (e.target.value === "0") e.target.value = "";
  }, []);

  const handleChange = useCallback(
    (e) => {
      const raw = e.target.value;
      if (raw === "" || Number(raw) >= min) onChange(raw);
    },
    [onChange, min],
  );

  const handleBlur = useCallback(
    (e) => {
      if (e.target.value === "" || e.target.value === "0") {
        onChange(String(min));
      } else {
        onChange(String(Number(e.target.value)));
      }
    },
    [onChange, min],
  );

  return { onFocus: handleFocus, onChange: handleChange, onBlur: handleBlur };
}
