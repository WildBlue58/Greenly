import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ServiceO } from "@react-vant/icons";
import { Toast } from "react-vant";
import {
  CarePlanComponent,
  CareRecordComponent,
  CareReminder,
  CareStats,
  CareForm,
} from "../../components/care";
import Loading from "../../components/common/Loading";
import { useCare, useTitle } from "../../hooks";
import { usePlant } from "../../hooks/usePlant";
import type { CareRecord, CareTask, Plant } from "../../store/types";
import ui from "../../components/common/ui.module.css";
import styles from "./care.module.css";

type CareTab = "plan" | "completed" | "records";

const CarePage: React.FC = () => {
  const navigate = useNavigate();
  useTitle();

  const [activeTab, setActiveTab] = useState<CareTab>("plan");
  const [showAddForm, setShowAddForm] = useState(false);
  const tabRefs = useRef<Record<CareTab, HTMLButtonElement | null>>({
    plan: null,
    completed: null,
    records: null,
  });

  const {
    careRecords,
    careTasks,
    careLoading,
    fetchCarePlans,
    fetchCareRecords,
    fetchCareTasks,
    addCareTask,
    deleteCareTask,
    completeCareTask,
    addCareRecord,
    deleteCareRecord,
    todayTasks,
    overdueTasks,
    careStats,
  } = useCare();

  const { plants, fetchPlants } = usePlant();

  const records = useMemo<CareRecord[]>(
    () => (Array.isArray(careRecords) ? (careRecords as CareRecord[]) : []),
    [careRecords]
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchCarePlans(),
          fetchCareRecords(),
          fetchCareTasks(),
          fetchPlants(),
        ]);
      } catch (error) {
        console.error("加载数据失败:", error);
        alert("加载数据失败");
      }
    };
    loadData();
  }, [fetchCarePlans, fetchCareRecords, fetchCareTasks, fetchPlants]);

  const handleAddTask = useCallback(
    async (taskData: Partial<CareTask>) => {
      try {
        const result = await addCareTask(taskData);
        if (result.success) {
          alert("添加任务成功");
          setShowAddForm(false);
          await fetchCareTasks();
        } else {
          alert(`添加任务失败: ${result.error || "未知错误"}`);
        }
      } catch (error) {
        console.error("添加任务失败:", error);
        alert("添加任务失败");
      }
    },
    [addCareTask, fetchCareTasks]
  );

  const handleEditTask = useCallback(
    (task: CareTask) => {
      navigate(`/care/edit/${task.id}`);
    },
    [navigate]
  );

  const handleDeleteTask = useCallback(
    async (task: CareTask) => {
      if (!task?.id) {
        alert("任务信息错误");
        return;
      }
      try {
        const result = await deleteCareTask(task.id);
        if (result?.success) {
          alert("删除任务成功");
          await fetchCareTasks();
        } else {
          alert(`删除任务失败: ${result?.error || "未知错误"}`);
        }
      } catch (error) {
        console.error("删除任务失败:", error);
        alert("删除任务失败");
      }
    },
    [deleteCareTask, fetchCareTasks]
  );

  const handleCompleteTask = useCallback(
    async (task: CareTask) => {
      if (!task?.id) {
        alert("任务信息错误");
        return;
      }
      try {
        const result = await completeCareTask(task.id);
        if (result?.success) {
          try {
            await addCareRecord({
              plantId: task.plantId,
              plantName: task.plantName,
              type: task.type,
              title: task.title,
              description: task.description,
            });
            await fetchCareRecords();
          } catch (recordError) {
            console.error("生成养护记录失败:", recordError);
          }
          alert("任务已完成");
          await fetchCareTasks();
        } else {
          alert(`操作失败: ${result?.error || "未知错误"}`);
        }
      } catch (error) {
        console.error("完成任务失败:", error);
        alert("操作失败");
      }
    },
    [completeCareTask, addCareRecord, fetchCareRecords, fetchCareTasks]
  );

  const handleCloseForm = useCallback(() => {
    setShowAddForm(false);
  }, []);

  const handleInlineAdd = useCallback(() => {
    setShowAddForm(true);
  }, []);

  const handleEditRecord = useCallback((record: CareRecord) => {
    Toast.info("记录编辑功能开发中...");
    console.log("编辑记录:", record);
  }, []);

  const handleDeleteRecord = useCallback(
    async (record: CareRecord) => {
      try {
        const confirmed = window.confirm(
          `确定要删除"${record.title}"记录吗？删除后无法恢复。`
        );
        if (!confirmed) return;

        const result = await deleteCareRecord(record.id);
        if (result.success) {
          Toast.success("删除记录成功");
          await fetchCareRecords();
        } else {
          Toast.fail(result.error || "删除记录失败");
        }
      } catch (error) {
        console.error("删除记录失败:", error);
        Toast.fail("删除记录失败");
      }
    },
    [deleteCareRecord, fetchCareRecords]
  );

  const pendingTasks = useMemo<CareTask[]>(() => {
    if (!Array.isArray(careTasks)) return [];
    return careTasks.filter(
      (task: CareTask) => task && task.id && !task.completed
    );
  }, [careTasks]);

  const completedTasks = useMemo<CareTask[]>(() => {
    if (!Array.isArray(careTasks)) return [];
    return careTasks.filter(
      (task: CareTask) => task && task.id && task.completed
    );
  }, [careTasks]);

  const groupedPendingTasks = useMemo(() => {
    const groups: Record<string, CareTask[]> = {};
    pendingTasks.forEach((task: CareTask) => {
      if (task && task.plantId && task.id) {
        if (!groups[task.plantId]) {
          groups[task.plantId] = [];
        }
        groups[task.plantId].push(task);
      }
    });
    return groups;
  }, [pendingTasks]);

  const groupedCompletedTasks = useMemo(() => {
    const groups: Record<string, CareTask[]> = {};
    completedTasks.forEach((task: CareTask) => {
      if (task && task.plantId && task.id) {
        if (!groups[task.plantId]) {
          groups[task.plantId] = [];
        }
        groups[task.plantId].push(task);
      }
    });
    return groups;
  }, [completedTasks]);

  const plantOptions = useMemo(() => {
    if (!Array.isArray(plants)) return [];
    return plants
      .filter((plant: Plant) => plant && plant.id && plant.name)
      .map((plant: Plant) => ({
        id: plant.id,
        name: plant.name,
      }));
  }, [plants]);

  const plantNameById = useMemo(() => {
    const map: Record<string, string> = {};
    plantOptions.forEach((plant) => {
      map[plant.id] = plant.name;
    });
    return map;
  }, [plantOptions]);

  const tabs: Array<{ key: CareTab; label: string; count: number }> = [
    { key: "plan", label: "待完成", count: pendingTasks.length },
    { key: "completed", label: "已完成", count: completedTasks.length },
    { key: "records", label: "记录", count: records.length },
  ];

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }
    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab.key);
    tabRefs.current[nextTab.key]?.focus();
  };

  if (careLoading && careTasks.length === 0) {
    return (
      <div className={ui.page}>
        <Loading text="正在整理养护计划..." />
      </div>
    );
  }

  return (
    <div className={ui.page}>
      <div className={ui.pageHead}>
        <div className={ui.pageHeadCopy}>
          <h1 className={ui.title}>养护计划</h1>
          <p className={ui.subtitle}>
            按植物查看接下来要做的事，把浇水、施肥和修剪安排得井井有条。
          </p>
        </div>
        <div className={ui.actions}>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={handleInlineAdd}
          >
            <Plus />
            添加任务
          </button>
        </div>
      </div>

      {Array.isArray(todayTasks) && todayTasks.length > 0 && (
        <div className={styles.reminderSection}>
          <CareReminder
            reminders={todayTasks.filter(
              (task: CareTask) => task && task.id
            )}
            onComplete={handleCompleteTask}
            onSnooze={() => {}}
            onDismiss={() => {}}
          />
        </div>
      )}

      <div className={styles.statsSection}>
        <CareStats
          stats={{
            totalPlants: Array.isArray(plants) ? plants.length : 0,
            totalTasks: Array.isArray(careTasks) ? careTasks.length : 0,
            completedTasks: completedTasks.length,
            overdueTasks: Array.isArray(overdueTasks) ? overdueTasks.length : 0,
            thisWeekTasks: pendingTasks.length,
            completionRate: Math.round(careStats?.completionRate || 0),
          }}
        />
      </div>

      <section className={styles.taskSection} aria-label="养护任务与记录">
        <div
          className={styles.tabBar}
          role="tablist"
          aria-label="养护任务视图"
        >
          {tabs.map((tab, index) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                ref={(element) => {
                  tabRefs.current[tab.key] = element;
                }}
                type="button"
                role="tab"
                id={`care-tab-${tab.key}`}
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                className={styles.tabButton}
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {tab.label}
                <span className={styles.tabCount}>{tab.count}</span>
              </button>
            );
          })}
        </div>

        <div
          id="care-tabpanel"
          role="tabpanel"
          aria-labelledby={`care-tab-${activeTab}`}
          className={styles.tabPanel}
        >
          {activeTab === "plan" && (
            <div className={styles.planList}>
              {Object.keys(groupedPendingTasks).length > 0 ? (
                Object.entries(groupedPendingTasks).map(
                  ([plantId, plantTasks]) => {
                    const validTasks = (plantTasks || []).filter(
                      (task) => task && task.id
                    );
                    if (validTasks.length === 0) return null;
                    const sortedTasks = [...validTasks].sort(
                      (a, b) =>
                        new Date(a.dueDate || 0).getTime() -
                        new Date(b.dueDate || 0).getTime()
                    );
                    const firstTask = sortedTasks[0];
                    return (
                      <CarePlanComponent
                        key={plantId}
                        plan={{
                          id: `plan-${plantId}`,
                          plantId,
                          plantName:
                            firstTask?.plantName ||
                            plantNameById[plantId] ||
                            "未知植物",
                          tasks: sortedTasks,
                          nextTask: sortedTasks[0],
                          progress: 0,
                          createdAt:
                            firstTask?.createdAt || new Date().toISOString(),
                        }}
                        onTaskComplete={handleCompleteTask}
                        onTaskEdit={handleEditTask}
                        onTaskDelete={handleDeleteTask}
                      />
                    );
                  }
                )
              ) : (
                <div className={ui.empty}>
                  <span className={styles.emptyIcon}>
                    <ServiceO />
                  </span>
                  <h3>暂无待完成任务</h3>
                  <p>从一次浇水开始，给植物安排一个明确的照顾时间。</p>
                  <button
                    type="button"
                    className={ui.btnPrimary}
                    onClick={handleInlineAdd}
                  >
                    <Plus />
                    添加养护任务
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "completed" && (
            <div className={styles.planList}>
              {Object.keys(groupedCompletedTasks).length > 0 ? (
                Object.entries(groupedCompletedTasks).map(
                  ([plantId, plantTasks]) => {
                    const validTasks = (plantTasks || []).filter(
                      (task) => task && task.id
                    );
                    if (validTasks.length === 0) return null;
                    const firstTask = validTasks[0];
                    return (
                      <CarePlanComponent
                        key={plantId}
                        plan={{
                          id: `plan-completed-${plantId}`,
                          plantId,
                          plantName:
                            firstTask?.plantName ||
                            plantNameById[plantId] ||
                            "未知植物",
                          tasks: validTasks,
                          progress: 100,
                          createdAt:
                            firstTask?.createdAt || new Date().toISOString(),
                        }}
                        onTaskEdit={handleEditTask}
                        onTaskDelete={handleDeleteTask}
                      />
                    );
                  }
                )
              ) : (
                <div className={ui.empty}>
                  <span className={styles.emptyIcon}>
                    <ServiceO />
                  </span>
                  <h3>还没有已完成的任务</h3>
                  <p>每完成一项照顾，它都会安静地出现在这里。</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "records" && (
            <div className={styles.recordList}>
              {records.length > 0 ? (
                records
                  .filter((record) => record && record.id)
                  .map((record) => (
                    <CareRecordComponent
                      key={record.id}
                      record={record}
                      onEdit={handleEditRecord}
                      onDelete={handleDeleteRecord}
                    />
                  ))
              ) : (
                <div className={ui.empty}>
                  <span className={styles.emptyIcon}>
                    <ServiceO />
                  </span>
                  <h3>暂无养护记录</h3>
                  <p>完成养护任务后，记录会整理在这里，方便回看。</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <CareForm
        visible={showAddForm}
        onClose={handleCloseForm}
        onSubmit={handleAddTask}
        plants={plantOptions}
        loading={careLoading}
      />
    </div>
  );
};

export default CarePage;
