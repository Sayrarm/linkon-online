import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import styles from "./AccountSwitcher.module.css";
import {
  saveSlotData,
  getSlot,
  deleteSlot,
  renameSlot,
  createEmptySlot,
  getCurrentDataObject,
  applySlotData,
  validateImportFile,
  reloadWithDelay,
} from "@localstorage";
import { notifyActiveAccountChanged, notifySlotUpdated } from "@hooks";

const ACTIVE_SLOT_KEY = "activeAccountSlot";

const SLOTS = [
  { id: "account-1", label: "Account 1" },
  { id: "account-2", label: "Account 2" },
];

// Стабильная сериализация (сортирует ключи, чтобы {a:1, b:2} и {b:2, a:1} были равны)
function stableStringify(obj) {
  if (obj === null || typeof obj !== "object") {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return "[" + obj.map(stableStringify).join(",") + "]";
  }
  const keys = Object.keys(obj).sort();
  return (
    "{" +
    keys
      .map((key) => JSON.stringify(key) + ":" + stableStringify(obj[key]))
      .join(",") +
    "}"
  );
}

function isDataEqual(obj1, obj2) {
  return stableStringify(obj1) === stableStringify(obj2);
}

/**
 * Сохраняет данные в слот. Меняет updatedAt ТОЛЬКО если данные реально изменились.
 */
async function saveCurrentStateToSlot(slotId, dataToSave = null) {
  const existing = await getSlot(slotId);
  const data = dataToSave !== null ? dataToSave : getCurrentDataObject();

  // Если данные идентичны тем, что уже в слоте — выходим, не трогая IndexedDB
  if (existing && isDataEqual(data, existing.data)) {
    return { totalItems: Object.keys(data).length };
  }

  await saveSlotData(slotId, {
    name: existing?.name ?? slotId,
    fileName: existing?.fileName ?? null,
    data,
  });

  return { totalItems: Object.keys(data).length };
}

function AccountSlot({ slot, isActive, onSwitchRequest }) {
  const { t } = useTranslation();
  const [meta, setMeta] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  const inputRef = useRef(null);
  const nameInputRef = useRef(null);

  const refreshMeta = useCallback(async () => {
    const data = await getSlot(slot.id);
    if (!data) {
      setMeta(null);
      return;
    }
    setMeta({
      name: data.name || slot.label,
      fileName: data.fileName,
      updatedAt: data.updatedAt,
      count: data.data ? Object.keys(data.data).length : 0,
      isEmpty: !data.data || Object.keys(data.data).length === 0,
    });
  }, [slot.id, slot.label]);

  useEffect(() => {
    void refreshMeta();
  }, [refreshMeta]);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const startEditName = () => {
    if (!meta) return;
    setNameDraft(meta.name || slot.label);
    setIsEditingName(true);
  };

  const cancelEditName = () => {
    setIsEditingName(false);
    setNameDraft("");
  };

  const commitEditName = async () => {
    if (!meta) {
      cancelEditName();
      return;
    }
    const trimmed = nameDraft.trim();
    const finalName = trimmed || slot.label;
    if (finalName === meta.name) {
      cancelEditName();
      return;
    }
    try {
      setIsBusy(true);
      await renameSlot(slot.id, finalName);
      await refreshMeta();
      notifySlotUpdated(slot.id);
    } catch (err) {
      console.error(err);
      alert(t("AccountSwitcher.failedToRename", { message: err.message }));
    } finally {
      setIsBusy(false);
      cancelEditName();
    }
  };

  const handleNameKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEditName();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEditName();
    }
  };

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setIsBusy(true);
      const text = await file.text();
      const content = JSON.parse(text);
      const keys = validateImportFile(content);

      const existing = await getSlot(slot.id);
      const name = existing?.name || slot.label;

      await saveSlotData(slot.id, {
        name,
        fileName: file.name,
        data: content.data,
      });

      await refreshMeta();
      notifySlotUpdated(slot.id);

      const applyNow = window.confirm(
        t("AccountSwitcher.fileSaved", { name, count: keys.length }),
      );

      if (applyNow) {
        await onSwitchRequest(slot.id);
      }
    } catch (err) {
      console.error(err);
      alert(t("AccountSwitcher.failedToSaveFile", { message: err.message }));
    } finally {
      setIsBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleActivate = () => {
    if (isActive) return handleSaveCurrent();
    onSwitchRequest(slot.id);
  };

  const handleSaveCurrent = async () => {
    try {
      setIsBusy(true);
      const { totalItems } = await saveCurrentStateToSlot(slot.id);
      await refreshMeta();
      notifySlotUpdated(slot.id);
      alert(
        t("AccountSwitcher.savedItems", {
          count: totalItems,
          name: meta?.name || slot.label,
        }),
      );
    } catch (err) {
      alert(t("AccountSwitcher.failedToSave", { message: err.message }));
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        t("AccountSwitcher.removeConfirm", { name: meta?.name || slot.label }),
      )
    )
      return;

    try {
      await deleteSlot(slot.id);
      setMeta(null);
    } catch (err) {
      alert(t("AccountSwitcher.failedToDelete", { message: err.message }));
    }
  };

  const displayName = meta?.name || slot.label;

  const renderFileInfo = () => {
    if (!meta) {
      return (
        <div className={styles.emptyState}>
          {t("AccountSwitcher.noDataSaved")}
        </div>
      );
    }
    if (meta.isEmpty) {
      return (
        <div className={styles.fileInfo}>
          <div className={styles.fileName}>
            {t("AccountSwitcher.newAccountEmpty")}
          </div>
          <div className={styles.fileMeta}>
            {t("AccountSwitcher.itemsCount", {
              n: 0,
              date: new Date(meta.updatedAt).toLocaleString(),
            })}
          </div>
        </div>
      );
    }
    return (
      <div className={styles.fileInfo}>
        <div className={styles.fileName} title={meta.fileName}>
          📄 {meta.fileName || t("AccountSwitcher.noFileName")}
        </div>
        <div className={styles.fileMeta}>
          {t("AccountSwitcher.itemsCount", {
            n: meta.count,
            date: new Date(meta.updatedAt).toLocaleString(),
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`${styles.accountCard} ${isActive ? styles.accountCardActive : ""}`}
    >
      <div className={styles.accountHeader}>
        <span className={styles.accountIcon}>👤</span>
        {isEditingName ? (
          <input
            ref={nameInputRef}
            className={styles.nameInput}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={commitEditName}
            onKeyDown={handleNameKeyDown}
            maxLength={40}
            disabled={isBusy}
          />
        ) : (
          <h4
            className={styles.accountTitle}
            onClick={meta ? startEditName : undefined}
            title={
              meta
                ? t("AccountSwitcher.clickToRename")
                : t("AccountSwitcher.activateToCreate")
            }
            style={{ cursor: meta ? "text" : "default" }}
          >
            {displayName}
          </h4>
        )}
        {isActive && (
          <span className={styles.activeBadge}>
            {t("AccountSwitcher.activeBadge")}
          </span>
        )}
        {meta && !isEditingName && (
          <button
            className={styles.iconButton}
            onClick={startEditName}
            title={t("AccountSwitcher.rename")}
            disabled={isBusy}
            type="button"
          >
            ✏️
          </button>
        )}
      </div>
      {renderFileInfo()}
      <div className={styles.buttonRow}>
        <button
          className={`${styles.btn} ${isActive ? styles.btnPrimary : styles.btnActivate}`}
          onClick={handleActivate}
          disabled={isBusy}
          title={
            !meta && !isActive ? t("AccountSwitcher.createAccountHint") : ""
          }
        >
          {isBusy
            ? t("AccountSwitcher.busy")
            : isActive
              ? t("AccountSwitcher.saveCurrent")
              : meta
                ? t("AccountSwitcher.activate")
                : t("AccountSwitcher.createAndActivate")}
        </button>
        <button
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={() => inputRef.current?.click()}
          disabled={isBusy}
        >
          {meta
            ? t("AccountSwitcher.replaceFile")
            : t("AccountSwitcher.uploadFile")}
        </button>
        {meta && !isActive && (
          <button
            className={`${styles.btn} ${styles.btnDanger}`}
            onClick={handleDelete}
            disabled={isBusy}
            title={t("AccountSwitcher.removeSavedAccount")}
          >
            🗑️
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleUpload}
        style={{ display: "none" }}
      />
    </div>
  );
}

function AccountSwitcher() {
  const { t } = useTranslation();
  const [activeSlot, setActiveSlot] = useState(
    () => localStorage.getItem(ACTIVE_SLOT_KEY) || null,
  );

  const activeSlotRef = useRef(activeSlot);
  useEffect(() => {
    activeSlotRef.current = activeSlot;
  }, [activeSlot]);

  const switchingRef = useRef(false);
  const saveApi = useRef({ schedule: () => {}, cancel: () => {} });

  const switchToSlot = async (
    targetSlotId,
    { skipSaveCurrent = false } = {},
  ) => {
    switchingRef.current = true;
    try {
      saveApi.current.cancel();

      if (!skipSaveCurrent && activeSlot && activeSlot !== targetSlotId) {
        const currentDataSnapshot = getCurrentDataObject();
        await saveCurrentStateToSlot(activeSlot, currentDataSnapshot);
        notifySlotUpdated(activeSlot);
      }

      let target = await getSlot(targetSlotId);
      let createdEmpty = false;

      if (!target) {
        const defaultLabel =
          SLOTS.find((s) => s.id === targetSlotId)?.label || targetSlotId;
        target = await createEmptySlot(targetSlotId, defaultLabel);
        createdEmpty = true;
        notifySlotUpdated(targetSlotId);
      }

      const isEmpty = !target.data || Object.keys(target.data).length === 0;

      const confirmMessage = createdEmpty
        ? t("AccountSwitcher.createNewConfirm", { name: target.name })
        : isEmpty
          ? t("AccountSwitcher.switchEmptyConfirm", { name: target.name })
          : t("AccountSwitcher.switchConfirm", {
              name: target.name,
              fileName: target.fileName || t("AccountSwitcher.noFileName"),
              count: Object.keys(target.data).length,
              date: new Date(target.updatedAt).toLocaleString(),
            });

      if (!window.confirm(confirmMessage)) {
        if (createdEmpty) {
          await deleteSlot(targetSlotId);
          notifySlotUpdated(targetSlotId);
        }
        return;
      }

      saveApi.current.cancel();
      const { cleared, imported } = applySlotData(target);

      localStorage.setItem(ACTIVE_SLOT_KEY, targetSlotId);
      setActiveSlot(targetSlotId);
      notifyActiveAccountChanged();

      alert(
        t("AccountSwitcher.switched", { name: target.name, cleared, imported }),
      );
      reloadWithDelay(1000);
    } catch (err) {
      console.error(err);
      alert(t("AccountSwitcher.failedToSwitch", { message: err.message }));
    } finally {
      switchingRef.current = false;
    }
  };

  // Дебаунс-автосейв
  useEffect(() => {
    let timer = null;

    const scheduleSave = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (switchingRef.current) return;
        const slotId = activeSlotRef.current;
        if (!slotId) return;

        saveCurrentStateToSlot(slotId)
          .then(() => notifySlotUpdated(slotId))
          .catch(() => {});
      }, 2000);
    };

    const cancelSave = () => {
      clearTimeout(timer);
    };

    saveApi.current = { schedule: scheduleSave, cancel: cancelSave };

    const origSet = Storage.prototype.setItem;
    const origRemove = Storage.prototype.removeItem;

    Storage.prototype.setItem = function (...args) {
      origSet.apply(this, args);
      scheduleSave();
    };
    Storage.prototype.removeItem = function (...args) {
      origRemove.apply(this, args);
      scheduleSave();
    };

    return () => {
      Storage.prototype.setItem = origSet;
      Storage.prototype.removeItem = origRemove;
      cancelSave();
      saveApi.current = { schedule: () => {}, cancel: () => {} };
    };
  }, []);

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>{t("AccountSwitcher.title")}</h3>
      <p className={styles.subtitle}>{t("AccountSwitcher.subtitle")}</p>
      <div className={styles.accountsGrid}>
        {SLOTS.map((slot) => (
          <AccountSlot
            key={slot.id}
            slot={slot}
            isActive={activeSlot === slot.id}
            onSwitchRequest={switchToSlot}
          />
        ))}
      </div>
      <div className={styles.warning}>{t("AccountSwitcher.warning")}</div>
    </div>
  );
}

export default AccountSwitcher;
