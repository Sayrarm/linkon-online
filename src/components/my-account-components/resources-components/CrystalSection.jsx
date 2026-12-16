import styles from "./MyResources.module.css";
import { getImageUrl } from "@hooks";
import { SectionCommon } from "./SectionCommon.jsx";
import { ResourceItemRow } from "./ResourceItemRow.jsx";
import { crystalColors, crystalTypes, crystalIcons } from "@data";
import { CrystalBreakdown } from "./CrystalBreakdown";

export function CrystalSection({
  selectedColor,
  onColorChange,
  crystalsState,
  setCrystals,
}) {
  const getCrystalIcon = (color, typeId) =>
    crystalIcons?.[color]?.[typeId] ?? null;

  // "" остаётся "", иначе — неотрицательное число (без "0" при пустом)
  const handleChange = (typeId, value) => {
    const key = `${selectedColor}_${typeId}`;
    const num = value === "" ? "" : Math.max(0, Number(value) || 0);
    setCrystals({ ...crystalsState, [key]: num });
  };

  return (
    <SectionCommon title="Crystals">
      <div className={styles.crystalColorRow}>
        <div className={styles.colorButtons}>
          {crystalColors.map((color) => (
            <button
              key={color.id}
              className={`${styles.colorButton} ${
                selectedColor === color.id ? styles.active : ""
              }`}
              onClick={() => onColorChange(color.id)}
            >
              <img
                src={getImageUrl(color.img)}
                alt={color.name}
                className={styles.colorIcon}
              />
              {color.name}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.itemsGrid}>
        {crystalTypes.map((item) => {
          const key = `${selectedColor}_${item.id}`;
          return (
            <ResourceItemRow
              key={item.id}
              id={item.id}
              img={getCrystalIcon(selectedColor, item.id)}
              name={`${selectedColor} ${item.name}`}
              value={crystalsState[key]}
              onChange={(v) => handleChange(item.id, v)}
            />
          );
        })}
      </div>
      <CrystalBreakdown color={selectedColor} crystalsState={crystalsState} />
    </SectionCommon>
  );
}
