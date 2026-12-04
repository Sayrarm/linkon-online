import { Fragment } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./CompanionBattleInfo.module.css";
import {
  CompanionArticlePage,
  AsideCompanionList,
  CardList,
  AsideList,
} from "@components";
import { memoriesData } from "@data";
import { useCompanionData } from "@hooks";

function CompanionBattleInfo() {
  const { t } = useTranslation(); // UI-переводы: en / ru
  const { compData } = useCompanionData(); // данные на текущем языке
  const { articleLink } = useParams();

  const currentCategory = compData.find((cat) => cat.link === articleLink);

  // берём cardIds у найденного компаньона
  const cards = memoriesData.filter((card) =>
    currentCategory?.cardIds?.includes(card.id),
  );

  return (
    <section className={styles.container}>
      <AsideCompanionList className={styles.asideCompanionList} />

      <aside className={styles.asideContainer}>
        <nav className={styles.nav}>
          <Fragment>
            <Link className={styles.link} to="/battle">
              {t("Battles.title")} {/* ← из en/ru */}
            </Link>
            <span> &gt; </span>
            {currentCategory && (
              <span>
                {currentCategory.companionName || currentCategory.weaponName}
              </span>
            )}
          </Fragment>
        </nav>

        {cards.length > 0 && (
          <AsideList
            className={styles.memoriesInfoBlock}
            title={t("Battles.requiredMemories")} // ← из en/ru
            items={[
              {
                key: "1",
                label: t("Battles.requiredMemoriesLabel"),
                children: <CardList cards={cards} />,
              },
            ]}
          />
        )}
      </aside>

      <CompanionArticlePage data={compData} linkField="link" />
    </section>
  );
}

export default CompanionBattleInfo;
