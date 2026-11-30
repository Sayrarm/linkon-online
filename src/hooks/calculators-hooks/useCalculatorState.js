import { useRef, useState } from "react";

export function useCalculatorState() {
  const [hasCalculated, setHasCalculated] = useState(false);
  const [result, setResult] = useState(null);
  const modalRef = useRef();

  // Сброс результата при любом изменении входа
  const reset = () => {
    setHasCalculated(false);
    setResult(null);
  };

  const showResult = (data) => {
    setResult(data);
    setHasCalculated(true);
  };

  const showModal = () => {
    modalRef.current?.showModal();
  };

  return { hasCalculated, result, modalRef, reset, showResult, showModal };
}
