import React, { useMemo } from "react";
import { Modal, Input, Select, Button, Form } from "antd";
import { useTranslation } from "react-i18next";

const CHARACTERS = ["Xavier", "Zayne", "Rafayel", "Sylus", "Caleb"];

function CustomBannerModal({ open, onClose, onSave }) {
  const [form] = Form.useForm();
  const { t } = useTranslation();

  // Следим за типом прямо из формы
  const type = Form.useWatch("type", form) || "solo";

  const customTypes = useMemo(
    () => [
      { label: t("CustomBannerModal.types.solo"), value: "solo" },
      { label: t("CustomBannerModal.types.multi"), value: "multi" },
      { label: t("CustomBannerModal.types.birthday"), value: "birthday" },
      { label: t("CustomBannerModal.types.standard"), value: "standard" },
      { label: t("CustomBannerModal.types.myth"), value: "myth" },
      { label: t("CustomBannerModal.types.rerun"), value: "rerun" },
    ],
    [t],
  );

  const showCharacterSelect =
    type === "solo" ||
    type === "myth" ||
    type === "birthday" ||
    type === "rerun";

  // Сбрасываем персонажа, если выбран тип, где он не нужен
  const handleTypeChange = (nextType) => {
    if (nextType === "multi" || nextType === "standard") {
      form.setFieldValue("character", undefined);
    }
  };

  const handleSave = async () => {
    try {
      // validateFields сам покажет красные ошибки под полями
      const values = await form.validateFields();
      const { title, character } = values;

      const imageName = character ? character.toLowerCase() : "";
      const imagePath = character
        ? `../assets/icons/${imageName}_color.png`
        : "";

      const customBanner = {
        id: `custom-${Date.now()}`,
        name: title,
        type: values.type,
        customChar: character || "",
        char: character || null,
        image: imagePath,
        cardIds: [],
        rerun: values.type === "rerun",
        isCustom: true,
      };

      onSave(customBanner);
      form.resetFields();
      onClose();
    } catch (err) {
      // Ant Design уже подсветил поля, ничего не делаем
    }
  };

  // Сброс формы при закрытии
  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={t("CustomBannerModal.titleModalOwnBanner")}
      open={open}
      onCancel={handleClose}
      footer={[
        <Button key="back" onClick={handleClose}>
          {t("CustomBannerModal.cancel")}
        </Button>,
        <Button key="submit" type="primary" onClick={handleSave}>
          {t("CustomBannerModal.save")}
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ type: "solo" }}
        style={{ marginTop: 16 }}
      >
        <Form.Item
          name="title"
          label={t("CustomBannerModal.bannerName")}
          rules={[
            {
              required: true,
              whitespace: true,
              message: t("CustomBannerModal.alertName"),
            },
          ]}
        >
          <Input placeholder={t("CustomBannerModal.enterName")} />
        </Form.Item>

        <Form.Item name="type" label={t("CustomBannerModal.type")}>
          <Select
            style={{ width: "100%" }}
            onChange={handleTypeChange}
            options={customTypes}
          />
        </Form.Item>

        {showCharacterSelect && (
          <Form.Item
            name="character"
            label={t("CustomBannerModal.char")}
            rules={[
              {
                required: true,
                message: t("CustomBannerModal.alertChar"),
              },
            ]}
          >
            <Select
              style={{ width: "100%" }}
              placeholder={t("CustomBannerModal.chooseChar")}
              options={CHARACTERS.map((char) => ({
                label: char,
                value: char,
              }))}
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}

export default CustomBannerModal;
