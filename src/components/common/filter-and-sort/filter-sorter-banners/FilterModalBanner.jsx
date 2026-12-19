import { useState, forwardRef, useImperativeHandle } from "react";
import { Modal, Checkbox, Button } from "antd";
import {
  getBannerFilters,
  saveBannerFilters,
  clearAllBannerFilters,
} from "@localstorage";
import { useTranslation } from "react-i18next";

const FilterModalBanner = forwardRef(
  ({ open, onClose, onFilter, onClearFilters, storagePrefix = "" }, ref) => {
    const { t } = useTranslation();

    const [type, setType] = useState(
      () => getBannerFilters(storagePrefix).type || [],
    );
    const [newRerun, setNewRerun] = useState(
      () => getBannerFilters(storagePrefix).newRerun || [],
    );
    const [availability, setAvailability] = useState(
      () => getBannerFilters(storagePrefix).availability || [],
    );

    const persist = (next) => saveBannerFilters(storagePrefix, next);

    useImperativeHandle(ref, () => ({
      clearAll: () => {
        setType([]);
        setNewRerun([]);
        setAvailability([]);
        clearAllBannerFilters(storagePrefix);
        if (onClearFilters) onClearFilters();
      },
    }));

    const optionsType = [
      { label: t("FilterModalBanner.standard"), value: "standard" },
      { label: t("FilterModalBanner.multi"), value: "multi" },
      { label: t("FilterModalBanner.myth"), value: "myth" },
      { label: t("FilterModalBanner.solo"), value: "solo" },
      { label: t("FilterModalBanner.birthday"), value: "birthday" },
    ];

    const optionsNewRerun = [
      { label: t("FilterModalBanner.new"), value: "new" },
      { label: t("FilterModalBanner.rerun"), value: "rerun" },
    ];

    const optionsAvailability = [
      { label: t("FilterModalBanner.active"), value: "active" },
      { label: t("FilterModalBanner.inactive"), value: "inactive" },
    ];

    const handleTypeChange = (v) => {
      setType(v);
      persist({ type: v, newRerun, availability });
    };
    const handleNewRerunChange = (v) => {
      setNewRerun(v);
      persist({ type, newRerun: v, availability });
    };
    const handleAvailabilityChange = (v) => {
      setAvailability(v);
      persist({ type, newRerun, availability: v });
    };

    const handleClear = () => {
      setType([]);
      setNewRerun([]);
      setAvailability([]);
      clearAllBannerFilters(storagePrefix);
      if (onClearFilters) onClearFilters();
    };

    const handleOk = () => {
      onFilter({ type, newRerun, availability });
      onClose();
    };

    return (
      <Modal
        title={t("FilterModalBanner.titleModal")}
        open={open}
        onOk={handleOk}
        onCancel={onClose}
        width={400}
      >
        <div style={{ marginBottom: 15 }}>
          <span>{t("FilterModalBanner.type")} </span>
          <Checkbox.Group
            options={optionsType}
            value={type}
            onChange={handleTypeChange}
          />
        </div>
        <div style={{ marginBottom: 15 }}>
          <span>{t("FilterModalBanner.newRerun")} </span>
          <Checkbox.Group
            options={optionsNewRerun}
            value={newRerun}
            onChange={handleNewRerunChange}
          />
        </div>
        <div style={{ marginBottom: 15 }}>
          <span>{t("FilterModalBanner.availability")} </span>
          <Checkbox.Group
            options={optionsAvailability}
            value={availability}
            onChange={handleAvailabilityChange}
          />
        </div>
        <Button onClick={handleClear}>{t("FilterModalBanner.clear")}</Button>
      </Modal>
    );
  },
);

export default FilterModalBanner;
