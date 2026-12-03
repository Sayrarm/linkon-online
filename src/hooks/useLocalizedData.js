import { useTranslation } from "react-i18next";
import { compData } from "../data/companion-battle-data/comp-data-en.js";
import { compDataRu } from "../data/companion-battle-data/comp-data-ru.js";

const dataByLang = {
  en: compData,
  ru: compDataRu,
};

export function useCompanionData() {
  const { i18n } = useTranslation();
  return dataByLang[i18n.language] ?? compData;
}
