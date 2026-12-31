import React, {
  useState,
  useImperativeHandle,
  forwardRef,
  useContext,
  useMemo,
} from "react";
import { Button, Modal, Select, InputNumber, Form, Space } from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  HolderOutlined,
} from "@ant-design/icons";
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { protocoreTypes } from "@data";
import {
  addProtocore,
  updateProtocore,
  updateProtocoreInAllCards,
} from "@localstorage";
import { useTranslation } from "react-i18next";

const RowContext = React.createContext({});

const DragHandle = () => {
  const { setActivatorNodeRef, listeners, attributes } = useContext(RowContext);
  return (
    <Button
      type="text"
      size="small"
      icon={<HolderOutlined />}
      style={{ cursor: "move", color: "#8c8c8c" }}
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
    />
  );
};

const SortableItem = ({ id, children }) => {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: "relative", zIndex: 9999 } : {}),
  };

  const contextValue = useMemo(
    () => ({ setActivatorNodeRef, listeners, attributes }),
    [setActivatorNodeRef, listeners, attributes],
  );

  return (
    <RowContext.Provider value={contextValue}>
      <div ref={setNodeRef} style={style}>
        {children}
      </div>
    </RowContext.Provider>
  );
};

const ModalWindowProtocore = forwardRef((props, ref) => {
  const {
    title = "Title",
    tag = null,
    onSave = () => {},
    onUpdate = () => {},
  } = props;

  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [editingProtocore, setEditingProtocore] = useState(null);

  const [form] = Form.useForm();
  const { t } = useTranslation();

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 1 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 50, // удержание 50 мс для активации
        tolerance: 30, // допустимое смещение пальца 5px, превышение отменяет
      },
    }),
  );

  const protocoreTypeKeys = Object.keys(protocoreTypes);
  const stellactrumColors = [
    "emerald",
    "amber",
    "violet",
    "pearl",
    "sapphire",
    "ruby",
  ];

  const getAvailableMainStatsForType = (typeKey) => {
    if (!typeKey) return [];
    const typeData = protocoreTypes[typeKey];
    if (!typeData) return [];
    return typeData.mainStats.map((stat) => stat.name);
  };

  const substats = [
    { label: "HP", type: "flat" },
    { label: "ATK", type: "flat" },
    { label: "DEF", type: "flat" },
    { label: "ATK Bonus", type: "percent" },
    { label: "HP Bonus", type: "percent" },
    { label: "DEF Bonus", type: "percent" },
    { label: "CRIT Rate", type: "percent" },
    { label: "CRIT DMG", type: "percent" },
    { label: "DMG Boost to Weakened", type: "percent" },
    { label: "Oath's Strength", type: "percent" },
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

  const getMainStatValue = (typeKey, level, statName) => {
    if (!typeKey || !statName || level === undefined) return null;
    const typeData = protocoreTypes[typeKey];
    if (!typeData) return null;
    const statData = typeData.mainStats.find((stat) => stat.name === statName);
    if (!statData) return null;
    return statData.values[level] || null;
  };

  useImperativeHandle(ref, () => ({
    showModal: (protocore = null) => {
      setOpen(true);
      setEditingProtocore(protocore);

      setTimeout(() => {
        if (protocore) {
          setSelectedType(protocore.type);
          form.setFieldsValue({
            type: protocore.type,
            stellactrum: protocore.stellactrum,
            level: protocore.level,
            mainStat: protocore.mainStat,
            mainStatValue: protocore.mainStatValue,
            substats: protocore.substats.map((s) => ({
              stat: s.stat,
              value: s.value,
            })),
          });
        } else {
          setSelectedType(null);
          form.resetFields();
          form.setFieldsValue({
            substats: [{ stat: null, value: null }],
          });
        }
      }, 0);
    },
  }));

  const updateMainStatValue = () => {
    const type = form.getFieldValue("type");
    const level = form.getFieldValue("level");
    const mainStat = form.getFieldValue("mainStat");
    if (type && level !== undefined && mainStat) {
      const value = getMainStatValue(type, level, mainStat);
      if (value !== null) {
        form.setFieldsValue({ mainStatValue: value });
      }
    }
  };

  const handleTypeChange = (type) => {
    setSelectedType(type);
    if (!type) {
      form.setFieldsValue({ mainStat: undefined, mainStatValue: undefined });
      return;
    }
    const availableStats = getAvailableMainStatsForType(type);
    if (availableStats.length > 0) {
      if (availableStats.length === 1) {
        const mainStat = availableStats[0];
        const level = form.getFieldValue("level");
        form.setFieldsValue({ mainStat: mainStat });
        if (level !== undefined && level !== null) {
          const value = getMainStatValue(type, level, mainStat);
          if (value !== null) {
            form.setFieldsValue({ mainStatValue: value });
          }
        }
      } else {
        form.setFieldsValue({ mainStat: undefined, mainStatValue: undefined });
      }
    }
  };

  const handleOk = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();

      const substatsWithValues = values.substats
        .filter(
          (item) =>
            item.stat !== null && item.stat !== undefined && item.stat !== "",
        )
        .map((item) => {
          const statInfo = substats.find((s) => s.label === item.stat);
          return {
            stat: item.stat,
            value: item.value,
            type: statInfo?.type || "flat",
          };
        });

      const protocoreData = {
        id: editingProtocore ? editingProtocore.id : Date.now(),
        type: values.type,
        stellactrum: values.stellactrum,
        level: values.level,
        mainStat: values.mainStat,
        mainStatValue: values.mainStatValue,
        substats: substatsWithValues,
        createdAt: editingProtocore
          ? editingProtocore.createdAt
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      let savedProtocore;

      if (editingProtocore) {
        // Обновление через сервис
        savedProtocore = updateProtocore(protocoreData);
        onUpdate(savedProtocore);

        // Обновляем протокор во всех карточках
        updateProtocoreInAllCards(savedProtocore);
      } else {
        // Создание через сервис
        savedProtocore = addProtocore(protocoreData);
        onSave(savedProtocore);
      }

      // Отправляем глобальное событие
      window.dispatchEvent(new CustomEvent("protocoresUpdated"));

      setOpen(false);
      form.resetFields();
      setSelectedType(null);
      setEditingProtocore(null);
    } catch (error) {
      console.error("Validation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
    form.resetFields();
    setSelectedType(null);
    setEditingProtocore(null);
  };

  const availableMainStats = selectedType
    ? getAvailableMainStatsForType(selectedType)
    : [];

  const typeOptions = protocoreTypeKeys.map((key) => ({
    label: protocoreTypes[key].name,
    value: key,
  }));

  const stellactrumOptions = stellactrumColors.map((color) => ({
    label: (
      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span
          style={{
            display: "inline-block",
            width: "16px",
            height: "16px",
            borderRadius: "50%",
            backgroundColor: getStellactrumColor(color),
            border: "1px solid #d9d9d9",
          }}
        />
        {color.charAt(0).toUpperCase() + color.slice(1)}
      </span>
    ),
    value: color,
  }));

  const mainStatOptions = availableMainStats.map((stat) => ({
    label: stat,
    value: stat,
  }));

  const substatOptions = substats.map(({ label, type }) => ({
    label: `${label} ${type === "flat" ? "(Flat)" : "(%)"}`,
    value: label,
  }));

  const numberParser = (value) => {
    if (!value) return "";
    const normalized = value.replace(/,/g, ".");
    // Удаляем лишние точки (оставляем только первую)
    const parts = normalized.split(".");
    if (parts.length > 2) {
      return parts[0] + "." + parts.slice(1).join("");
    }
    return normalized;
  };

  const typeName = editingProtocore
    ? editingProtocore.type.charAt(0).toUpperCase() +
      editingProtocore.type.slice(1)
    : "";

  return (
    <Modal
      open={open}
      title={
        editingProtocore
          ? t("ModalWindowProtocore.editProtocore", { type: typeName })
          : title
      }
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={loading}
      width={412}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          {t("ModalWindowProtocore.cancelButton")}
        </Button>,
        <Button key="save" type="primary" loading={loading} onClick={handleOk}>
          {editingProtocore
            ? t("ModalWindowProtocore.update")
            : t("ModalWindowProtocore.save")}
        </Button>,
      ]}
    >
      {tag && (
        <div style={{ marginBottom: "20px", textAlign: "center" }}>{tag}</div>
      )}

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          level: 0,
          substats: [{ stat: null, value: null }],
        }}
        onValuesChange={(changedValues) => {
          if (changedValues.type !== undefined) {
            handleTypeChange(changedValues.type);
          }
          if (changedValues.level !== undefined && selectedType) {
            updateMainStatValue();
          }
          if (changedValues.mainStat !== undefined && selectedType) {
            updateMainStatValue();
          }
        }}
      >
        <Form.Item
          name="type"
          label={t("ModalWindowProtocore.titleType")}
          rules={[
            { required: true, message: t("ModalWindowProtocore.messageType") },
          ]}
        >
          <Select
            placeholder={t("ModalWindowProtocore.placeholderType")}
            options={typeOptions}
            onChange={(value) => handleTypeChange(value)}
          />
        </Form.Item>

        <Form.Item
          name="stellactrum"
          label={t("ModalWindowProtocore.titleStellactrum")}
          rules={[
            {
              required: true,
              message: t("ModalWindowProtocore.messageStellactrum"),
            },
          ]}
        >
          <Select
            placeholder={t("ModalWindowProtocore.placeholderStellactrum")}
            options={stellactrumOptions}
          />
        </Form.Item>

        <Form.Item
          name="level"
          label={t("ModalWindowProtocore.titleLevel")}
          rules={[
            { required: true, message: t("ModalWindowProtocore.messageLevel") },
            {
              type: "number",
              min: 0,
              max: 15,
            },
          ]}
        >
          <InputNumber
            min={0}
            max={15}
            style={{ width: "100%" }}
            placeholder={t("ModalWindowProtocore.placeholderLevel")}
            inputMode="numeric"
            pattern="[0-9]*"
          />
        </Form.Item>

        <div style={{ display: "flex", gap: "16px" }}>
          <Form.Item
            name="mainStat"
            label={t("ModalWindowProtocore.titleMainStat")}
            rules={[
              {
                required: true,
                message: t("ModalWindowProtocore.messageMainStat"),
              },
              {
                validator: (_, value) => {
                  const type = form.getFieldValue("type");
                  if (!type) {
                    return Promise.reject(
                      new Error(t("ModalWindowProtocore.placeholderMainStat2")),
                    );
                  }
                  const availableStats = getAvailableMainStatsForType(type);
                  if (!availableStats.includes(value)) {
                    return Promise.reject(
                      new Error(
                        `This stat is not available for ${protocoreTypes[type]?.name || type}`,
                      ),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
            style={{ flex: 1, width: "100px" }}
          >
            <Select
              placeholder={
                selectedType
                  ? t("ModalWindowProtocore.placeholderMainStat1")
                  : t("ModalWindowProtocore.placeholderMainStat2")
              }
              disabled={!selectedType}
              options={mainStatOptions}
              onChange={() => updateMainStatValue()}
            />
          </Form.Item>

          <Form.Item
            name="mainStatValue"
            label={t("ModalWindowProtocore.titleMainStatValue")}
            rules={[
              {
                required: true,
                message: t("ModalWindowProtocore.messageMainStatValue"),
              },
            ]}
            style={{ flex: 1 }}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder={t("ModalWindowProtocore.placeholderMainStatValue")}
              disabled
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </Form.Item>
        </div>

        <Form.Item label={t("ModalWindowProtocore.titleSubstats")}>
          <Form.List name="substats">
            {(fields, { add, remove, move }) => {
              const onDragEnd = ({ active, over }) => {
                if (!over || active.id === over.id) return;
                const activeIndex = fields.findIndex(
                  (f) => f.key === active.id,
                );
                const overIndex = fields.findIndex((f) => f.key === over.id);
                if (activeIndex !== -1 && overIndex !== -1) {
                  move(activeIndex, overIndex);
                }
              };

              return (
                <DndContext
                  sensors={sensors}
                  modifiers={[restrictToVerticalAxis]}
                  onDragEnd={onDragEnd}
                >
                  <SortableContext
                    items={fields.map((f) => f.key)}
                    strategy={verticalListSortingStrategy}
                  >
                    {fields.map((field, index) => (
                      <SortableItem key={field.key} id={field.key}>
                        <Space
                          style={{ display: "flex", marginBottom: 8 }}
                          align="baseline"
                        >
                          <Form.Item
                            name={[field.name, "stat"]}
                            rules={[
                              {
                                required: true,
                                message: t(
                                  "ModalWindowProtocore.messageSubstats",
                                ),
                              },
                            ]}
                            style={{ flex: 1, marginBottom: 0 }}
                          >
                            <Select
                              placeholder={t(
                                "ModalWindowProtocore.placeholderSubstats",
                                { number: index + 1 },
                              )}
                              style={{ width: "220px" }}
                              options={substatOptions}
                            />
                          </Form.Item>

                          <Form.Item
                            name={[field.name, "value"]}
                            rules={[
                              {
                                required: true,
                                message: t(
                                  "ModalWindowProtocore.messageSubstatsValue",
                                ),
                              },
                            ]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber
                              placeholder={t(
                                "ModalWindowProtocore.placeholderSubstatsValue",
                              )}
                              style={{ width: "60px" }}
                              min={0}
                              step={0.1}
                              inputMode="decimal"
                              pattern="[0-9.]*"
                              parser={numberParser}
                              formatter={(value) => {
                                if (!value) return "";
                                return String(value).replace(/,/g, ".");
                              }}
                            />
                          </Form.Item>

                          {fields.length > 1 && (
                            <MinusCircleOutlined
                              onClick={() => remove(field.name)}
                              style={{ color: "#8e1111" }}
                            />
                          )}

                          <DragHandle />
                        </Space>
                      </SortableItem>
                    ))}
                  </SortableContext>

                  {fields.length < 4 && (
                    <Form.Item>
                      <Button
                        type="dashed"
                        onClick={() => add({ stat: null, value: null })}
                        block
                        icon={<PlusOutlined />}
                      >
                        {t("ModalWindowProtocore.addSubstatButton")}
                      </Button>
                    </Form.Item>
                  )}
                </DndContext>
              );
            }}
          </Form.List>
        </Form.Item>
      </Form>
    </Modal>
  );
});

export default ModalWindowProtocore;
