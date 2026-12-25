import React, { useState, useCallback, useMemo } from "react";
import {
  Popup,
  Form,
  Field,
  Toast,
  Picker,
  DatetimePicker,
} from "react-vant";
import {
  ClockO,
  Checked,
  Close,
  Edit,
  Delete,
  CalendarO,
  Arrow,
} from "@react-vant/icons";
import { PlantGlyph } from "../common/PlantGlyph";
import type { PlantGlyphName } from "../common/PlantGlyph";
import { formatCareReminderTime } from "../../utils/date";
import styles from "./care.module.css";

interface CareTask {
  id: string;
  plantId: string;
  plantName: string;
  type: "water" | "fertilize" | "prune" | "repot" | "other";
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  completedAt?: string;
  priority: "high" | "medium" | "low";
  createdAt: string;
}

interface CarePlan {
  id: string;
  plantId: string;
  plantName: string;
  tasks: CareTask[];
  nextTask?: CareTask;
  progress: number;
  createdAt: string;
}

interface CareRecord {
  id: string;
  plantId: string;
  plantName: string;
  type: "water" | "fertilize" | "prune" | "repot" | "other";
  title: string;
  description: string;
  completedAt: string;
  notes?: string;
  images?: string[];
}

const getTaskGlyph = (
  type: CareTask["type"] | CareRecord["type"]
): PlantGlyphName => {
  switch (type) {
    case "water":
      return "water";
    case "fertilize":
      return "fertilize";
    case "prune":
      return "prune";
    case "repot":
      return "repot";
    default:
      return "other";
  }
};

const getTypeText = (type: CareTask["type"] | CareRecord["type"]) => {
  switch (type) {
    case "water":
      return "浇水";
    case "fertilize":
      return "施肥";
    case "prune":
      return "修剪";
    case "repot":
      return "换盆";
    default:
      return "其他";
  }
};

const getPriorityText = (priority: CareTask["priority"]) => {
  switch (priority) {
    case "high":
      return "高优先级";
    case "low":
      return "低优先级";
    default:
      return "中优先级";
  }
};

const getPriorityClass = (priority: CareTask["priority"]) => {
  switch (priority) {
    case "high":
      return styles.priorityHigh;
    case "low":
      return styles.priorityLow;
    default:
      return styles.priorityMedium;
  }
};

interface CarePlanProps {
  plan: CarePlan;
  onTaskComplete?: (task: CareTask) => void;
  onTaskEdit?: (task: CareTask) => void;
  onTaskDelete?: (task: CareTask) => void;
  className?: string;
}

export const CarePlanComponent: React.FC<CarePlanProps> = ({
  plan,
  onTaskComplete,
  onTaskEdit,
  onTaskDelete,
  className = "",
}) => {
  const completedTasks = useMemo(
    () => plan.tasks.filter((task) => task.completed),
    [plan.tasks]
  );

  const pendingTasks = useMemo(
    () => plan.tasks.filter((task) => !task.completed),
    [plan.tasks]
  );

  const renderTask = (task: CareTask, completed: boolean) => (
    <li
      key={task.id}
      className={`${styles.taskItem} ${completed ? styles.taskCompleted : ""}`}
    >
      <span className={styles.taskIcon}>
        <PlantGlyph name={getTaskGlyph(task.type)} size={18} />
      </span>

      <div className={styles.taskContent}>
        <div className={styles.taskTitleRow}>
          <h6 className={styles.taskTitle}>{task.title}</h6>
          {completed ? (
            <span className={`${styles.metaPill} ${styles.metaPillDone}`}>
              <Checked />
              已完成
            </span>
          ) : (
            <>
              {new Date(task.dueDate).getTime() < Date.now() && (
                <span className={`${styles.metaPill} ${styles.priorityHigh}`}>
                  已逾期
                </span>
              )}
              <span
                className={`${styles.metaPill} ${getPriorityClass(
                  task.priority
                )}`}
              >
                {getPriorityText(task.priority)}
              </span>
            </>
          )}
        </div>
        {task.description && (
          <p className={styles.taskDescription}>{task.description}</p>
        )}
        <div className={styles.taskMeta}>
          <span className={styles.taskDue}>
            <ClockO />
            {completed
              ? `完成于 ${formatCareReminderTime(task.completedAt || "")}`
              : `截止 ${formatCareReminderTime(task.dueDate)}`}
          </span>
          <span className={styles.taskType}>{getTypeText(task.type)}</span>
        </div>
      </div>

      <div className={styles.taskActions}>
        {!completed && onTaskComplete && (
          <button
            type="button"
            className={styles.actionButton}
            onClick={() => onTaskComplete(task)}
            aria-label={`完成${task.title}`}
            title="完成任务"
          >
            <Checked />
          </button>
        )}
        {!completed && onTaskEdit && (
          <button
            type="button"
            className={styles.actionButton}
            onClick={() => onTaskEdit(task)}
            aria-label={`编辑${task.title}`}
            title="编辑任务"
          >
            <Edit />
          </button>
        )}
        {onTaskDelete && (
          <button
            type="button"
            className={`${styles.actionButton} ${styles.actionDanger}`}
            onClick={() => onTaskDelete(task)}
            aria-label={`删除${task.title}`}
            title="删除任务"
          >
            <Delete />
          </button>
        )}
      </div>
    </li>
  );

  return (
    <section className={`${styles.carePlan} ${className}`}>
      <div className={styles.planHeader}>
        <div>
          <h3 className={styles.plantName}>{plan.plantName}</h3>
          <p className={styles.planSubtitle}>
            养护计划 · {plan.tasks.length} 项任务
          </p>
        </div>
        <div className={styles.planProgress}>
          <span className={styles.progressText}>
            {Math.round(plan.progress)}%
          </span>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(plan.progress)}
            aria-label={`${plan.plantName}养护计划进度`}
          >
            <span
              className={styles.progressFill}
              style={{ width: `${Math.min(100, Math.max(0, plan.progress))}%` }}
            />
          </div>
        </div>
      </div>

      {plan.nextTask && (
        <div className={styles.nextTask}>
          <div className={styles.nextTaskHead}>
            <h4 className={styles.nextTaskTitle}>下一个任务</h4>
            <span className={styles.nextTaskTime}>
              <ClockO />
              {formatCareReminderTime(plan.nextTask.dueDate)}
            </span>
          </div>
          <div className={styles.nextTaskCard}>
            <span className={`${styles.taskIcon} ${styles.nextTaskIcon}`}>
              <PlantGlyph name={getTaskGlyph(plan.nextTask.type)} size={20} />
            </span>
            <div className={styles.taskContent}>
              <div className={styles.taskTitleRow}>
                <h5 className={styles.taskTitle}>{plan.nextTask.title}</h5>
                <span
                  className={`${styles.metaPill} ${getPriorityClass(
                    plan.nextTask.priority
                  )}`}
                >
                  {getPriorityText(plan.nextTask.priority)}
                </span>
              </div>
              {plan.nextTask.description && (
                <p className={styles.taskDescription}>
                  {plan.nextTask.description}
                </p>
              )}
            </div>
            {onTaskComplete && (
              <button
                type="button"
                className={styles.completeButton}
                onClick={() => onTaskComplete(plan.nextTask!)}
              >
                <Checked />
                完成
              </button>
            )}
          </div>
        </div>
      )}

      <div className={styles.taskList}>
        {pendingTasks.length > 0 && (
          <div className={styles.taskGroup}>
            <h4 className={styles.sectionTitle}>
              待完成
              <span className={styles.sectionCount}>{pendingTasks.length}</span>
            </h4>
            <ul className={styles.tasks}>
              {pendingTasks.map((task) => renderTask(task, false))}
            </ul>
          </div>
        )}

        {completedTasks.length > 0 && (
          <div className={styles.taskGroup}>
            <h4 className={styles.sectionTitle}>
              已完成
              <span className={styles.sectionCount}>
                {completedTasks.length}
              </span>
            </h4>
            <ul className={styles.tasks}>
              {completedTasks.map((task) => renderTask(task, true))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

interface CareRecordProps {
  record: CareRecord;
  onEdit?: (record: CareRecord) => void;
  onDelete?: (record: CareRecord) => void;
  className?: string;
}

export const CareRecordComponent: React.FC<CareRecordProps> = ({
  record,
  onEdit,
  onDelete,
  className = "",
}) => {
  return (
    <article className={`${styles.careRecord} ${className}`}>
      <div className={styles.recordHeader}>
        <span className={styles.recordIcon}>
          <PlantGlyph name={getTaskGlyph(record.type)} size={20} />
        </span>
        <div className={styles.recordInfo}>
          <h4 className={styles.recordTitle}>{record.title}</h4>
          <p className={styles.recordPlant}>
            {record.plantName} · {getTypeText(record.type)}
          </p>
        </div>
        <div className={styles.recordActions}>
          {onEdit && (
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => onEdit(record)}
              aria-label={`编辑${record.title}`}
              title="编辑记录"
            >
              <Edit />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className={`${styles.actionButton} ${styles.actionDanger}`}
              onClick={() => onDelete(record)}
              aria-label={`删除${record.title}`}
              title="删除记录"
            >
              <Delete />
            </button>
          )}
        </div>
      </div>

      <div className={styles.recordContent}>
        {record.description && (
          <p className={styles.recordDescription}>{record.description}</p>
        )}
        {record.notes && (
          <div className={styles.recordNotes}>
            <span className={styles.notesLabel}>备注</span>
            <p className={styles.notesText}>{record.notes}</p>
          </div>
        )}
        {record.images && record.images.length > 0 && (
          <div className={styles.recordImages}>
            {record.images.map((image, index) => (
              <img
                key={index}
                src={image}
                alt={`记录图片 ${index + 1}`}
                className={styles.recordImage}
              />
            ))}
          </div>
        )}
        <div className={styles.recordTime}>
          <ClockO />
          <span>{formatCareReminderTime(record.completedAt)}</span>
        </div>
      </div>
    </article>
  );
};

interface CareReminderProps {
  reminders: CareTask[];
  onComplete?: (task: CareTask) => void;
  onSnooze?: (task: CareTask) => void;
  onDismiss?: (task: CareTask) => void;
  className?: string;
}

export const CareReminder: React.FC<CareReminderProps> = ({
  reminders,
  onComplete,
  onSnooze,
  onDismiss,
  className = "",
}) => {
  if (reminders.length === 0) {
    return (
      <div className={`${styles.reminderEmpty} ${className}`}>
        <PlantGlyph name="leaf" size={22} />
        <p>今天没有需要提醒的任务。</p>
      </div>
    );
  }

  return (
    <section className={`${styles.careReminder} ${className}`}>
      <div className={styles.reminderHead}>
        <h3 className={styles.reminderTitle}>今日提醒</h3>
        <span className={styles.reminderCount}>{reminders.length} 项</span>
      </div>
      <ul className={styles.reminderList}>
        {reminders.map((reminder) => (
          <li key={reminder.id} className={styles.reminderItem}>
            <span className={styles.reminderIcon}>
              <PlantGlyph name={getTaskGlyph(reminder.type)} size={18} />
            </span>
            <div className={styles.reminderInfo}>
              <h4 className={styles.reminderTask}>{reminder.title}</h4>
              <p className={styles.reminderPlant}>{reminder.plantName}</p>
              <span className={styles.reminderTime}>
                <ClockO />
                {formatCareReminderTime(reminder.dueDate)}
              </span>
            </div>
            <div className={styles.reminderActions}>
              {onComplete && (
                <button
                  type="button"
                  className={styles.reminderComplete}
                  onClick={() => onComplete(reminder)}
                >
                  <Checked />
                  完成
                </button>
              )}
              {onSnooze && (
                <button
                  type="button"
                  className={styles.reminderSecondary}
                  onClick={() => onSnooze(reminder)}
                >
                  稍后
                </button>
              )}
              {onDismiss && (
                <button
                  type="button"
                  className={styles.reminderClose}
                  onClick={() => onDismiss(reminder)}
                  aria-label={`忽略${reminder.title}`}
                  title="忽略提醒"
                >
                  <Close />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

interface CareStatsProps {
  stats: {
    totalPlants: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    thisWeekTasks: number;
    completionRate: number;
  };
  className?: string;
}

export const CareStats: React.FC<CareStatsProps> = ({
  stats,
  className = "",
}) => {
  const completionRate = Math.min(
    100,
    Math.max(0, Math.round(stats.completionRate))
  );

  return (
    <section className={`${styles.careStats} ${className}`}>
      <div className={styles.statsHead}>
        <div>
          <h3 className={styles.statsTitle}>养护概览</h3>
          <p className={styles.statsSub}>把注意力放在真正需要照顾的地方。</p>
        </div>
        <span className={styles.completionBadge}>
          完成率 {completionRate}%
        </span>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>植物总数</span>
          <strong className={styles.statValue}>{stats.totalPlants}</strong>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>总任务数</span>
          <strong className={styles.statValue}>{stats.totalTasks}</strong>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>已完成</span>
          <strong className={styles.statValue}>{stats.completedTasks}</strong>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>已逾期</span>
          <strong
            className={`${styles.statValue} ${
              stats.overdueTasks > 0 ? styles.statValueAlert : ""
            }`}
          >
            {stats.overdueTasks}
          </strong>
        </div>
      </div>

      <div className={styles.statsFooter}>
        <div className={styles.progressSection}>
          <div className={styles.progressHeader}>
            <span className={styles.progressLabel}>整体完成率</span>
            <span className={styles.progressValue}>{completionRate}%</span>
          </div>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completionRate}
            aria-label="养护任务完成率"
          >
            <span
              className={styles.progressFill}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <div className={styles.weeklyBlock}>
          <span className={styles.weeklyLabel}>待完成</span>
          <strong className={styles.weeklyValue}>{stats.thisWeekTasks}</strong>
        </div>
      </div>
    </section>
  );
};

interface CareFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (taskData: Partial<CareTask>) => void;
  task?: CareTask;
  plants: Array<{ id: string; name: string }>;
  loading?: boolean;
  className?: string;
}

export const CareForm: React.FC<CareFormProps> = ({
  visible,
  onClose,
  onSubmit,
  task,
  plants,
  loading = false,
  className = "",
}) => {
  const [formData, setFormData] = useState({
    plantId: task?.plantId || "",
    type: task?.type || "water",
    title: task?.title || "",
    description: task?.description || "",
    dueDate: task?.dueDate || "",
    priority: task?.priority || "medium",
  });

  const [showPlantPicker, setShowPlantPicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const taskTypes = useMemo(
    () => [
      { value: "water", label: "浇水" },
      { value: "fertilize", label: "施肥" },
      { value: "prune", label: "修剪" },
      { value: "repot", label: "换盆" },
      { value: "other", label: "其他" },
    ],
    []
  );

  const priorities = useMemo(
    () => [
      { value: "high", label: "高优先级" },
      { value: "medium", label: "中优先级" },
      { value: "low", label: "低优先级" },
    ],
    []
  );

  const plantPickerColumns = useMemo(() => {
    return [
      plants.map((plant) => ({
        text: plant.name,
        value: plant.id,
      })),
    ];
  }, [plants]);

  const typePickerColumns = useMemo(() => {
    return [
      taskTypes.map((type) => ({
        text: type.label,
        value: type.value,
      })),
    ];
  }, [taskTypes]);

  const priorityPickerColumns = useMemo(() => {
    return [
      priorities.map((priority) => ({
        text: priority.label,
        value: priority.value,
      })),
    ];
  }, [priorities]);

  const handlePlantConfirm = useCallback(
    (values: string[]) => {
      const selectedPlant = plants.find((plant) => plant.id === values[0]);
      if (selectedPlant) {
        setFormData((prev) => ({
          ...prev,
          plantId: selectedPlant.id,
        }));
      }
      setShowPlantPicker(false);
    },
    [plants]
  );

  const handleTypeConfirm = useCallback(
    (values: string[]) => {
      setFormData((prev) => ({
        ...prev,
        type: values[0] as CareTask["type"],
      }));
      setShowTypePicker(false);
    },
    []
  );

  const handlePriorityConfirm = useCallback(
    (values: string[]) => {
      setFormData((prev) => ({
        ...prev,
        priority: values[0] as CareTask["priority"],
      }));
      setShowPriorityPicker(false);
    },
    []
  );

  const handleDateConfirm = useCallback((value: Date) => {
    setFormData((prev) => ({
      ...prev,
      dueDate: value.toISOString(),
    }));
    setShowDatePicker(false);
  }, []);

  const handleSubmit = useCallback(() => {
    if (!formData.plantId) {
      Toast.fail("请选择植物");
      return;
    }
    if (!formData.title.trim()) {
      Toast.fail("请输入任务标题");
      return;
    }
    if (!formData.dueDate) {
      Toast.fail("请选择截止日期");
      return;
    }

    const selectedPlant = plants.find((p) => p.id === formData.plantId);
    const selectedType = taskTypes.find((t) => t.value === formData.type);

    onSubmit({
      ...formData,
      plantName: selectedPlant?.name || "",
      title:
        formData.title.trim() ||
        `给${selectedPlant?.name || "植物"}${selectedType?.label || "养护"}`,
    });
  }, [formData, onSubmit, plants, taskTypes]);

  return (
    <>
      <Popup
        visible={visible}
        onClose={onClose}
        position="bottom"
        round
        className={`${styles.formPopup} ${className}`}
      >
        <div className={styles.formContent}>
          <div className={styles.formHeader}>
            <div>
              <h2 className={styles.formTitle}>
                {task ? "编辑任务" : "添加养护任务"}
              </h2>
              <p className={styles.formSubtitle}>
                为植物安排下一次浇水、施肥或修剪。
              </p>
            </div>
            <button
              type="button"
              className={styles.formClose}
              onClick={onClose}
              aria-label="关闭表单"
            >
              <Close />
            </button>
          </div>

          <div className={styles.formCard}>
            <Form>
              <Field
                label="选择植物"
                value={
                  plants.find((p) => p.id === formData.plantId)?.name ||
                  "请选择植物"
                }
                placeholder="请选择植物"
                required
                readOnly
                rightIcon={<Arrow />}
                onClick={() => setShowPlantPicker(true)}
              />

              <Field
                label="任务类型"
                value={
                  taskTypes.find((t) => t.value === formData.type)?.label ||
                  "请选择任务类型"
                }
                placeholder="请选择任务类型"
                required
                readOnly
                rightIcon={<Arrow />}
                onClick={() => setShowTypePicker(true)}
              />

              <Field
                label="任务标题"
                value={formData.title}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, title: value }))
                }
                placeholder="请输入任务标题"
                required
              />

              <Field
                label="任务描述"
                value={formData.description}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, description: value }))
                }
                placeholder="补充一些细节（可选）"
                type="textarea"
                rows={3}
              />

              <Field
                label="截止日期"
                value={
                  formData.dueDate
                    ? formatCareReminderTime(formData.dueDate)
                    : "请选择截止日期"
                }
                placeholder="请选择截止日期"
                required
                readOnly
                rightIcon={<CalendarO />}
                onClick={() => setShowDatePicker(true)}
              />

              <Field
                label="优先级"
                value={
                  priorities.find((p) => p.value === formData.priority)
                    ?.label || "请选择优先级"
                }
                placeholder="请选择优先级"
                required
                readOnly
                rightIcon={<Arrow />}
                onClick={() => setShowPriorityPicker(true)}
              />
            </Form>
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={loading}
            >
              取消
            </button>
            <button
              type="button"
              className={styles.submitButton}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "保存中..." : task ? "更新任务" : "添加任务"}
            </button>
          </div>
        </div>
      </Popup>

      <Popup
        visible={showPlantPicker}
        position="bottom"
        onClose={() => setShowPlantPicker(false)}
      >
        <Picker
          title="选择植物"
          columns={plantPickerColumns}
          value={[formData.plantId || plants[0]?.id || ""]}
          onConfirm={handlePlantConfirm}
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
          onConfirm={handleTypeConfirm}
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
          onConfirm={handlePriorityConfirm}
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
          onConfirm={handleDateConfirm}
          onCancel={() => setShowDatePicker(false)}
          minDate={new Date()}
        />
      </Popup>
    </>
  );
};
