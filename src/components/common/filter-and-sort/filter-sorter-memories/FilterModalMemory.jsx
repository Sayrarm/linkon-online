import {useEffect, useState, forwardRef, useImperativeHandle} from "react";
import {Modal, Checkbox, Select, Tag, Button} from "antd";
import {
    getRarityFilter,
    saveRarityFilter,
    getPlacementFilter,
    savePlacementFilter,
    getTalentFilter,
    saveTalentFilter,
    getStellaFilter,
    saveStellaFilter,
    getAvailabilityFilter,
    saveAvailabilityFilter,
    getObtainFilter,
    saveObtainFilter,
    clearAllFilters,
    getFilterKeys,
    getEventStandardFilter,
    saveEventStandardFilter,
} from "@localstorage";
import {useTranslation} from "react-i18next";

const FilterModalMemory = forwardRef(
    ({open, onClose, onFilter, onClearFilters, storagePrefix = ""}, ref) => {
        const filterKeys = getFilterKeys(storagePrefix);
        const {t} = useTranslation();

        // Состояния для каждого фильтра с загрузкой из localStorage
        const [rarity, setRarity] = useState(() => getRarityFilter(storagePrefix));
        const [placement, setPlacement] = useState(() =>
            getPlacementFilter(storagePrefix),
        );
        const [talent, setTalent] = useState(() => getTalentFilter(storagePrefix));
        const [stella, setStella] = useState(() => getStellaFilter(storagePrefix));
        const [obtain, setObtain] = useState(() => getObtainFilter(storagePrefix));
        const [eventStandard, setEventStandard] = useState(() => getEventStandardFilter(storagePrefix));
        const [availability, setAvailability] = useState(() =>
            getAvailabilityFilter(storagePrefix),
        );

        // Сохраняем в localStorage при изменении
        useEffect(() => {
            saveRarityFilter(storagePrefix, rarity);
        }, [rarity, storagePrefix]);

        useEffect(() => {
            savePlacementFilter(storagePrefix, placement);
        }, [placement, storagePrefix]);

        useEffect(() => {
            saveTalentFilter(storagePrefix, talent);
        }, [talent, storagePrefix]);

        useEffect(() => {
            saveStellaFilter(storagePrefix, stella);
        }, [stella, storagePrefix]);

        useEffect(() => {
            saveAvailabilityFilter(storagePrefix, availability);
        }, [availability, storagePrefix]);

        useEffect(() => {
            saveObtainFilter(storagePrefix, obtain);
        }, [obtain, storagePrefix]);

        useEffect(() => {
            saveEventStandardFilter(storagePrefix, eventStandard);
        }, [eventStandard, storagePrefix]);

        // ЭКСПОРТИРУЕМ ФУНКЦИЮ ДЛЯ ВНЕШНЕГО ВЫЗОВА
        useImperativeHandle(ref, () => ({
            clearAll: () => {
                // Очищаем локальные состояния
                setRarity([]);
                setPlacement([]);
                setTalent([]);
                setStella([]);
                setAvailability([]);
                setObtain([]);
                setEventStandard([]);

                // Очищаем localStorage через сервис
                clearAllFilters(storagePrefix);

                // Вызываем функцию очистки из родителя
                if (onClearFilters) {
                    onClearFilters();
                }
            },
        }));

        const optionsRarity = [
            {label: "5-star", value: "5-star"},
            {label: "4-star", value: "4-star"},
            {label: "3-star", value: "3-star"},
        ];
        const optionsPlace = [
            {label: "Solar", value: "solar"},
            {label: "Lunar", value: "lunar"},
        ];
        const optionsTalent = [
            {label: "ATK", value: "atk"},
            {label: "DEF", value: "def"},
            {label: "HP", value: "hp"},
        ];

      const getStellactrumColor = (color) => {
        const colors = {
          emerald: "#50c878",
          amber: "#ffbf00",
          violet: "#8b00ff",
          pearl: "#e379ff",
          sapphire: "#5193fd",
          ruby: "#8e1111",
        };
        return colors[color] || "#ffffff";
      };

        const optionsStella = [
          { value: "emerald", label: "emerald" },
          { value: "sapphire", label: "sapphire" },
          { value: "violet", label: "violet" },
          { value: "amber", label: "amber" },
          { value: "ruby", label: "ruby" },
          { value: "pearl", label: "pearl" },
        ].map(({ value, label }) => ({
          value,
          label: (
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  display: "inline-block",
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  backgroundColor: getStellactrumColor(value),
                  border: "1px solid #d9d9d9",
                  flexShrink: 0,
                }}
              />
              {label.charAt(0).toUpperCase() + label.slice(1)}
            </span>
          ),
        }));

        const optionsObtain = [
          { value: "xspace-echo", label: "Xspace Echo" },
          { value: "limited-banner", label: "Limited Banner" },
          { value: "wishing-well", label: "Wishing Well" },
          { value: "galaxy-explorer", label: "Galaxy Explorer" },
          { value: "promise", label: "Promise" },
          { value: "10-days-with-you", label: "10 Days With You" },
          { value: "heartfelt-gift", label: "Heartfelt Gift" },
          { value: "birthday-event", label: "Birthday Event" },
          { value: "branch-event", label: "Branch Event" },
          { value: "myth-event", label: "Myth Event" },
          { value: "companion-rehearsal", label: "Companion Rehearsal" },
          { value: "oracle-of-stars", label: "Oracle Of Stars" },
          { value: "fondness-treasure", label: "Fondness Treasure" },
          { value: "illusia-locus", label: "Illusia Locus" },
          { value: "festive-blessing", label: "Festive Blessing" },
          { value: "sweetie-silk", label: "Sweetie Silk" },
          { value: "touring-in-love", label: "Touring In Love" },
          { value: "somnia-susurrata", label: "Somnia Susurrata" },
        ];

        const optionsAvailability = [
            {label: t('FilterModalMemory.available'), value: "available"},
            {label: t('FilterModalMemory.notAvailable'), value: "notAvailable"},
        ];

        const optionsEventStandard = [
            {label: t('FilterModalMemory.event'), value: "event-memories"},
            {label: t('FilterModalMemory.standard'), value: "standard-memories"},
        ];

      const tagRender = (props) => {
        const { label, closable, onClose } = props;

        const onPreventMouseDown = (event) => {
          event.preventDefault();
          event.stopPropagation();
        };

        return (
          <Tag
            onMouseDown={onPreventMouseDown}
            closable={closable}
            onClose={onClose}
            style={{
              marginInlineEnd: 4,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {label}
          </Tag>
        );
      };

        // Обработчики изменений
        const handleRarityChange = (checkedValues) => {
            setRarity(checkedValues);
        };

        const handlePlacementChange = (checkedValues) => {
            setPlacement(checkedValues);
        };

        const handleTalentChange = (checkedValues) => {
            setTalent(checkedValues);
        };

        const handleAvailabilityChange = (checkedValues) => {
            setAvailability(checkedValues);
        };

        const handleEventStandardChange = (checkedValues) => {
            setEventStandard(checkedValues);
        };

        const handleClear = () => {
            // Очищаем локальные состояния
            setRarity([]);
            setPlacement([]);
            setTalent([]);
            setStella([]);
            setAvailability([]);
            setObtain([]);
            setEventStandard([]);

            // Очищаем localStorage через сервис
            clearAllFilters(storagePrefix);

            // Вызываем функцию очистки из родителя
            if (onClearFilters) {
                onClearFilters();
            }
        };

        const handleOk = () => {
            const filters = {
                rarity: rarity,
                placement: placement,
                talent: talent,
                stella: stella,
                availability: availability || [],
                obtain: obtain || [],
                eventStandard: eventStandard || [],
            };

            onFilter(filters);
            onClose();
        };

        return (
            <Modal
                title={t('FilterModalMemory.titleModal')}
                open={open}
                onOk={handleOk}
                onCancel={onClose}
                width={400}
            >
                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.rarity')} </span>
                    <Checkbox.Group
                        options={optionsRarity}
                        value={rarity}
                        onChange={handleRarityChange}
                    />
                </div>

                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.placement')} </span>
                    <Checkbox.Group
                        options={optionsPlace}
                        value={placement}
                        onChange={handlePlacementChange}
                    />
                </div>

                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.talent')} </span>
                    <Checkbox.Group
                        options={optionsTalent}
                        value={talent}
                        onChange={handleTalentChange}
                    />
                </div>

                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.availability')} </span>
                    <Checkbox.Group
                        options={optionsAvailability}
                        value={availability}
                        onChange={handleAvailabilityChange}
                    />
                </div>

                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.stella')} </span>
                    <Select
                        tagRender={tagRender}
                        mode="multiple"
                        value={stella}
                        onChange={setStella}
                        style={{width: "100%"}}
                        options={optionsStella}
                    />
                </div>
                ------------------------------------------------------

                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.obtain')} </span>
                    <Select
                        mode="multiple"
                        value={obtain}
                        onChange={setObtain}
                        style={{width: "100%"}}
                        options={optionsObtain}
                    />
                </div>

                <div style={{marginBottom: 15}}>
                    <span>{t('FilterModalMemory.memory')} </span>
                    <Checkbox.Group
                        options={optionsEventStandard}
                        value={eventStandard}
                        onChange={handleEventStandardChange}
                    />
                </div>

                <Button onClick={handleClear}>{t('FilterModalMemory.clear')}</Button>
            </Modal>
        );
    },
);

export default FilterModalMemory;
