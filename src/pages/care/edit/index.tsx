import React, { useState, useCallback, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Form,
  Field,
  Picker,
  Popup,
  DatetimePicker,
} from "react-vant";
import {
  Arrow,
  ArrowLeft,
  CalendarO,
  Checked,
  Delete,
} from "@react-vant/icons";
import { useCare, useTitle } from "../../../hooks";
import { usePlant } from "../../../hooks/usePlant";
import type { CareTask, Plant } from "../../../store/types";
import { formatCareReminderTime } from "../../../utils/date";
import Loading from "../../../components/common/Loading";
import ui from "../../../components/common/ui.module.css";
import styles from "./edit.module.css";

const TASK_TYPES = [
  { value: "water", label: "浇水", description: "给植物浇水，保持适当湿度" },
  { value: "fertilize", label: "施肥", description: "为植物提供营养" },
  { value: "prune", label: "修剪", description: "修剪枝叶，保持植物形状" },
  { value: "repot", label: "换盆", description: "更换更大的花盆" },
  { value: "other", label: "其他", description: "其他养护活动" },
];

const PRIORITIES = [
  { value: "high", label: "高优先级", color: "#a94a35" },
  { value: "medium", label: "中优先级", color: "#c96e4b" },
  { value: "low", label: "低优先级", color: "#3f7258" },
];

const EditCareTask: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  useTitle();

  const {
    careTasks,
    updateCareTask,
    deleteCareTask,
    careLoading,
    fetchCareTasks,
  } = useCare();
  const { plants, fetchPlants } = usePlant();

  const [currentTask, setCurrentTask] = useState<CareTask | null>(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    plantId: "",
    plantName: "",
    type: "water" as CareTask["type"],
    title: "",
    description: "",
    dueDate: "",
    priority: "medium" as CareTask["priority"],
  });

  const [showPlantPicker, setShowPlantPicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchCareTasks().catch((error) => {
            console.error("获取养护任务失败:", error);
            return { success: false, error: error.message };
          }),
          fetchPlants().catch((error) => {
            console.error("获取植物列表失败:", error);
            return { success: false, error: error.message };
          }),
        ]);
      } catch (error) {
        console.error("初始化数据失败:", error);
        alert("加载数据失败");
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [fetchCareTasks, fetchPlants]);

  useEffect(() => {
    if (id && careTasks.length > 0) {
      try {
        const task = careTasks.find((item: CareTask) => item.id === id);
        if (task && task.id && task.createdAt) {
          setCurrentTask(task);
          setFormData({
            plantId: task.plantId || "",
            plantName: task.plantName || "",
            type: task.type || "water",
            title: task.title || "",
            description: task.description || "",
            dueDate: task.dueDate || "",
            priority: task.priority || "medium",
          });
        } else {
          setCurrentTask(null);
        }
      } catch (error) {
        console.error("查找任务失败:", error);
        setCurrentTask(null);
      }
    }
  }, [id, careTasks]);

  const plantPickerColumns = useMemo(() => {
    if (!plants || plants.length === 0) return [[]];
    return [
      plants.map((plant: Plant) => ({
        text: plant.name || "未知植物",
        value: plant.id,
      })),
    ];
  }, [plants]);

  const typePickerColumns = useMemo(() => {
    return [
      TASK_TYPES.map((type) => ({
        text: type.label,
        value: type.value,
      })),
    ];
  }, []);

  const priorityPickerColumns = useMemo(() => {
    return [
      PRIORITIES.map((priority) => ({
        text: priority.label,
        value: priority.value,
      })),
    ];
  }, []);

  const currentTaskType = useMemo(() => {
    return (
      TASK_TYPES.find((type) => type.value === formData.type) ||
      TASK_TYPES[0]
    );
  }, [formData.type]);

  const currentPriority = useMemo(() => {
    return (
      PRIORITIES.find((priority) => priority.value === formData.priority) ||
      PRIORITIES[1]
    );
  }, [formData.priority]);

  const currentPlant = useMemo(() => {
    if (!formData.plantId || !plants || plants.length === 0) return null;
    return plants.find((plant: Plant) => plant.id === formData.plantId) || null;
  }, [plants, formData.plantId]);

  const hasChanges = useMemo(() => {
    if (!currentTask) return false;
    return (
      formData.plantId !== currentTask.plantId ||
      formData.type !== currentTask.type ||
      formData.title !== currentTask.title ||
      formData.description !== currentTask.description ||
      formData.dueDate !== currentTask.dueDate ||
      formData.priority !== currentTask.priority
    );
  }, [formData, currentTask]);

  const updateFormData = useCallback((updates: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  }, []);

  const handlePlantSelect = useCallback(
    (values: string[]) => {
      const selectedPlant = plants.find(
        (plant: Plant) => plant.id === values[0]
      );
      if (selectedPlant) {
        updateFormData({
          plantId: selectedPlant.id,
          plantName: selectedPlant.name,
        });
      }
      setShowPlantPicker(false);
    },
    [plants, updateFormData]
  );

  const handleTypeSelect = useCallback(
    (values: string[]) => {
      const selectedType = TASK_TYPES.find((type) => type.value === values[0]);
      if (selectedType) {
        updateFormData({
          type: selectedType.value as CareTask["type"],
        });
      }
      setShowTypePicker(false);
    },
    [updateFormData]
  );

  const handlePrioritySelect = useCallback(
    (values: string[]) => {
      updateFormData({
        priority: values[0] as CareTask["priority"],
      });
      setShowPriorityPicker(false);
    },
    [updateFormData]
  );

  const handleDateSelect = useCallback(
    (value: Date) => {
      updateFormData({
        dueDate: value.toISOString(),
      });
      setShowDatePicker(false);
    },
    [updateFormData]
  );

  const formatDisplayDate = useCallback((dateString: string) => {
    if (!dateString || dateString.trim() === "") return "请选择截止日期";
    try {
      return formatCareReminderTime(dateString);
    } catch (error) {
      console.error("日期格式化失败:", error);
      return "日期格式错误";
    }
  }, []);

  const validateForm = useCallback(() => {
    if (!formData.plantId) {
      alert("请选择植物");
      return false;
    }
    if (!formData.title.trim()) {
      alert("请输入任务标题");
      return false;
    }
    if (!formData.dueDate) {
      alert("请选择截止日期");
      return false;
    }
    return true;
  }, [formData]);

  const handleSave = useCallback(async () => {
    if (!currentTask || !validateForm()) return;

    try {
      const result = await updateCareTask(currentTask.id, {
        ...formData,
        plantName: currentPlant?.name || formData.plantName,
      });

      if (result.success) {
        alert("更新任务成功");
        navigate("/care", { replace: true });
      } else {
        alert(result.error || "更新任务失败");
      }
    } catch (error) {
      console.error("更新任务失败:", error);
      alert("更新任务失败");
    }
  }, [
    currentTask,
    validateForm,
    updateCareTask,
    formData,
    currentPlant,
    navigate,
  ]);

  const handleDelete = useCallback(async () => {
    if (!currentTask) return;

    const confirmed = window.confirm(
      "确定要删除这个养护任务吗？删除后无法恢复。"
    );
    if (!confirmed) return;

    try {
      const result = await deleteCareTask(currentTask.id);
      if (result.success) {
        alert("删除任务成功");
        navigate("/care", { replace: true });
      } else {
        alert(result.error || "删除任务失败");
      }
    } catch (error) {
      console.error("删除任务失败:", error);
      alert("删除任务失败");
    }
  }, [currentTask, deleteCareTask, navigate]);

  const handleCancel = useCallback(() => {
    if (hasChanges) {
      const confirmed = window.confirm("当前有未保存的更改，确定要离开吗？");
      if (confirmed) {
        navigate(-1);
      }
    } else {
      navigate(-1);
    }
  }, [hasChanges, navigate]);

  const renderNotFound = () => (
    <div className={ui.empty}>
      <h3>任务不存在或数据未加载</h3>
      <p>这项任务可能已经被删除，或者还没有完成初始化。</p>
      <button
        type="button"
        className={ui.btnPrimary}
        onClick={() => navigate("/care")}
      >
        返回养护计划
      </button>
    </div>
  );

  const renderPageHead = () => (
    <div className={ui.pageHead}>
      <div className={ui.pageHeadCopy}>
        <button
          type="button"
          className={ui.backLink}
          onClick={handleCancel}
        >
          <ArrowLeft />
          返回
        </button>
        <h1 className={ui.title}>编辑养护任务</h1>
        <p className={ui.subtitle}>
          调整植物、任务类型、截止时间或优先级，让计划更贴合现在的节奏。
        </p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className={ui.page}>
        {renderPageHead()}
        <Loading text="正在读取养护任务..." />
      </div>
    );
  }

  if (!currentTask || !currentTask.id || !currentTask.createdAt) {
    return (
      <div className={ui.page}>
        {renderPageHead()}
        {renderNotFound()}
      </div>
    );
  }

  const safeTaskType = currentTaskType || { label: "未知类型" };
  const safePriority = currentPriority || {
    label: "未知优先级",
    color: "#6a7a70",
  };
  const safePlant = currentPlant || { name: formData.plantName || "未知植物" };

  const safePlantPickerColumns =
    plantPickerColumns &&
    plantPickerColumns[0] &&
    plantPickerColumns[0].length > 0
      ? plantPickerColumns
      : [[{ text: "无植物", value: "" }]];

  return (
    <div className={`${ui.page} ${ui.pageNarrow}`}>
      {renderPageHead()}

      {currentTask.completed && currentTask.completedAt && (
        <div className={styles.completedBanner}>
          <Checked />
          <span>
            此任务已完成于 {formatCareReminderTime(currentTask.completedAt)}
          </span>
        </div>
      )}

      <section className={`${ui.panel} ${styles.formCard}`}>
        <Form>
          <Field
            label="选择植物"
            value={safePlant.name}
            placeholder="请选择植物"
            rightIcon={<Arrow />}
            readOnly
            required
            onClick={() => setShowPlantPicker(true)}
          />

          <Field
            label="任务类型"
            value={safeTaskType.label}
            placeholder="请选择任务类型"
            rightIcon={<Arrow />}
            readOnly
            required
            onClick={() => setShowTypePicker(true)}
          />

          <Field
            label="任务标题"
            value={formData.title || ""}
            placeholder="请输入任务标题"
            onChange={(value) => updateFormData({ title: value })}
            required
          />

          <Field
            label="任务描述"
            value={formData.description || ""}
            placeholder="请输入任务描述（可选）"
            type="textarea"
            rows={3}
            onChange={(value) => updateFormData({ description: value })}
          />

          <Field
            label="截止日期"
            value={formatDisplayDate(formData.dueDate)}
            placeholder="请选择截止日期"
            rightIcon={<CalendarO />}
            readOnly
            required
            onClick={() => setShowDatePicker(true)}
          />

          <Field
            label="优先级"
            value={safePriority.label}
            placeholder="请选择优先级"
            rightIcon={
              <span className={styles.priorityRight}>
                <span
                  className={styles.priorityIndicator}
                  style={{ backgroundColor: safePriority.color }}
                />
                <Arrow />
              </span>
            }
            readOnly
            onClick={() => setShowPriorityPicker(true)}
          />
        </Form>
      </section>

      <section className={`${ui.panel} ${styles.taskInfo}`}>
        <h2 className={ui.panelTitle}>任务信息</h2>
        <dl className={styles.infoList}>
          <div>
            <dt>创建时间</dt>
            <dd>{formatDisplayDate(currentTask.createdAt)}</dd>
          </div>
          {currentTask.completedAt && (
            <div>
              <dt>完成时间</dt>
              <dd>{formatCareReminderTime(currentTask.completedAt)}</dd>
            </div>
          )}
          {currentTask.description && (
            <div>
              <dt>原始描述</dt>
              <dd>{currentTask.description}</dd>
            </div>
          )}
        </dl>
      </section>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${ui.btnDanger} ${styles.deleteButton}`}
          onClick={handleDelete}
        >
          <Delete />
          删除任务
        </button>
        <button
          type="button"
          className={ui.btnSecondary}
          onClick={handleCancel}
        >
          取消
        </button>
        <button
          type="button"
          className={ui.btnPrimary}
          onClick={handleSave}
          disabled={careLoading || !hasChanges}
        >
          {careLoading ? "保存中..." : "保存更改"}
        </button>
      </div>

      <Popup
        visible={showPlantPicker}
        position="bottom"
        onClose={() => setShowPlantPicker(false)}
      >
        <Picker
          title="选择植物"
          columns={safePlantPickerColumns}
          value={[formData.plantId]}
          onConfirm={handlePlantSelect}
          onCancel={() => setShowPlantPicker(false)}
        />
      </Popup>

      <Popup
        visible={showTypePicker}
        position="bottom"
        onClose={() => setShowTypePicker(false)}
      >
        <Picker
          title="选择任务类型"
          columns={typePickerColumns}
          value={[formData.type]}
          onConfirm={handleTypeSelect}
          onCancel={() => setShowTypePicker(false)}
        />
      </Popup>

      <Popup
        visible={showPriorityPicker}
        position="bottom"
        onClose={() => setShowPriorityPicker(false)}
      >
        <Picker
          title="选择优先级"
          columns={priorityPickerColumns}
          value={[formData.priority]}
          onConfirm={handlePrioritySelect}
          onCancel={() => setShowPriorityPicker(false)}
        />
      </Popup>

      <Popup
        visible={showDatePicker}
        position="bottom"
        onClose={() => setShowDatePicker(false)}
      >
        <DatetimePicker
          title="选择截止日期"
          type="datetime"
          value={formData.dueDate ? new Date(formData.dueDate) : new Date()}
          onConfirm={handleDateSelect}
          onCancel={() => setShowDatePicker(false)}
          minDate={new Date()}
        />
      </Popup>
    </div>
  );
};

export default EditCareTask;
