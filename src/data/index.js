//card-article-data
export {
  memoryStats,
  ascendData3star,
  ascendData4star,
  ascendData5star,
  rankOptions,
  STAT_ICONS
} from "./card-article-data/levelCardData.js";
export {
  calculateDmgBoost,
  getStatsWithRank,
  formatOptionLabel,
} from "./card-article-data/levelCardFunctions.js";
export { memoriesData } from "./card-article-data/memories-data.js";
export { obtainData } from "./card-article-data/obtain-data.js";
export {
  calculateProtocoreStats,
  calculateFinalStats,
  getProtocoreLevelsString,
  getDmgBoostGrowth,
  getDmgBoostBreakdown
} from "./card-article-data/protocore-utils.js";
export { solar4Stars } from "./card-article-data/solar-4-star-info.js";
export { storyCardInfo, mythTitle } from "./card-article-data/story-card-info.js";

//companion-battle-data
export { asideComp } from "./companion-battle-data/aside-comp.js";
export { compDataEn } from "./companion-battle-data/comp-data-en.js";
export { compDataRu } from "./companion-battle-data/comp-data-ru.js";
export { glossaryEn } from "./companion-battle-data/glossary-en.js";
export { glossaryRu } from "./companion-battle-data/glossary-ru.js";

//lore-data
export { anCategories } from "./lore-data/an-categories.js";
export { anData } from "./lore-data/an-data.js";
export { charactersCategories } from "./lore-data/characters-categories.js";
export { charactersData } from "./lore-data/characters-data.js";
export { msCategories } from "./lore-data/ms-categories.js";
export { msData } from "./lore-data/ms-data.js";
export { spacepediaData } from "./lore-data/spacepedia-data.js";
export { wuCategories } from "./lore-data/wu-categories.js";
export { wuData } from "./lore-data/wu-data.js";

//main-page-data
export { hunterContestBuffs } from "./main-page-data/hunter-contest-buffs.js";
export {
  calculateExpFarmingMemory,
  calculateExpFarmingProtocore,
  calculateCreditsFarming,
  calculateCrystalsFarming,
  calculateRemaining,

} from "./main-page-data/farmGoalTracker-data/calculations.js";
export {
  RARITY_MAP,
  CRYSTAL_BOSS_MAP,
  PROTOCORE_TYPE_FALLBACK,
  DEFAULT_DUNGEON_LEVELS,
  DAILY_STAMINA,
} from "./main-page-data/farmGoalTracker-data/constants-farmgoal.js";
export { calculateReplaceable } from "./main-page-data/farmGoalTracker-data/replaceable.js";
export { getDungeonIcon } from "./main-page-data/farmGoalTracker-data/dungeonIcons.js";
export { getTotalStaminaFromCapsules } from "./main-page-data/farmGoalTracker-data/resources.js";
export { useGoalActions } from "./main-page-data/farmGoalTracker-data/useGoalActions.js";

//showcase-data
export { affinityData } from "./calculator-data/showcase-data/affinity-data.js";
export {
  compDataShowcaseDefault5star,
  compDataShowcaseDefault4star,
  compDataShowcaseSpecific,
  weaponDataShowcaseSpecific,
} from "./calculator-data/showcase-data/comp-data-showcase.js";
export {
  calculateDamage,
  createDamageCalculator,
  calculateDamageWithBonuses,
  calculateAllDamageTypes,
} from "./calculator-data/damageCalculator.js";
export {
  getCardData,
  calculateTotalStats,
  calculateAffinityBonus,
  calculateFinalStatsWithAffinity,
} from "./calculator-data/showcase-data/showcase-functions.js";

//optimizer-data
export {
  optimizeTeam,
  calculateTeamStats
} from "./calculator-data/optimizer-data/optimizer-functions.js";
export {
  buildOptimizationResults
} from "./calculator-data/optimizer-data/optimizer-results.js";

//calculators data
export {
  createEmptyStats,
  mergeStats,
  applyBaseCritDmgBonus,
  getStatKey
} from "./calculator-data/stats-utils.js";
export {
  computeKitDamage,
  detectDamageType,
  findCompanionData,
  findWeaponData,
  findFullCompanionData,
  buildSkillDetailsMap,
  findFullWeaponData,
} from "./calculator-data/kitDamageFunctions.js";
export {
  getAvailableProtocores
} from "./calculator-data/optimizer-data/getAvailableProtocores.js";
export {
  optimizeMemory,
  resolveMainStatTarget,
  computeCardStats
} from "./calculator-data/optimizer-data/memory-optimizer-functions.js";
export {
  getCardBaseStats,
  createBaseStatsCache,
  filterByStella,
  filterByMainStatWithFallback,
  splitProtocoresByType,
  statMatches,
} from "./calculator-data/optimizer-data/optimizer-utils.js";

//memory upgrade data
export {
  rarityLevels,
  expDungeonData,
  crystalDungeonData,
  crystalTypesDungeons,
  DUNGEON_COST,
} from "./calculator-data/memory-up-data.js";
export {
  getCrystalDungeonByColor,
  getExpNeeded,
  getUpgradeResources,
  getExpDungeonRuns,
  getCrystalDungeonRuns,
  getStaminaCost,
} from "./calculator-data/memory-up-functions.js";

//protocore data
export {
  levelUpData,
  MAX_LEVEL,
  dungeonData,
  DUNGEON_COST_PROTOCORE,
  creditDungeonData,
  CREDIT_DUNGEON_COST,
  SUBSTAT_LEVELS,
  protocoreTypes,
  protocoreColor,
} from "./calculator-data/protocore-data.js";
export {
  getMainStatValue,
  getSubstatUpgradeInfo,
  getRequiredExp,
  getRequiredCredits,
  getRequiredDungeonRuns,
  getRequiredStamina,
  getCreditDungeonRuns,
  getStaminaForCredits,
  calcCreditRuns,
} from "./calculator-data/protocore-functions.js";

//about-data
export { aboutData } from "./about-data.js";

//common
export { bannersDataFull } from "./banners-data-full.js";
export { eventsData } from "./events-data.js";
export { battlePassData } from "./battle-pass-data.js";

//my resources data
export {
  bottles,
  wish,
  diamond,
  heartSand,
  crystalColors,
  crystalTypes,
  bossImg,
  crystalIcons,
  crystalBox,
  hearts,
  coreEnergy,
  credits,
  capsules,
  buildClearMessage,
} from "./my-account-data/my-resources-data.js";
export {
  getHeartsandExchange,
  getCrystalBoxExchange,
  getHeartInfo,
  getHeartCount,
  getWishExchange,
} from "./my-account-data/my-resources-functions.js";

//ocr reader
export { parseProtocore } from "./ocr-reader-data/parse-protocore.js";
export {
  runOcr,
  canSaveOcrProtocore,
  saveOcrProtocore,
  runOcrBatch,
} from "./ocr-reader-data/ocr-protocore-utils.js";

//language
export { en } from "./language/en.js";
export { ru } from "./language/ru.js";

//banners data
export {
  BANNER_TYPE_GROUPS,
  ALL_BANNER_TYPE_GROUPS,
  SPECIAL_GROUPS
} from "./banners-data/banner-type-groups.js";
export {
  LONG_PRESS_MS,
  TAP_MOVE_THRESHOLD,
  WEEK_DAY_KEYS,
  MINI_BAR_TOP,
  MINI_LANE_STEP,
  LANE_STEP,
  BAR_BASE_TOP,
  BAR_HEIGHT,
  MIN_ROW_HEIGHT,
} from "./banners-data/constants.js";
export {
  getFixedBannerColor,
  getHashedColor,
  getBannerTypeLabel,
  getBannerColor,
  getBannerCharacters,
} from "./banners-data/bannerColors.js";
export {
  getMonthDays,
  startOfDay,
  applyTimezone,
} from "./banners-data/dates.js";
export { buildBannerSegments } from "./banners-data/bannerRange.js";
export { getSpecialDayClass } from "./banners-data/specialDays.js";