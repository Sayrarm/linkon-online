import {
  FilterSortBarMemories,
  ModalWindow,
  Card,
} from "@components";
import { useSearch, useSort, useFilter } from "@hooks";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { enhanceMemoriesWithAvailability } from "@localstorage";
import { memoriesData } from "@data";
import styles from "./ModalChooseCard.module.css";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";

const ModalChooseCard = forwardRef(({ onSelectCard }, ref) => {
  const [modalPlacement, setModalPlacement] = useState(null);
  const [modalIndex, setModalIndex] = useState(null);
  const cardModalRef = useRef();
  const { t } = useTranslation();

  // Хуки для фильтрации и сортировки карточек в модалке Showcase
  const filterModalRef = useRef();
  const { searchQuery, onSearch, clearSearch } =
    useSearch("showcaseCardSelect");
  const { sortCriteria, handleSortChange, clearSorting, sortMemories } =
    useSort("showcaseCardSelect");
  const {
    selectedChar,
    setSelectedChar,
    isModalOpen,
    setIsModalOpen,
    applyFilters,
    clearFilters,
    filterMemories,
  } = useFilter("showcaseCardSelect");

  // Используем useImperativeHandle для предоставления методов наружу
  useImperativeHandle(ref, () => ({
    showModal: (placement, index) => {
      setModalPlacement(placement);
      setModalIndex(index);
      cardModalRef.current?.showModal();
    },
    closeModal: () => {
      cardModalRef.current?.closeModal();
    },
  }));

  const handleSelectCard = (card) => {
    onSelectCard(modalPlacement, modalIndex, card);
    cardModalRef.current?.closeModal();
  };

  // Получаем доступные карточки с фильтрацией и сортировкой
  const getAvailableCards = (placement) => {
    // Сначала получаем все доступные карточки
    const available = enhanceMemoriesWithAvailability(memoriesData).filter(
      (card) =>
        card.isAvailable === true &&
        (placement === "any" || card.placementName === placement),
    );

    // Применяем фильтры
    const filtered = filterMemories(available);

    // Применяем поиск
    const searched = filtered.filter((card) => {
      return (
        card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.char.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

    // Применяем сортировку
    return sortMemories(searched);
  };

  // Все карточки пользователя (без учёта плейсмента и фильтров)
  const allUserCards = enhanceMemoriesWithAvailability(memoriesData).filter(
    (card) => card.isAvailable === true,
  );

  // Карточки для текущего плейсмента (до фильтров/поиска/сортировки)
  const cardsForPlacement =
    modalPlacement === "any" || !modalPlacement
      ? allUserCards
      : allUserCards.filter((card) => card.placementName === modalPlacement);

  // Итоговый список после фильтров/поиска/сортировки
  const availableCards = getAvailableCards(modalPlacement);

  const resetAllSettings = () => {
    setSelectedChar("any");
    clearSorting();
    clearSearch();
    clearFilters();
    if (filterModalRef.current) {
      filterModalRef.current.clearAll();
    }
  };

  const placementPart =
    modalPlacement === "any" || !modalPlacement
      ? ""
      : modalPlacement.toUpperCase() + " ";

  return (
    <>
      <ModalWindow
        ref={cardModalRef}
        title={
          placementPart
            ? t("ModalChooseCard.selectCard", { placement: placementPart })
            : t("ModalChooseCard.selectCardNoPlacement")
        }
        width={950}
        tag={
          <div className={styles.cardSelectModal}>
            <FilterSortBarMemories
              searchQuery={searchQuery}
              onSearch={onSearch}
              sortCriteria={sortCriteria}
              handleSortChange={handleSortChange}
              clearSorting={clearSorting}
              selectedChar={selectedChar}
              setSelectedChar={setSelectedChar}
              isModalOpen={isModalOpen}
              setIsModalOpen={setIsModalOpen}
              applyFilters={applyFilters}
              clearFilters={clearFilters}
              filterModalRef={filterModalRef}
              resetAllSettings={resetAllSettings}
              storagePrefix="showcaseCardSelect"
            />

            <div className={styles.cardGrid}>
              {availableCards.map((card) => (
                <button
                  key={card.id}
                  className={styles.cardItem}
                  onClick={() => handleSelectCard(card)}
                >
                  <Card data={card} isSmall={true} showUserInfo={true} />
                </button>
              ))}
              {availableCards.length === 0 && (
                <div className={styles.emptyCards}>
                  {allUserCards.length === 0 ? (
                    <>
                      {t("ModalChooseCard.zeroMessage1")}{" "}
                      <NavLink className={styles.link} to="/memories">
                        {t("ModalChooseCard.zeroMessage2")}
                      </NavLink>{" "}
                      {t("ModalChooseCard.zeroMessage3")}
                    </>
                  ) : (
                    t("ModalChooseCard.noCardsText", {
                      modalPlacement: modalPlacement,
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        }
      />
    </>
  );
});

export default ModalChooseCard;
