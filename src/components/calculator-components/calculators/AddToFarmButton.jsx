import { Link } from "react-router-dom";
import styles from "./Calculator.module.css";
import { ModalWindow } from "@components";

export function AddToFarmButton({
  onClick,
  modalRef,
  alertText,
  mainButtonText,
  buttonText,
}) {
  return (
    <div className={styles.goToFarmSection}>
      <button className={styles.goToFarmButton} onClick={onClick}>
        {buttonText}
      </button>

      <ModalWindow
        ref={modalRef}
        title={""}
        tag={
          <>
            <h2>{alertText}</h2>
            <Link className={styles.link} to="/">
              {mainButtonText}
            </Link>
          </>
        }
      />
    </div>
  );
}
