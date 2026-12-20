import { useEffect, useState } from "react";
import styles from "./AsideReplacableResources.module.css";
import { getImageUrl } from "@hooks";
import { getHeartsandExchange, getCrystalBoxExchange } from "@data";
import { KEYS } from "@localstorage";
import { AsideList } from "@components";
import { useTranslation } from "react-i18next";

function AsideReplaceableResources({ goal, remaining, replaceable }) {
  const [heartsandExchange, setHeartsandExchange] = useState(null);
  const [crystalBoxExchange, setCrystalBoxExchange] = useState(null);
  const { t } = useTranslation();

  // Функция для обновления данных
  const updateData = () => {
    const heartsandState = JSON.parse(
      localStorage.getItem(KEYS.INVENTORY_HEARTSAND) || "{}",
    );
    const crystalBoxesState = JSON.parse(
      localStorage.getItem(KEYS.INVENTORY_CRYSTAL_BOXES) || "{}",
    );

    const heartsand = getHeartsandExchange(heartsandState);
    const crystalBox = getCrystalBoxExchange(crystalBoxesState);

    setHeartsandExchange(heartsand);
    setCrystalBoxExchange(crystalBox);
  };

  // Загружаем данные при монтировании
  useEffect(() => {
    updateData();
  }, []);

  // Слушаем изменения в localStorage
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (
        e.key === KEYS.INVENTORY_HEARTSAND ||
        e.key === KEYS.INVENTORY_CRYSTAL_BOXES
      ) {
        updateData();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    const handleCustomUpdate = () => updateData();
    window.addEventListener("resourcesUpdated", handleCustomUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("resourcesUpdated", handleCustomUpdate);
    };
  }, []);

  // Проверяем, осталось ли что-то фармить
  // Для memory нужны Bottles, для protocore - нет
  const needsBottles = goal.type === "memory" && remaining.exp > 0;
  const needsCredits = remaining.credits > 0;
  const needsCrystals =
    goal.type === "memory" && // <-- кристаллы только для memory
    remaining.crystals &&
    (remaining.crystals.N > 0 ||
      remaining.crystals.R > 0 ||
      remaining.crystals.SR > 0);

  // Проверяем, есть ли подходящие Heartsand для замены
  const hasRelevantHeartsand =
    (needsBottles && heartsandExchange?.bottles.hasAny) ||
    (needsCredits && heartsandExchange?.credits.total > 0);

  // Проверяем, есть ли подходящие Crystal Box для замены
  const hasRelevantCrystalBox = needsCrystals && crystalBoxExchange?.hasAny;


  // Формируем items для AsideList
  const asideItems = [];

  // Memory Heartsand - только если нужны Bottles или Credits
  // ===== HEARTSAND =====
  if (hasRelevantHeartsand && heartsandExchange) {
    const usage = replaceable?.heartsandUsage;

    // Если replaceable ещё не посчитан (кнопка выключена) —
    // показываем доступные бутылки/кредиты без распределения (как раньше).
    // Если посчитан — показываем, сколько heartsand каждого типа
    // идёт на bottles, а сколько на credits.

    const heartsandContent = (
      <div className={styles.replaceableItems}>
        {usage ? (
          // ===== С распределением =====
          <>
            {["R", "SR", "SSR"].map((type) => {
              const u = usage[type];
              const toBottles = u?.toBottles || 0;
              const toCredits = u?.toCredits || 0;
              if (toBottles === 0 && toCredits === 0) return null;
              return (
                <div key={type} className={styles.replaceableItems}>
                  {toBottles > 0 && (
                    <div className={styles.replaceableItem}>
                      <img
                        src={getImageUrl(
                          `../assets/icons/heartsand-${type.toLowerCase()}.png`,
                        )}
                        alt={`Heartsand ${type}`}
                        className={styles.smallIcon}
                      />
                      <span>{toBottles}</span> Memory Heartsand: {type} →
                      <img
                        src={getImageUrl(
                          `../assets/icons/bottle-${type.toLowerCase()}.png`,
                        )}
                        alt={`bottle ${type}`}
                        className={styles.smallIcon}
                      />
                      Bottle of Wishes: {type}
                    </div>
                  )}
                  {toCredits > 0 && (
                    <div className={styles.replaceableItem}>
                      <img
                        src={getImageUrl(
                          `../assets/icons/heartsand-${type.toLowerCase()}.png`,
                        )}
                        alt={`Heartsand ${type}`}
                        className={styles.smallIcon}
                      />
                      <span>{toCredits}</span> Memory Heartsand: {type} →
                      <img
                        src={getImageUrl(`../assets/icons/credits.png`)}
                        alt={`Credits`}
                        className={styles.smallIcon}
                      />
                      Credits
                    </div>
                  )}
                </div>
              );
            })}
          </>
        ) : (
          // ===== Без распределения (как раньше) =====
          <>
            {/* Bottles — только если нужны (remaining.exp > 0) и есть */}
            {needsBottles && heartsandExchange.bottles.R > 0 && (
              <div className={styles.replaceableItem}>
                <img
                  src={getImageUrl("../assets/icons/bottle-r.png")}
                  alt="Bottle R"
                  className={styles.smallIcon}
                />
                Bottle of Wishes R:
                <span>{heartsandExchange.bottles.R}</span>
              </div>
            )}
            {needsBottles && heartsandExchange.bottles.SR > 0 && (
              <div className={styles.replaceableItem}>
                <img
                  src={getImageUrl("../assets/icons/bottle-sr.png")}
                  alt="Bottle SR"
                  className={styles.smallIcon}
                />
                Bottle of Wishes SR:
                <span>{heartsandExchange.bottles.SR}</span>
              </div>
            )}
            {needsBottles && heartsandExchange.bottles.SSR > 0 && (
              <div className={styles.replaceableItem}>
                <img
                  src={getImageUrl("../assets/icons/bottle-ssr.png")}
                  alt="Bottle SSR"
                  className={styles.smallIcon}
                />
                Bottle of Wishes SSR:
                <span>{heartsandExchange.bottles.SSR}</span>
              </div>
            )}

            {/* Разделитель "or" если показываем и Bottles, и Credits */}
            {needsBottles &&
              needsCredits &&
              heartsandExchange.bottles.hasAny &&
              heartsandExchange.credits.total > 0 && (
                <span className={styles.span}>
                  {" "}
                  {t("AsideReplacableResources.or")}{" "}
                </span>
              )}

            {/* Credits — только если нужны (remaining.credits > 0) и есть */}
            {needsCredits && heartsandExchange.credits.total > 0 && (
              <div className={styles.replaceableItem}>
                <img
                  src={getImageUrl("../assets/icons/credits.png")}
                  alt="Credits"
                  className={styles.smallIcon}
                />
                Credits:
                <span>{heartsandExchange.credits.total.toLocaleString()}</span>
              </div>
            )}
          </>
        )}
      </div>
    );

    asideItems.push({
      key: "heartsand",
      label: "Memory Heartsand",
      children: heartsandContent,
    });
  }

  // Ascension Crystal Box - только если нужны Crystals
  // ===== CRYSTAL BOX =====
  if (hasRelevantCrystalBox && crystalBoxExchange) {
    const usage = replaceable?.boxUsage;

    // Если replaceable ещё не посчитан (кнопка выключена) —
    // показываем доступные боксы без распределения (как раньше).
    // Если посчитан — показываем, сколько чего идёт на кристаллы.

    const boxContent = (
      <div className={styles.replaceableItemsCrystal}>
        <div className={styles.replaceableItemsCrystalContainer}>
          {/* box_n */}
          {(usage?.box_n > 0 || (!usage && crystalBoxExchange.box_n > 0)) && (
            <div className={styles.replaceableItemCrystal}>
              <img
                src={getImageUrl("../assets/icons/crystal-box-n.png")}
                alt="Box N"
                className={styles.smallIcon}
              />
              Crystal N:
              <span>
                {usage ? usage.box_n : crystalBoxExchange.box_n}
                {usage && usage.box_n > 0}
              </span>
            </div>
          )}

          {/* box_r */}
          {(usage?.box_r > 0 || (!usage && crystalBoxExchange.box_r > 0)) && (
            <div className={styles.replaceableItemCrystal}>
              <img
                src={getImageUrl("../assets/icons/crystal-box-r.png")}
                alt="Box R"
                className={styles.smallIcon}
              />
              Crystal R:
              <span>
                {usage ? usage.box_r : crystalBoxExchange.box_r}
                {usage && usage.box_r > 0}
              </span>
            </div>
          )}

          {/* box_sr */}
          {(usage?.box_sr > 0 || (!usage && crystalBoxExchange.box_sr > 0)) && (
            <div className={styles.replaceableItemCrystal}>
              <img
                src={getImageUrl("../assets/icons/crystal-box-sr.png")}
                alt="Box SR"
                className={styles.smallIcon}
              />
              Crystal SR:
              <span>
                {usage ? usage.box_sr : crystalBoxExchange.box_sr}
                {usage && usage.box_sr > 0}
              </span>
            </div>
          )}
        </div>

        {/* General Box */}
        {(usage?.box_general?.toN > 0 ||
          usage?.box_general?.toR > 0 ||
          usage?.box_general?.toSR > 0 ||
          (!usage && crystalBoxExchange.box_general > 0)) && (
          <div className={styles.replaceableItems}>
            <div className={styles.boxesContainer}>
              {usage ? (
                // С распределением: один контейнер, текст разбит на отдельные span
                <div className={styles.replaceableItemsCrystalWith}>
                  {usage.box_general.toN > 0 && (
                    <div className={styles.replaceableItem}>
                      <img
                        src={getImageUrl(
                          "../assets/icons/crystal-box-general.png",
                        )}
                        alt="Box General"
                        className={styles.smallIcon}
                      />
                      <span>{usage.box_general.toN}</span>
                      General Box → Crystals: N
                    </div>
                  )}
                  {usage.box_general.toR > 0 && (
                    <div className={styles.replaceableItem}>
                      <img
                        src={getImageUrl(
                          "../assets/icons/crystal-box-general.png",
                        )}
                        alt="Box General"
                        className={styles.smallIcon}
                      />
                      <span>{usage.box_general.toR}</span>
                      General Box → Crystals: R
                    </div>
                  )}
                  {usage.box_general.toSR > 0 && (
                    <div className={styles.replaceableItem}>
                      <img
                        src={getImageUrl(
                          "../assets/icons/crystal-box-general.png",
                        )}
                        alt="Box General"
                        className={styles.smallIcon}
                      />
                      <span>{usage.box_general.toSR}</span>
                      General Box → Crystals: SR
                    </div>
                  )}
                </div>
              ) : (
                // Без распределения: показываем, сколько можно получить (как раньше)
                <div className={styles.replaceableItemGeneralBox}>
                  <div className={styles.itemTitle}>
                    <img
                      src={getImageUrl(
                        "../assets/icons/crystal-box-general.png",
                      )}
                      alt="Box General"
                      className={styles.smallIcon}
                    />
                    General Box
                  </div>
                  <div className={styles.boxesContainer}>
                    {remaining.crystals.N > 0 && (
                      <span>N: {crystalBoxExchange.box_general_to_n}</span>
                    )}
                    {remaining.crystals.N > 0 &&
                      (remaining.crystals.R > 0 ||
                        remaining.crystals.SR > 0) && (
                        <span className={styles.span}>
                          {" "}
                          {t("AsideReplacableResources.or")}{" "}
                        </span>
                      )}
                    {remaining.crystals.R > 0 && (
                      <span>R: {crystalBoxExchange.box_general_to_r}</span>
                    )}
                    {remaining.crystals.R > 0 && remaining.crystals.SR > 0 && (
                      <span className={styles.span}>
                        {" "}
                        {t("AsideReplacableResources.or")}{" "}
                      </span>
                    )}
                    {remaining.crystals.SR > 0 && (
                      <span>SR: {crystalBoxExchange.box_general_to_sr}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );

    asideItems.push({
      key: "crystalbox",
      label: "Ascension Crystal Box",
      children: boxContent,
    });
  }

  // Если после фильтрации нет items - не показываем
  const hasAnyRelevant = hasRelevantHeartsand || hasRelevantCrystalBox;

  if (!hasAnyRelevant) {
    // Если кнопка выключена — просто не показываем блок (как раньше)
    if (!replaceable) return null;

    // Если кнопка включена, но заменяемых ресурсов нет — показываем сообщение
    return (
      <div className={styles.aside}>
        <div className={styles.noReplaceable}>
          {t("AsideReplacableResources.noReplaceableResources")}
        </div>
      </div>
    );
  }

  const isUseReplaceable = !!replaceable;

  return (
    <AsideList
      className={styles.aside}
      title={
        isUseReplaceable
          ? t("AsideReplacableResources.titleReplacableResourcesActive")
          : t("AsideReplacableResources.titleReplacableResources")
      }
      items={asideItems}
    />
  );
}

export default AsideReplaceableResources;
