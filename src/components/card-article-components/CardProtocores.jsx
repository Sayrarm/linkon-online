import React, {
    useCallback,
    useMemo,
    useRef,
    useState,
    useEffect,
} from "react";
import styles from "./CardProtocores.module.css";
import {
  ProtocoreBlock,
  ModalWindow,
  FilterSortBarProtocores,
  ModalWindowProtocore,
} from "@components";
import {
  useProtocoreSearch,
  useProtocoreFilter,
  useProtocoreSort,
} from "@hooks";
import {
    getProtocores,
    getCardProtocores,
    saveCardProtocores,
    getCardPlacement,
    getCardStella,
    getCardImageById,
    findCardForProtocore,
    getCompatibleProtocores,
    removeProtocoreFromAllCards,
    updateProtocoreInAllCards,
} from "@localstorage";
import {NavLink} from "react-router-dom";
import { useTranslation } from "react-i18next";

function CardProtocores({cardId}) {
    const protocoreModalRef = useRef();
    const protocoreEditModalRef = useRef();
    const filterModalRef = useRef();
    const { t } = useTranslation();

    // Хуки для фильтрации и сортировки протокоров
    const {searchQuery, onSearch, clearSearch} = useProtocoreSearch("card");
    const {
        applyFilters,
        clearFilters,
        filterProtocores,
        isModalOpen,
        setIsModalOpen,
    } = useProtocoreFilter("card");
    const {sortCriteria, handleSortChange, clearSorting, sortProtocores} =
        useProtocoreSort("card");

    // ===== СОСТОЯНИЯ =====
    const [allProtocores, setAllProtocores] = useState([]);
    const [selectedProtocores, setSelectedProtocores] = useState([]);
    const [editingProtocore, setEditingProtocore] = useState(null);

    // Тип протокора, для которого открыта модалка выбора
    const [activeProtocoreType, setActiveProtocoreType] = useState(null);

    // ===== ЗАГРУЗКА ДАННЫХ =====
    useEffect(() => {
        if (!cardId) return;

        // Загружаем все протокоры
        setAllProtocores(getProtocores());

        // Загружаем протокоры карточки
        setSelectedProtocores(getCardProtocores(cardId));
    }, [cardId]);

    // ===== СЛУШАЕМ ИЗМЕНЕНИЯ =====
    useEffect(() => {
        if (!cardId) return;

        const handleStorageChange = (e) => {
            if (e.key === "protocores") {
                setAllProtocores(getProtocores());
            }
            if (e.key === `card_protocores_${cardId}`) {
                setSelectedProtocores(getCardProtocores(cardId));
            }
        };

        const handleProtocoresUpdated = (event) => {
            // Если событие пришло для этой карточки или глобальное
            if (!event.detail || event.detail.cardId === cardId) {
                setSelectedProtocores(getCardProtocores(cardId));
            }
            setAllProtocores(getProtocores());
        };

        window.addEventListener("storage", handleStorageChange);
        window.addEventListener("protocoresUpdated", handleProtocoresUpdated);

        return () => {
            window.removeEventListener("storage", handleStorageChange);
            window.removeEventListener("protocoresUpdated", handleProtocoresUpdated);
        };
    }, [cardId]);

    // ===== МЕМОИЗИРОВАННЫЕ ДАННЫЕ КАРТОЧКИ =====
    const cardPlacement = useMemo(() => getCardPlacement(cardId), [cardId]);
    const cardStella = useMemo(() => getCardStella(cardId), [cardId]);
    const currentCardImage = useMemo(() => getCardImageById(cardId), [cardId]);

    // ===== ДОСТУПНЫЕ ТИПЫ ПРОТОКОРОВ ДЛЯ ЭТОЙ КАРТЫ =====
    const availableTypes = useMemo(() => {
        if (cardPlacement === "solar") return ["alpha", "beta"];
        if (cardPlacement === "lunar") return ["gamma", "delta"];
        return [];
    }, [cardPlacement]);

    // ===== СОРТИРОВКА ПРИКРЕПЛЁННЫХ ПРОТОКОРОВ ДЛЯ ОТОБРАЖЕНИЯ =====
    // Alpha/Gamma — слева, Beta/Delta — справа
    const displayProtocores = useMemo(() => {
        const order = { alpha: 0, gamma: 0, beta: 1, delta: 1 };
        return [...selectedProtocores].sort(
            (a, b) => (order[a.type] ?? 99) - (order[b.type] ?? 99),
        );
    }, [selectedProtocores]);

    // ===== ФУНКЦИИ =====
    // Открытие модалки для выбора протокора конкретного типа
    const showProtocoreModalForType = (type) => {
        setActiveProtocoreType(type);
        protocoreModalRef.current?.showModal();
    };

    // Функция для открытия модалки редактирования
    const showEditProtocoreModal = (protocore) => {
        setEditingProtocore(protocore);
        protocoreEditModalRef.current?.showModal(protocore);
    };

    // Сохранение протокоров карточки
    const saveProtocores = useCallback(
        (protocores) => {
            if (!cardId) return;
            saveCardProtocores(cardId, protocores);

            window.dispatchEvent(
                new CustomEvent("protocoresUpdated", {
                    detail: {cardId, protocores},
                }),
            );
        },
        [cardId],
    );

    // Проверка, можно ли добавить протокор
    const canAddProtocore = useCallback(
        (protocore) => {
            // 1. Проверка: максимум 2 протокора
            if (selectedProtocores.length >= 2) {
                alert("Maximum 2 protocores per card");
                return false;
            }

            // 2. Проверка: уже добавлен
            if (selectedProtocores.some((p) => p.id === protocore.id)) {
                alert("This protocore is already attached to this card");
                return false;
            }

            // 3. Проверка: протокор такого же типа уже добавлен
            if (selectedProtocores.some((p) => p.type === protocore.type)) {
                alert(`A ${protocore.type} protocore is already equipped on this card`);
                return false;
            }

            // 4. Проверка: совместимость с placement
            if (!cardPlacement) {
                alert("Card placement not found");
                return false;
            }

            const isSolar = cardPlacement === "solar";
            const isLunar = cardPlacement === "lunar";

            // Alpha и Beta — только для Solar
            if (
                (protocore.type === "alpha" || protocore.type === "beta") &&
                isLunar
            ) {
                alert(
                    `Alpha and Beta protocores can only be equipped on SOLAR cards. This card is ${cardPlacement.toUpperCase()}.`,
                );
                return false;
            }

            // Gamma и Delta — только для Lunar
            if (
                (protocore.type === "gamma" || protocore.type === "delta") &&
                isSolar
            ) {
                alert(
                    `Gamma and Delta protocores can only be equipped on LUNAR cards. This card is ${cardPlacement.toUpperCase()}.`,
                );
                return false;
            }

            // 5. Проверка: совместимость по стеллактуму
            if (cardStella && protocore.stellactrum !== cardStella) {
                alert(
                    `This protocore has ${protocore.stellactrum} stellactrum, but the card requires ${cardStella}.`,
                );
                return false;
            }

            return true;
        },
        [selectedProtocores, cardPlacement, cardStella],
    );

    // Добавить протокор
    const handleAddProtocore = useCallback(
        (protocoreId) => {
            const protocore = allProtocores.find((p) => p.id === protocoreId);
            if (!protocore) return;

            if (!canAddProtocore(protocore)) return;

            // Сначала удаляем протокор со всех карточек (если он где-то есть)
            removeProtocoreFromAllCards(protocoreId);

            // Затем добавляем на текущую карточку
            const updatedProtocores = [...selectedProtocores, protocore];
            setSelectedProtocores(updatedProtocores);
            saveProtocores(updatedProtocores);

            // Закрываем модалку и сбрасываем активный тип
            protocoreModalRef.current?.closeModal?.();
            setActiveProtocoreType(null);
        },
        [allProtocores, canAddProtocore, selectedProtocores, saveProtocores],
    );

    // Удалить протокор
    const handleRemoveProtocore = useCallback(
        (protocoreId) => {
            const updatedProtocores = selectedProtocores.filter(
                (p) => p.id !== protocoreId,
            );
            setSelectedProtocores(updatedProtocores);
            saveProtocores(updatedProtocores);
        },
        [selectedProtocores, saveProtocores],
    );

    // Обработчик обновления протокора после редактирования
    const handleProtocoreUpdate = useCallback(
        (updatedProtocore) => {
            if (!updatedProtocore) return;

            // Обновляем протокор в основном хранилище
            const allProtocoresList = getProtocores();
            const index = allProtocoresList.findIndex(
                (p) => p.id === updatedProtocore.id,
            );
            if (index !== -1) {
                allProtocoresList[index] = updatedProtocore;
                localStorage.setItem("protocores", JSON.stringify(allProtocoresList));
            }

            // Обновляем протокор во всех карточках
            updateProtocoreInAllCards(updatedProtocore);

            // Обновляем состояние
            setAllProtocores(getProtocores());
            setSelectedProtocores(getCardProtocores(cardId));

            // Отправляем событие
            window.dispatchEvent(new CustomEvent("protocoresUpdated"));

            setEditingProtocore(null);
        },
        [cardId],
    );

    // ===== ФИЛЬТРАЦИЯ ДОСТУПНЫХ ПРОТОКОРОВ =====
    const availableProtocores = useMemo(() => {
        // 1. Фильтруем по совместимости с карточкой (placement + stellactrum)
        const compatible = getCompatibleProtocores(
            allProtocores,
            cardPlacement,
            cardStella,
            selectedProtocores,
        );

        // 2. Фильтруем по активному типу (если модалка открыта для конкретного типа)
        const byType = activeProtocoreType
            ? compatible.filter((p) => p.type === activeProtocoreType)
            : compatible;

        // 3. Применяем фильтры
        const filtered = filterProtocores(byType);

        // 4. Применяем поиск
        if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            return sortProtocores(
                filtered.filter((protocore) => {
                    return (
                        protocore.type.toLowerCase().includes(searchLower) ||
                        protocore.mainStat.toLowerCase().includes(searchLower) ||
                        protocore.stellactrum.toLowerCase().includes(searchLower) ||
                        protocore.substats?.some((sub) =>
                            sub.stat.toLowerCase().includes(searchLower),
                        )
                    );
                }),
            );
        }

        // 5. Сортируем
        return sortProtocores(filtered);
    }, [
        allProtocores,
        cardPlacement,
        cardStella,
        selectedProtocores,
        activeProtocoreType,
        filterProtocores,
        searchQuery,
        sortProtocores,
    ]);

    const resetAllSettings = () => {
        clearSearch();
        clearFilters();
        clearSorting();
    };

    const getLimitMessage = () => {
        if (selectedProtocores.length >= 2) {
            return t('CardProtocores.textMaximum');
        }
        if (!cardPlacement) return "Loading...";

        const placementLabel = cardPlacement.toUpperCase();
        const allowedTypes =
            cardPlacement === "solar" ? "Alpha, Beta" : "Gamma, Delta";
        const stellaText = cardStella
            ? ` (${cardStella.charAt(0).toUpperCase() + cardStella.slice(1)})`
            : "";
        return `${placementLabel} ${t('CardProtocores.allowed')} ${allowedTypes}${stellaText}`;
    };

    if (!cardId) {
        return <div>Loading...</div>;
    }

    const typeName = activeProtocoreType
        ? activeProtocoreType.charAt(0).toUpperCase() + activeProtocoreType.slice(1)
        : '';

    const typeName2 = activeProtocoreType
        ? activeProtocoreType.charAt(0).toUpperCase() + activeProtocoreType.slice(1)
        : '';

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h4 className={styles.title}>{t('CardProtocores.titleContainer')}</h4>
                    <div className={styles.placementInfo}>{getLimitMessage()}</div>
                </div>

                <div className={styles.headerActions}>
                    <div className={styles.limitInfo}>
                        {selectedProtocores.length}/2
                    </div>

                    {/* Кнопки добавления протокоров по типам */}
                    <div className={styles.addButtonsContainer}>
                        {availableTypes.map((type) => {
                            const equipped = selectedProtocores.find((p) => p.type === type);
                            const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);

                            // Если слот занят — кнопка превращается в "Delete {Type}"
                            if (equipped) {
                                return (
                                    <button
                                        key={type}
                                        className={`${styles.addButton} ${styles.deleteButton}`}
                                        onClick={() => handleRemoveProtocore(equipped.id)}
                                        title={t('CardProtocores.deleteButtonPlaceholder', {typeLabel: typeLabel})}
                                    >
                                        {t('CardProtocores.deleteButton', {typeLabel: typeLabel})}
                                    </button>
                                );
                            }

                            // Иначе — "Add {Type}"
                            return (
                                <button
                                    key={type}
                                    className={styles.addButton}
                                    onClick={() => showProtocoreModalForType(type)}
                                    title={t('CardProtocores.addButtonPlaceholder', {typeLabel: typeLabel})}
                                >
                                    {t('CardProtocores.addButton', {typeLabel: typeLabel})}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <ModalWindow
                    ref={protocoreModalRef}
                    style={{ padding: 0 }}
                    title={t('CardProtocores.chooseTitle', { type: typeName })}
                    tag={
                        <div className={styles.modalInfo}>
                            <FilterSortBarProtocores
                                searchQuery={searchQuery}
                                onSearch={onSearch}
                                clearSearch={clearSearch}
                                sortCriteria={sortCriteria}
                                handleSortChange={handleSortChange}
                                clearSorting={clearSorting}
                                resetAllSettings={resetAllSettings}
                                isModalOpen={isModalOpen}
                                setIsModalOpen={setIsModalOpen}
                                applyFilters={applyFilters}
                                clearFilters={clearFilters}
                                storagePrefix="card"
                                filterModalRef={filterModalRef}
                            />

                            {availableProtocores.length === 0 && (
                                <div className={styles.noProtocores}>
                                    {allProtocores.length === 0 ? (
                                        <>
                                            {t('CardProtocores.zeroMessage1')}{" "}
                                            <NavLink
                                                className={({ isActive }) =>
                                                    `${styles.tabButton} ${isActive ? styles.active : ""}`
                                                }
                                                to="/my-account/my-protocores"
                                            >
                                                {t('CardProtocores.zeroMessage2')}
                                            </NavLink>{" "}
                                            {t('CardProtocores.zeroMessage3')}
                                        </>
                                    ) : (
                                        t('CardProtocores.notAvailableMessage', { type: typeName2 })
                                    )}
                                </div>
                            )}

                            <div className={styles.protocoreList}>
                                {availableProtocores.map((protocore) => {
                                    // Находим карточку для этого протокора
                                    const cardImage = findCardForProtocore(protocore.id);

                                    return (
                                        <button
                                            key={protocore.id}
                                            className={styles.dropdownItem}
                                            onClick={() => handleAddProtocore(protocore.id)}
                                        >
                                            <ProtocoreBlock
                                                protocore={protocore}
                                                hideChange={true}
                                                hideDelete={true}
                                                cardImage={cardImage}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    }
                />
            </div>

            {displayProtocores.length === 0 ? (
                <div className={styles.emptyState}>{t('CardProtocores.zeroProtocores')}</div>
            ) : (
                <div className={styles.protocoreList}>
                    {displayProtocores.map((protocore) => {
                        return (
                            <div key={protocore.id} className={styles.protocoreWrapper}>
                                <ProtocoreBlock
                                    protocore={protocore}
                                    onEdit={() => showEditProtocoreModal(protocore)}
                                    hideDelete={true}
                                    hideGoal={false}
                                    cardImage={currentCardImage}
                                />
                            </div>
                        );
                    })}
                </div>
            )}

            <ModalWindowProtocore
                ref={protocoreEditModalRef}
                title={t('CardProtocores.titleModalProtocore')}
                onUpdate={handleProtocoreUpdate}
            />
        </div>
    );
}

export default CardProtocores;
