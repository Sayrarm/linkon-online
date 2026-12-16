import { SectionCommon } from "./SectionCommon";
import { ResourceItemRow } from "./ResourceItemRow";
import styles from "./MyResources.module.css";

export function ResourceSection({
  title,
  items,
  state,
  setState,
  updateCount,
  total, // опционально, число
  totalSuffix, // "EXP" | "stamina"
  valueSuffix, // "EXP" | "stamina" | undefined
  showBonus, // true → выводить "+X EXP"
  children, // для блоков обмена под гридом
  extraContent, //для коммента, на сколько хватит ресов
}) {
  const totalText =
    total != null
      ? `Total: ${total.toLocaleString()}${totalSuffix ? " " + totalSuffix : ""}`
      : null;

  return (
    <SectionCommon title={title} total={totalText}>
      <div className={styles.itemsGrid}>
        {items.map((item) => (
          <ResourceItemRow
            key={item.id}
            id={item.id}
            img={item.img}
            name={item.name}
            value={state[item.id]}
            onChange={(v) => updateCount(state, setState, item.id, v)}
            bonusText={
              showBonus && item.value != null
                ? `+${item.value} ${valueSuffix ?? ""}`.trim()
                : undefined
            }
          />
        ))}
      </div>
      {children}
      {extraContent}
    </SectionCommon>
  );
}
