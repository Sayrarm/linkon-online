import { useEffect, useState, forwardRef, useImperativeHandle } from "react";
import { Modal, Checkbox, Select, Tag, Button } from "antd";
import { protocoreTypes } from "@data";
import {
  getTypesFilter,
  saveTypesFilter,
  getStellactrumFilter,
  saveStellactrumFilter,
  getLevelsFilter,
  saveLevelsFilter,
  getMainStatsFilter,
  saveMainStatsFilter,
  getSubStatsFilter,
  saveSubStatsFilter,
  getStatusFilter,
  saveStatusFilter,
  clearAllProtocoreFilters,
  getProtocoreFilterKeysByPrefix,
} from "@localstorage";
import { useTranslation } from "react-i18next";

const FilterModalProtocore = forwardRef(
  ({ open, onClose, onFilter, onClearFilters, storagePrefix = "" }, ref) => {
    const filterKeys = getProtocoreFilterKeysByPrefix(storagePrefix);
    const { t } = useTranslation();


      const [types, setTypes] = useState(() => getTypesFilter(storagePrefix));
    const [stellactrum, setStellactrum] = useState(() =>
      getStellactrumFilter(storagePrefix),
    );
    const [levels, setLevels] = useState(() => getLevelsFilter(storagePrefix));
    const [mainStats, setMainStats] = useState(() =>
      getMainStatsFilter(storagePrefix),
    );
    const [subStats, setSubStats] = useState(() =>
      getSubStatsFilter(storagePrefix),
    );
    const [status, setStatus] = useState(() => getStatusFilter(storagePrefix));

    useEffect(() => {
      saveTypesFilter(storagePrefix, types);
    }, [types, storagePrefix]);

    useEffect(() => {
      saveStellactrumFilter(storagePrefix, stellactrum);
    }, [stellactrum, storagePrefix]);

    useEffect(() => {
      saveLevelsFilter(storagePrefix, levels);
    }, [levels, storagePrefix]);

    useEffect(() => {
      saveMainStatsFilter(storagePrefix, mainStats);
    }, [mainStats, storagePrefix]);

    useEffect(() => {
      saveSubStatsFilter(storagePrefix, subStats);
    }, [subStats, storagePrefix]);

    useEffect(() => {
      saveStatusFilter(storagePrefix, status);
    }, [status, storagePrefix]);

    useImperativeHandle(ref, () => ({
      clearAll: () => {
        setTypes([]);
        setStellactrum([]);
        setLevels([]);
        setMainStats([]);
        setStatus([]);
        setSubStats([]);

        clearAllProtocoreFilters(storagePrefix);

        if (onClearFilters) {
          onClearFilters();
        }
      },
    }));

    const protocoreTypeKeys = Object.keys(protocoreTypes);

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

    const stellactrumColors = [
      { value: "emerald", label: "Emerald" },
      { value: "sapphire", label: "Sapphire" },
      { value: "violet", label: "Violet" },
      { value: "amber", label: "Amber" },
      { value: "ruby", label: "Ruby" },
      { value: "pearl", label: "Pearl" },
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
          {label}
        </span>
      ),
    }));

    const levelOptions = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    const mainStatOptions = [
      "HP",
      "ATK",
      "DEF",
      "ATK Bonus",
      "HP Bonus",
      "DEF Bonus",
      "CRIT Rate",
      "CRIT DMG",
      "DMG Boost to Weakened",
      "Oath's Strength",
      "Oath Recovery Boost",
      "Expedited Energy Boost",
    ];
    const subStatOptions = [
      "HP",
      "ATK",
      "DEF",
      "ATK Bonus",
      "HP Bonus",
      "DEF Bonus",
      "CRIT Rate",
      "CRIT DMG",
      "DMG Boost to Weakened",
      "Oath's Strength",
    ];
    const statusOptions = [
      { label: t('FilterModalProtocore.equipped'), value: "equipped" },
      { label: t('FilterModalProtocore.free'), value: "free" },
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

    const handleOk = () => {
      const filters = {
        types: types,
        stellactrum: stellactrum,
        levels: levels,
        mainStats: mainStats,
        subStats: subStats,
        status: status || [],
      };
      onFilter(filters);
      onClose();
    };

    const handleClear = () => {
      setTypes([]);
      setStellactrum([]);
      setLevels([]);
      setMainStats([]);
      setSubStats([]);
      setStatus([]);

      clearAllProtocoreFilters(storagePrefix);

      if (onClearFilters) {
        onClearFilters();
      }
    };

    return (
      <Modal
        title={t('FilterModalProtocore.filterTitle')}
        open={open}
        onOk={handleOk}
        onCancel={onClose}
        width={450}
      >
        <div style={{ marginBottom: 15 }}>
          <span>{t('FilterModalProtocore.type')} </span>
          <Checkbox.Group
            options={protocoreTypeKeys.map((key) => ({
              label: protocoreTypes[key].name,
              value: key,
            }))}
            value={types}
            onChange={setTypes}
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <span>{t('FilterModalProtocore.level')} </span>
          <Checkbox.Group
            options={levelOptions.map((l) => ({
              label: `Lv. ${l}`,
              value: String(l),
            }))}
            value={levels}
            onChange={setLevels}
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <span>{t('FilterModalProtocore.mainStat')} </span>
          <Checkbox.Group
            options={mainStatOptions.map((stat) => ({
              label: stat,
              value: stat,
            }))}
            value={mainStats}
            onChange={setMainStats}
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <span>{t('FilterModalProtocore.subStat')} </span>
          <Checkbox.Group
            options={subStatOptions.map((stat) => ({
              label: stat,
              value: stat,
            }))}
            value={subStats}
            onChange={setSubStats}
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <span>{t('FilterModalProtocore.status')} </span>
          <Checkbox.Group
            options={statusOptions}
            value={status}
            onChange={setStatus}
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <span>{t('FilterModalProtocore.stella')} </span>
          <Select
            tagRender={tagRender}
            mode="multiple"
            value={stellactrum}
            onChange={setStellactrum}
            style={{ width: "100%" }}
            placeholder={t('FilterModalProtocore.stellaPlaceholder')}
            options={stellactrumColors}
          />
        </div>

        <Button onClick={handleClear}>{t('FilterModalProtocore.clear')}</Button>
      </Modal>
    );
  },
);

export default FilterModalProtocore;
