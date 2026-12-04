import { useTranslation } from "react-i18next";
import { compDataEn } from "../data/companion-battle-data/comp-data-en.js";
import { compDataRu } from "../data/companion-battle-data/comp-data-ru.js";
import { glossaryEn } from "../data/companion-battle-data/glossary-en.js";
import { glossaryRu } from "../data/companion-battle-data/glossary-ru.js";

const dataByLang = {
  en: { compData: compDataEn, glossary: glossaryEn },
  ru: { compData: compDataRu, glossary: glossaryRu },
};

export function useCompanionData() {
  const { i18n } = useTranslation();
  return dataByLang[i18n.language] ?? dataByLang.en;
}
