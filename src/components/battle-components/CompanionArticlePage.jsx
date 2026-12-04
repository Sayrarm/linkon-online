import { useParams } from "react-router-dom";
import styles from "./CompanionArticlePage.module.css";
import SkillBlock from "./SkillBlock.jsx";
import { getImageUrl } from "@hooks";
import { useTranslation } from "react-i18next";

function CompanionArticlePage({ data, linkField = "link" }) {
  const { articleLink } = useParams();
  const { t } = useTranslation();

  // Находим нужного компаньона
  const companion = data.find((item) => item[linkField] === articleLink);

  if (!companion) {
    return (
      <div className={styles.notFound}>
        {t("CompanionArticlePage.noCompanions")}
      </div>
    );
  }

  return (
    <article className={styles.generalContainer}>
      <section className={styles.skillsContainer}>
        <section className={styles.companionContainer}>
          {companion.img && (
            <img
              src={getImageUrl(companion.img)}
              alt={companion.companionName}
              className={styles.portraitComp}
            />
          )}

          {(companion.resonanceSkill ||
            companion.supportSkill ||
            companion.passiveSkill ||
            companion.ardentOath) && (
            <section className={styles.skillSetContainer}>
              <div className={styles.titleSection}>
                <h1 className={styles.h1Title}>{companion.companionName}</h1>
                <p className={styles.specialty}>{companion.speciality}</p>
              </div>

              <div className={styles.borderHorizontal}></div>

              {/* Resonance Skill */}
              <SkillBlock
                skillImg={companion.resonanceSkillImg}
                skillName={companion.resonanceSkill}
                skillTitle={t("CompanionArticlePage.resonanceSkill")}
                cooldown={`${t("CompanionArticlePage.cooldown")} ${companion.resonanceSkillCooldown}`}
                cost={`${t("CompanionArticlePage.cost")} ${companion.resonanceSkillCost}`}
                skillText={companion.resonanceSkillText}
              />

              {/* Support Skill */}
              <SkillBlock
                skillImg={companion.supportSkillImg}
                skillName={companion.supportSkill}
                skillTitle={t("CompanionArticlePage.supportSkill")}
                cooldown={`${t("CompanionArticlePage.cooldown")} ${companion.supportSkillCooldown}`}
                skillText={companion.supportSkillText}
              />

              {/* Passive Skill */}
              <SkillBlock
                skillImg={companion.passiveSkillImg}
                skillName={companion.passiveSkill}
                skillTitle={t("CompanionArticlePage.passiveSkill")}
                skillText={companion.passiveSkillText}
              />

              {/* Ardent Oath */}
              <SkillBlock
                skillImg={companion.ardentOathImg}
                skillName={companion.ardentOath}
                skillTitle={t("CompanionArticlePage.ardentOath")}
                cost={`${t("CompanionArticlePage.cost")} ${companion.ardentOathCost}`}
                skillText={companion.ardentOathText}
              />
            </section>
          )}
        </section>

        <section className={styles.companionContainer}>
          {companion.imgSync && (
            <img
              src={getImageUrl(companion.imgSync)}
              alt="sync skills"
              className={styles.portraitMC}
            />
          )}

          {(companion.basicAttackSync ||
            companion.activeSkillSync_I ||
            companion.activeSkillSync_II ||
            companion.activeSkillSync_III ||
            companion.passiveSkillSync) && (
            <section className={styles.skillSetContainer}>
              <div className={styles.titleSection}>
                <h1 className={styles.h1Title}>
                  {t("CompanionArticlePage.syncSkills")}
                </h1>
              </div>

              <div className={styles.borderHorizontal}></div>

              {/* Basic Attack */}
              <SkillBlock
                skillImg={companion.basicAttackSyncImg}
                skillName={companion.basicAttackSync}
                skillTitle={t("CompanionArticlePage.basicAttack")}
                skillText={companion.basicAttackSyncText}
              />

              {/* Active Skill */}
              <SkillBlock
                skillImg={companion.activeSkillSyncImg_I}
                skillName={companion.activeSkillSync_I}
                skillTitle={t("CompanionArticlePage.activeSkill_I")}
                cooldown={`${t("CompanionArticlePage.cooldown")} ${companion.activeSkillSyncCooldown_I}`}
                skillText={companion.activeSkillSyncText_I}
              />
              <SkillBlock
                skillImg={companion.activeSkillSyncImg_II}
                skillName={companion.activeSkillSync_II}
                skillTitle={t("CompanionArticlePage.activeSkill_II")}
                cooldown={`${t("CompanionArticlePage.cooldown")} ${companion.activeSkillSyncCooldown_II}`}
                cost={`${t("CompanionArticlePage.cost")} ${companion.activeSkillSyncCost_II}`}
                skillText={companion.activeSkillSyncText_II}
              />
              <SkillBlock
                skillImg={companion.activeSkillSyncImg_III}
                skillName={companion.activeSkillSync_III}
                skillTitle={t("CompanionArticlePage.activeSkill_III")}
                cooldown={`${t("CompanionArticlePage.cooldown")} ${companion.activeSkillSyncCooldown_III}`}
                skillText={companion.activeSkillSyncText_III}
              />

              {/* Passive MC Skill */}
              <SkillBlock
                skillImg={companion.passiveSkillSyncImg}
                skillName={companion.passiveSkillSync}
                skillTitle={t("CompanionArticlePage.passiveSkill")}
                skillText={companion.passiveSkillSyncText}
              />
            </section>
          )}
        </section>

        <section className={styles.companionContainer}>
          {companion.imgWeapon && (
            <img
              src={getImageUrl(companion.imgWeapon)}
              alt={companion.companionName}
              className={styles.portraitMC}
            />
          )}

          {(companion.basicAttack ||
            companion.activeSkill ||
            companion.passiveMCSkill) && (
            <section className={styles.skillSetContainer}>
              <div className={styles.titleSection}>
                <h1 className={styles.h1Title}>
                  {t("CompanionArticlePage.mcWeapon")} {companion.weaponName}
                </h1>
                <p className={styles.specialty}>{companion.specialityMC}</p>
              </div>

              <div className={styles.borderHorizontal}></div>

              {/* Basic Attack */}
              <SkillBlock
                skillImg={companion.basicAttackImg}
                skillName={companion.basicAttack}
                skillTitle={t("CompanionArticlePage.basicAttack")}
                skillText={companion.basicAttackText}
              />

              {/* Active Skill */}
              <SkillBlock
                skillImg={companion.activeSkillImg}
                skillName={companion.activeSkill}
                skillTitle={t("CompanionArticlePage.activeSkill")}
                cooldown={`${t("CompanionArticlePage.cooldown")} ${companion.activeSkillCooldown}`}
                cost={`${t("CompanionArticlePage.cost")} ${companion.activeSkillCost}`}
                skillText={companion.activeSkillText}
              />

              {/* Passive MC Skill */}
              <SkillBlock
                skillImg={companion.passiveMCSkillImg}
                skillName={companion.passiveMCSkill}
                skillTitle={t("CompanionArticlePage.passiveSkill")}
                skillText={companion.passiveMCText}
              />
            </section>
          )}
        </section>
      </section>

      {/* Eidolons */}
      {(companion.eidolon0 ||
        companion.eidolon1 ||
        companion.eidolon2 ||
        companion.eidolon3) && (
        <section className={styles.eidolonsContainer}>
          <h1 className={styles.h1Title}>Solar Slot Memories</h1>

          {/*R0*/}
          <SkillBlock
            skillName={t("CompanionArticlePage.starringEffect")}
            skillTitle="I"
            cooldown={t("CompanionArticlePage.duoRankDesc_0")}
            cost={
              <img
                src={getImageUrl("../assets/icons/rank-0.png")}
                alt="Rank 0"
                className={styles.costImage}
              />
            }
            stick=""
            skillText={companion.eidolon0}
          />

          {/*R1*/}
          <SkillBlock
            skillName={t("CompanionArticlePage.duoRank_1")}
            skillTitle="II"
            cooldown={t("CompanionArticlePage.duoRankDesc_1")}
            cost={
              <img
                src={getImageUrl("../assets/icons/rank-1.png")}
                alt="Rank 1"
                className={styles.costImage}
              />
            }
            stick=""
            skillText={companion.eidolon1}
          />

          {/*R2*/}
          <SkillBlock
            skillName={t("CompanionArticlePage.duoRank_2")}
            skillTitle="III"
            cooldown={t("CompanionArticlePage.duoRankDesc_2")}
            cost={
              <img
                src={getImageUrl("../assets/icons/rank-2.png")}
                alt="Rank 2"
                className={styles.costImage}
              />
            }
            stick=""
            skillText={companion.eidolon2}
          />

          {/*R3*/}
          <SkillBlock
            skillName={t("CompanionArticlePage.duoRank_3")}
            skillTitle="IV"
            cooldown={t("CompanionArticlePage.duoRankDesc_3")}
            cost={
              <img
                src={getImageUrl("../assets/icons/rank-3.png")}
                alt="Rank 3"
                className={styles.costImage}
              />
            }
            stick=""
            skillText={companion.eidolon3}
          />
        </section>
      )}
    </article>
  );
}

export default CompanionArticlePage;
