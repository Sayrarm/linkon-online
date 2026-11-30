import styles from "./MyResources.module.css";
import { SectionCommon } from "./SectionCommon.jsx";
import { ResourceItemRow } from "./ResourceItemRow.jsx";
import { credits } from "@data";

export function CreditsSection({ value, onChange }) {
  return (
    <SectionCommon title="Credits">
      <div className={styles.itemsGrid}>
        {credits.map((item) => (
          <ResourceItemRow
            key={item.id}
            id={item.id}
            img={item.img}
            name={item.name}
            value={value}
            onChange={onChange}
          />
        ))}
      </div>
    </SectionCommon>
  );
}
