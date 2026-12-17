import styles from "./TablePairBonus.module.css";
import { useMemo } from "react";
import { useSolarPair } from "@hooks";
import { useTranslation } from "react-i18next";
import { TipText } from "@components";

function TablePairBonus({ selectedCompanion, solarCards }) {
  // Вся логика пары — из хука
  const { solarRank, matchingCompanion, hasAnySolarPair, defaultBuffs } =
    useSolarPair(solarCards);
  const { t } = useTranslation();

  const renderBuffText = (text) => {
    if (!text || text === "—") return text || "—";
    return <TipText text={text} />;
  };

  // Данные компаньона-пары (для колонки Companion Buffs)
  const companionData = matchingCompanion;

  // Совпадает ли выбранный компаньон с найденной парой
  const isCompanionMatching = useMemo(() => {
    if (!selectedCompanion?.companionName || !matchingCompanion) return false;
    return matchingCompanion.companionName === selectedCompanion.companionName;
  }, [selectedCompanion, matchingCompanion]);

  if (!hasAnySolarPair || !defaultBuffs) return null;

  return (
    <section className={styles.tablePairBonusContainer}>
      <table className={styles.statsTablePairBonus}>
        <thead>
          <tr>
            <th className={styles.titleTDMain}>
              {t("TablePairBonus.pairBonus")}
            </th>
            <th className={styles.titleTDMain}>
              {t("TablePairBonus.defaultBuffs")}
            </th>
            <th className={styles.titleTDMain}>
              {t("TablePairBonus.companionBuffs")}
            </th>
          </tr>
        </thead>
        <tbody>
          {/* Starring Effect - всегда показываем */}
          <tr>
            <th className={styles.titleTD}>
              {t("TablePairBonus.starringEffect")}
            </th>
            <td className={styles.titleTD}>
              {renderBuffText(defaultBuffs.eidolon0)}
            </td>
            <td>
              {renderBuffText(
                isCompanionMatching && companionData?.eidolon0
                  ? companionData.eidolon0
                  : "—",
              )}
            </td>
          </tr>

          {/* Duo Rank 1 - показываем если solarRank >= 1 */}
          {solarRank >= 1 && (
            <tr>
              <th className={styles.titleTD}>{t("TablePairBonus.duoRank1")}</th>
              <td className={styles.titleTD}>
                {renderBuffText(defaultBuffs.eidolon1)}
              </td>
              <td>
                {renderBuffText(
                  isCompanionMatching && companionData?.eidolon1
                    ? companionData.eidolon1
                    : "—",
                )}
              </td>
            </tr>
          )}

          {/* Duo Rank 2 - показываем если solarRank >= 2 */}
          {solarRank >= 2 && (
            <tr>
              <th className={styles.titleTD}>{t("TablePairBonus.duoRank2")}</th>
              <td className={styles.titleTD}>
                {renderBuffText(defaultBuffs.eidolon2)}
              </td>
              <td>
                {renderBuffText(
                  isCompanionMatching && companionData?.eidolon2
                    ? companionData.eidolon2
                    : "—",
                )}
              </td>
            </tr>
          )}

          {/* Duo Rank 3 - показываем если solarRank >= 3 */}
          {solarRank >= 3 && (
            <tr>
              <th className={styles.titleTD}>{t("TablePairBonus.duoRank3")}</th>
              <td className={styles.titleTD}>
                {renderBuffText(defaultBuffs.eidolon3)}
              </td>
              <td>
                {renderBuffText(
                  isCompanionMatching && companionData?.eidolon3
                    ? companionData.eidolon3
                    : "—",
                )}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

export default TablePairBonus;
