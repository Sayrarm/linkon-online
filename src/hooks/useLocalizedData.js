import { useTranslation } from "react-i18next";
import { compDataEn } from "../data/companion-battle-data/comp-data-en.js";
import { compDataRu } from "../data/companion-battle-data/comp-data-ru.js";
import { glossaryEn } from "../data/companion-battle-data/glossary-en.js";
import { glossaryRu } from "../data/companion-battle-data/glossary-ru.js";

import {
  compDataShowcaseSpecific,
  compDataShowcaseDefault5star,
  compDataShowcaseDefault4star,
  weaponDataShowcaseSpecific,
} from "../data/calculator-data/showcase-data/comp-data-showcase.js";

import {
  compDataShowcaseSpecificRu,
  compDataShowcaseDefault5starRu,
  compDataShowcaseDefault4starRu,
  weaponDataShowcaseSpecificRu,
} from "../data/calculator-data/showcase-data/comp-data-showcase-ru.js";

const dataByLang = {
  en: {
    compData: compDataEn,
    glossary: glossaryEn,
    showcaseSpecific: compDataShowcaseSpecific,
    showcaseDefault5star: compDataShowcaseDefault5star,
    showcaseDefault4star: compDataShowcaseDefault4star,
    weaponShowcaseSpecific: weaponDataShowcaseSpecific,
  },
  ru: {
    compData: compDataRu,
    glossary: glossaryRu,
    showcaseSpecific: compDataShowcaseSpecificRu,
    showcaseDefault5star: compDataShowcaseDefault5starRu,
    showcaseDefault4star: compDataShowcaseDefault4starRu,
    weaponShowcaseSpecific: weaponDataShowcaseSpecificRu,
  },
};

const normalizeLang = (lang) => (lang || "en").split("-")[0].toLowerCase();

export function useCompanionData() {
  const { i18n } = useTranslation();
  const lang = normalizeLang(i18n.language);
  return dataByLang[lang] ?? dataByLang.en;
}
