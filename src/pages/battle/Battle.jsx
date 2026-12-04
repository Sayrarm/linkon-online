import { Link } from "react-router-dom";
import styles from "./Battle.module.css";
import { compDataEn } from "@data";
import { getImageUrl } from "@hooks";

function Battle() {
  return (
    <>
      <nav className={styles.nav}>
        {compDataEn.map((category) => (
          <Link
            key={category.id}
            className={styles.link}
            to={`/battle/${category.link}`}
          >
            <img
              className={styles.img}
              src={getImageUrl(category.img || category.imgWeapon)}
              alt="image"
              loading="lazy"
              decoding="async"
            />
            <div className={styles.title}>
              {category.companionName || category.weaponName}
            </div>
          </Link>
        ))}
      </nav>
    </>
  );
}

export default Battle;
