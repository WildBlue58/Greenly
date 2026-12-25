import React, { useId } from "react";
import { PhotoO, Plus, Delete, Arrow } from "@react-vant/icons";
import ui from "../../components/common/ui.module.css";
import type { PlantFormData } from "./plantFormShared";
import styles from "./PlantForm.module.css";

const LOCATIONS = ["客厅", "卧室", "阳台", "书房", "厨房", "卫生间"];

const FREQUENCIES = [
  { value: 1, label: "每天浇水" },
  { value: 2, label: "每 2 天浇水" },
  { value: 3, label: "每 3 天浇水" },
  { value: 7, label: "每周浇水" },
  { value: 14, label: "每 2 周浇水" },
  { value: 30, label: "每月浇水" },
];

const STATUS_OPTIONS: Array<{
  value: PlantFormData["status"];
  label: string;
}> = [
  { value: "healthy", label: "健康" },
  { value: "needs_care", label: "需要养护" },
  { value: "sick", label: "生病" },
];

const CARE_LEVELS: Array<{
  value: PlantFormData["careLevel"];
  label: string;
}> = [
  { value: "easy", label: "简单" },
  { value: "medium", label: "中等" },
  { value: "hard", label: "困难" },
];

const LIGHT_OPTIONS: Array<{
  value: PlantFormData["lightNeeds"];
  label: string;
}> = [
  { value: "low", label: "低光照" },
  { value: "medium", label: "中等光照" },
  { value: "high", label: "高光照" },
];

const WATER_OPTIONS: Array<{
  value: PlantFormData["waterNeeds"];
  label: string;
}> = [
  { value: "low", label: "少浇水" },
  { value: "medium", label: "适中浇水" },
  { value: "high", label: "多浇水" },
];

interface PlantFormProps {
  formData: PlantFormData;
  onFieldChange: (
    field: keyof PlantFormData,
    value: string | number | string[]
  ) => void;
  onCareTipChange: (index: number, value: string) => void;
  onAddCareTip: () => void;
  onRemoveCareTip: (index: number) => void;
  onImageUpload: (files: FileList | File[]) => void;
  onRemoveImage: () => void;
  onSubmit: () => void;
  onCancel: () => void;
  submitLabel: string;
  submitting?: boolean;
}

const PlantForm: React.FC<PlantFormProps> = ({
  formData,
  onFieldChange,
  onCareTipChange,
  onAddCareTip,
  onRemoveCareTip,
  onImageUpload,
  onRemoveImage,
  onSubmit,
  onCancel,
  submitLabel,
  submitting = false,
}) => {
  const idPrefix = useId();
  const fieldId = (name: string) => `${idPrefix}-${name}`;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onImageUpload(files);
    }
    event.target.value = "";
  };

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          <section className={`${ui.panel} ${styles.photoPanel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>植物照片</h2>
                <p className={ui.panelSub}>
                  一张清晰的照片，方便以后对照它的生长状态。
                </p>
              </div>
            </div>

            <div className={styles.photoGrid}>
              <div className={styles.photoPreview}>
                {formData.image ? (
                  <img src={formData.image} alt="植物照片预览" />
                ) : (
                  <div className={styles.photoEmpty}>
                    <PhotoO />
                    <span>还没有照片</span>
                  </div>
                )}
              </div>
              <div className={styles.photoActions}>
                <label className={styles.uploadButton} htmlFor={fieldId("photo")}>
                  <PhotoO />
                  {formData.image ? "更换照片" : "选择照片"}
                  <input
                    id={fieldId("photo")}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className={ui.srOnly}
                  />
                </label>
                {formData.image && (
                  <button
                    type="button"
                    className={ui.btnGhost}
                    onClick={onRemoveImage}
                  >
                    <Delete />
                    移除照片
                  </button>
                )}
                <p className={styles.photoHint}>
                  支持 JPG、PNG、WebP，照片会保存在当前浏览器中。
                </p>
              </div>
            </div>
          </section>

          <section className={`${ui.panel} ${styles.panel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>基本信息</h2>
                <p className={ui.panelSub}>名称、位置和浇水频率是档案的核心。</p>
              </div>
            </div>

            <div className={styles.gridTwo}>
              <label className={ui.field} htmlFor={fieldId("name")}>
                <span className={ui.fieldLabel}>
                  植物名称 <span className={styles.required}>*</span>
                </span>
                <input
                  id={fieldId("name")}
                  className={ui.input}
                  value={formData.name}
                  placeholder="例如：绿萝"
                  onChange={(event) =>
                    onFieldChange("name", event.target.value)
                  }
                  required
                />
              </label>

              <label className={ui.field} htmlFor={fieldId("species")}>
                <span className={ui.fieldLabel}>
                  植物种类 <span className={styles.required}>*</span>
                </span>
                <input
                  id={fieldId("species")}
                  className={ui.input}
                  value={formData.species}
                  placeholder="例如：绿萝属"
                  onChange={(event) =>
                    onFieldChange("species", event.target.value)
                  }
                  required
                />
              </label>

              <label className={ui.field} htmlFor={fieldId("location")}>
                <span className={ui.fieldLabel}>
                  放置位置 <span className={styles.required}>*</span>
                </span>
                <select
                  id={fieldId("location")}
                  className={ui.select}
                  value={formData.location}
                  onChange={(event) =>
                    onFieldChange("location", event.target.value)
                  }
                  required
                >
                  <option value="">请选择位置</option>
                  {LOCATIONS.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </label>

              <label className={ui.field} htmlFor={fieldId("frequency")}>
                <span className={ui.fieldLabel}>
                  浇水频率 <span className={styles.required}>*</span>
                </span>
                <select
                  id={fieldId("frequency")}
                  className={ui.select}
                  value={formData.wateringFrequency}
                  onChange={(event) =>
                    onFieldChange(
                      "wateringFrequency",
                      Number(event.target.value)
                    )
                  }
                >
                  {FREQUENCIES.map((frequency) => (
                    <option key={frequency.value} value={frequency.value}>
                      {frequency.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={ui.field} htmlFor={fieldId("status")}>
                <span className={ui.fieldLabel}>植物状态</span>
                <select
                  id={fieldId("status")}
                  className={ui.select}
                  value={formData.status}
                  onChange={(event) =>
                    onFieldChange(
                      "status",
                      event.target.value as PlantFormData["status"]
                    )
                  }
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={ui.field} htmlFor={fieldId("careLevel")}>
                <span className={ui.fieldLabel}>养护难度</span>
                <select
                  id={fieldId("careLevel")}
                  className={ui.select}
                  value={formData.careLevel}
                  onChange={(event) =>
                    onFieldChange(
                      "careLevel",
                      event.target.value as PlantFormData["careLevel"]
                    )
                  }
                >
                  {CARE_LEVELS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label
              className={`${ui.field} ${styles.descriptionField}`}
              htmlFor={fieldId("description")}
            >
              <span className={ui.fieldLabel}>备注信息</span>
              <textarea
                id={fieldId("description")}
                className={ui.textarea}
                value={formData.description}
                placeholder="记录它的来历、摆放习惯或最近的变化..."
                maxLength={200}
                onChange={(event) =>
                  onFieldChange("description", event.target.value)
                }
              />
              <span className={styles.charCount}>
                {formData.description.length}/200
              </span>
            </label>
          </section>
        </div>

        <div className={styles.sideColumn}>
          <section className={`${ui.panel} ${styles.panel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>养护需求</h2>
                <p className={ui.panelSub}>
                  这些信息会显示在植物详情页，方便快速回看。
                </p>
              </div>
            </div>

            <div className={styles.gridTwo}>
              <label className={ui.field} htmlFor={fieldId("lightNeeds")}>
                <span className={ui.fieldLabel}>光照需求</span>
                <select
                  id={fieldId("lightNeeds")}
                  className={ui.select}
                  value={formData.lightNeeds}
                  onChange={(event) =>
                    onFieldChange(
                      "lightNeeds",
                      event.target.value as PlantFormData["lightNeeds"]
                    )
                  }
                >
                  {LIGHT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={ui.field} htmlFor={fieldId("waterNeeds")}>
                <span className={ui.fieldLabel}>浇水需求</span>
                <select
                  id={fieldId("waterNeeds")}
                  className={ui.select}
                  value={formData.waterNeeds}
                  onChange={(event) =>
                    onFieldChange(
                      "waterNeeds",
                      event.target.value as PlantFormData["waterNeeds"]
                    )
                  }
                >
                  {WATER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={ui.field} htmlFor={fieldId("tempMin")}>
                <span className={ui.fieldLabel}>最低温度（°C）</span>
                <input
                  id={fieldId("tempMin")}
                  type="number"
                  className={ui.input}
                  value={formData.temperatureMin}
                  onChange={(event) =>
                    onFieldChange("temperatureMin", Number(event.target.value))
                  }
                />
              </label>

              <label className={ui.field} htmlFor={fieldId("tempMax")}>
                <span className={ui.fieldLabel}>最高温度（°C）</span>
                <input
                  id={fieldId("tempMax")}
                  type="number"
                  className={ui.input}
                  value={formData.temperatureMax}
                  onChange={(event) =>
                    onFieldChange("temperatureMax", Number(event.target.value))
                  }
                />
              </label>

              <label
                className={`${ui.field} ${styles.fullSpan}`}
                htmlFor={fieldId("humidity")}
              >
                <span className={ui.fieldLabel}>湿度要求（%）</span>
                <input
                  id={fieldId("humidity")}
                  type="number"
                  min={0}
                  max={100}
                  className={ui.input}
                  value={formData.humidity}
                  onChange={(event) =>
                    onFieldChange("humidity", Number(event.target.value))
                  }
                />
              </label>
            </div>
          </section>

          <section className={`${ui.panel} ${styles.panel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>养护技巧</h2>
                <p className={ui.panelSub}>写下最值得提醒自己的几件事。</p>
              </div>
            </div>

            <div className={styles.tipsList}>
              {formData.careTips.map((tip, index) => (
                <div key={index} className={styles.tipRow}>
                  <label
                    className={`${ui.field} ${styles.tipField}`}
                    htmlFor={fieldId(`tip-${index}`)}
                  >
                    <span className={ui.fieldLabel}>技巧 {index + 1}</span>
                    <input
                      id={fieldId(`tip-${index}`)}
                      className={ui.input}
                      value={tip}
                      placeholder="例如：避免阳光直射"
                      onChange={(event) =>
                        onCareTipChange(index, event.target.value)
                      }
                    />
                  </label>
                  {formData.careTips.length > 1 && (
                    <button
                      type="button"
                      className={styles.removeTip}
                      onClick={() => onRemoveCareTip(index)}
                      aria-label={`删除技巧 ${index + 1}`}
                    >
                      <Delete />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              className={`${ui.btnSecondary} ${styles.addTip}`}
              onClick={onAddCareTip}
            >
              <Plus />
              添加技巧
            </button>
          </section>

          <div className={styles.submitBar}>
            <button
              type="submit"
              className={`${ui.btnPrimary} ${styles.submitButton}`}
              disabled={submitting}
            >
              {submitLabel}
              <Arrow />
            </button>
            <button
              type="button"
              className={ui.btnSecondary}
              onClick={onCancel}
              disabled={submitting}
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default PlantForm;
