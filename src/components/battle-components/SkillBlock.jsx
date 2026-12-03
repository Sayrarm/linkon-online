import styles from "./SkillBlock.module.css";
import TipText from "./TipText.jsx";
import { getImageUrl } from "@hooks";
import { useTranslation } from "react-i18next";

function SkillBlock({
  skillImg,
  skillName,
  skillTitle,
  cooldown,
  stick = "|",
  cost,
  skillText = "",
}) {
  const { t } = useTranslation();

  const cooldownText = cooldown ?? t("SkillBlock.cooldownDefault");
  const costText = cost ?? t("SkillBlock.costDefault");

  return (
    <section className={styles.skillsSection}>
      <div className={styles.sectionTitle}>
        {skillImg && (
          <img
            src={getImageUrl(skillImg)}
            alt={skillName}
            className={styles.skillImg}
          />
        )}
        <div className={styles.skillTitle}>{skillTitle}</div>
        <div className={styles.borderVertical}></div>
        <div className={styles.skillNameContainer}>
          <div className={styles.skillName}>{skillName}</div>
          <div className={styles.borderHorizontalWhite}></div>
          <div className={styles.costText}>
            {cooldownText} {stick} {costText}
          </div>
        </div>
      </div>
      <div className={styles.skillsText}>
        <TipText text={skillText} />
      </div>
    </section>
  );
}

export default SkillBlock;
