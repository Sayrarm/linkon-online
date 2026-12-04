import { Fragment, useState } from "react";
import { Link, useParams } from "react-router-dom";
import styles from "./CardArticle.module.css";
import {
  CopyableText,
  ParametersBlock,
  ObtainInfo,
  PairBonusBlock,
  ButtonNavigationBlock,
  LevelCardBlock,
  CardProtocores,
  PairBonusBlock4Star,
  StoryInfo,
} from "@components";
import { getImageUrl } from "@hooks";
import { memoriesData, obtainData, solar4Stars, compDataEn } from "@data";
import { useTranslation } from "react-i18next";

function CardArticle() {
  const { cardId } = useParams();
  const [isCardAvailable, setIsCardAvailable] = useState(false);
  const { t } = useTranslation();

  // Находим карточку напрямую в данных (для отображения)
  const card = memoriesData.find((c) => String(c.id) === cardId);

  // Находим компаньона для текущей карточки
  const companion = compDataEn.find((item) =>
    item.cardIds?.includes(Number(cardId)),
  );

  if (!card) {
    return <div>Card not found ¯\_(ツ)_/¯</div>;
  }

  return (
    <>
      <nav className={styles.nav}>
        <Fragment>
          <Link className={styles.link} to="/memories">
            {t("CardArticle.navigation")}
          </Link>
          <span className={styles.span}> &gt; </span>
          <span>
            {card.char}: {card.name}
          </span>
        </Fragment>
      </nav>

      <article key={cardId} className={styles.card}>
        <div className={styles.imgContainer}>
          <img
            className={styles.img}
            src={getImageUrl(card.image)}
            alt={card.name}
          />
        </div>
        <div className={styles.infoContainer}>
          <CopyableText
            text={`${card.char}: ${card.name}`}
            className={styles.cardTitle}
          ></CopyableText>

          <ObtainInfo cardId={cardId} obtainData={obtainData} />
          <StoryInfo cardId={cardId} />

          <ParametersBlock card={card} />

          {companion && (
            <PairBonusBlock
              cardId={cardId}
              currentCard={card}
              compData={compDataEn}
              memoriesData={memoriesData}
            />
          )}

          <PairBonusBlock4Star
            cardId={cardId}
            memoriesData={memoriesData}
            solarPairData={solar4Stars}
          />

          <LevelCardBlock
            cardId={cardId}
            onAvailabilityChange={setIsCardAvailable}
          />

          {isCardAvailable && <CardProtocores cardId={cardId} />}

          {!isCardAvailable && (
            <div className={styles.explainForCard}>
              <p className={styles.textDescription}>
                {t("CardArticle.textDescription_1")}
              </p>
              <p className={styles.textDescription}>
                {t("CardArticle.textDescription_2")}
              </p>
              <p className={styles.textDescription}>
                {t("CardArticle.textDescription_3")}
              </p>
            </div>
          )}
        </div>
      </article>

      <ButtonNavigationBlock />
    </>
  );
}

export default CardArticle;
