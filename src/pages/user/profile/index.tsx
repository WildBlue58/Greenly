import React, { useState, useEffect } from "react";
import { Dialog, Field } from "react-vant";
import {
  Arrow,
  AwardO,
  ChatO,
  Edit,
  FlowerO,
  Lock,
  NotesO,
  ServiceO,
  SettingO,
} from "@react-vant/icons";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../../store";
import type { CareRecord, CareTask } from "../../../store/types";
import { useCare } from "../../../hooks/useCare";
import { AvatarUpload } from "../../../components/common";
import { PlantGlyph } from "../../../components/common/PlantGlyph";
import type { PlantGlyphName } from "../../../components/common/PlantGlyph";
import { formatRelativeDate } from "../../../utils/date";
import { useTitle } from "../../../hooks";
import ui from "../../../components/common/ui.module.css";
import styles from "./profile.module.css";

const getActivityGlyph = (type?: string): PlantGlyphName => {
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
      return "leaf";
  }
};

const UserProfile: React.FC = () => {
  useTitle();
  const { user, plants = [], updateProfile } = useStore();
  const { careTasks, careRecords, fetchCareTasks, fetchCareRecords } = useCare();
  const navigate = useNavigate();
  const [showEditName, setShowEditName] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [isUpdating, setIsUpdating] = useState(false);

  const records = Array.isArray(careRecords)
    ? (careRecords as CareRecord[])
    : [];

  useEffect(() => {
    fetchCareTasks();
    fetchCareRecords();
  }, [fetchCareTasks, fetchCareRecords]);

  const calculateDaysActive = () => {
    if (!user?.createdAt) return 30;
    const createdDate = new Date(user.createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(diffDays, 1);
  };

  const userStats = {
    totalPlants: plants.length,
    healthyPlants: plants.filter((p) => p.status === "healthy").length,
    careTasks: careTasks.length,
    daysActive: calculateDaysActive(),
  };

  const menuItems = [
    {
      icon: FlowerO,
      title: "我的植物",
      desc: `${userStats.totalPlants} 株植物档案`,
      tone: "lime",
      onClick: () => navigate("/plant"),
    },
    {
      icon: ServiceO,
      title: "养护记录",
      desc: "查看养护任务与历史记录",
      tone: "moss",
      onClick: () => navigate("/care"),
    },
    {
      icon: ChatO,
      title: "AI 助手",
      desc: "植物识别与养护咨询",
      tone: "clay",
      onClick: () => navigate("/ai"),
    },
    {
      icon: SettingO,
      title: "设置",
      desc: "个人资料与应用设置",
      tone: "muted",
      onClick: () => navigate("/user/profile"),
    },
  ];

  const calculateAchievements = () => {
    const completedTasks = careTasks.filter(
      (task: CareTask) => task.completed
    ).length;
    const healthyPlantsCount = plants.filter(
      (p) => p.status === "healthy"
    ).length;

    return [
      {
        name: "植物新手",
        desc: "添加第一株植物",
        earned: plants.length > 0,
      },
      {
        name: "养护达人",
        desc: "完成 10 次养护任务",
        earned: completedTasks >= 10,
      },
      {
        name: "绿手指",
        desc: "拥有 5 株健康植物",
        earned: healthyPlantsCount >= 5,
      },
      {
        name: "AI 专家",
        desc: "使用 AI 助手 10 次",
        earned: false,
      },
    ];
  };

  const achievements = calculateAchievements();
  const earnedCount = achievements.filter((item) => item.earned).length;

  const handleEditName = () => {
    setNewName(user?.name || "");
    setShowEditName(true);
  };

  const handleSaveName = async () => {
    if (!newName.trim()) {
      alert("请输入有效的用户名");
      return;
    }

    try {
      setIsUpdating(true);
      await updateProfile({ name: newName.trim() });
      alert("用户名更新成功！");
      setShowEditName(false);
    } catch (error) {
      console.error("更新用户名失败:", error);
      alert("更新失败，请重试");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setShowEditName(false);
    setNewName(user?.name || "");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  };

  return (
    <div className={ui.page}>
      <div className={ui.pageHead}>
        <div className={ui.pageHeadCopy}>
          <h1 className={ui.title}>个人中心</h1>
          <p className={ui.subtitle}>
            管理你的头像与昵称，回看最近的养护足迹和已经拿到的小成就。
          </p>
        </div>
      </div>

      <section className={styles.profileHero}>
        <AvatarUpload
          src={user?.avatar}
          alt={user?.name || "用户头像"}
          size={88}
        />
        <div className={styles.profileInfo}>
          <div className={styles.nameRow}>
            <h2 className={styles.userName}>{user?.name || "植物爱好者"}</h2>
            <button
              type="button"
              className={styles.editNameButton}
              onClick={handleEditName}
            >
              <Edit />
              编辑昵称
            </button>
          </div>
          <p className={styles.userBio}>热爱植物，享受养护的乐趣。</p>
          <div className={styles.userTags}>
            <span className={`${ui.pill} ${ui.pillHealthy}`}>植物新手</span>
            <span className={`${ui.pill} ${ui.pillMuted}`}>活跃用户</span>
          </div>
        </div>
      </section>

      <section
        className={styles.statsStrip}
        aria-label="个人养护数据概览"
      >
        <div className={styles.statItem}>
          <span>总植物</span>
          <strong>{userStats.totalPlants}</strong>
        </div>
        <div className={styles.statItem}>
          <span>健康植物</span>
          <strong>{userStats.healthyPlants}</strong>
        </div>
        <div className={styles.statItem}>
          <span>养护任务</span>
          <strong>{userStats.careTasks}</strong>
        </div>
        <div className={styles.statItem}>
          <span>活跃天数</span>
          <strong>{userStats.daysActive}</strong>
        </div>
      </section>

      <div className={styles.contentGrid}>
        <div className={styles.mainColumn}>
          <section className={`${ui.panel} ${styles.menuPanel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>我的空间</h2>
                <p className={ui.panelSub}>快速回到常用的养护入口。</p>
              </div>
            </div>
            <div className={styles.menuList}>
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    className={styles.menuRow}
                    onClick={item.onClick}
                  >
                    <span
                      className={`${styles.menuIcon} ${styles[item.tone]}`}
                    >
                      <Icon />
                    </span>
                    <span className={styles.menuCopy}>
                      <strong>{item.title}</strong>
                      <small>{item.desc}</small>
                    </span>
                    <Arrow className={styles.menuArrow} />
                  </button>
                );
              })}
            </div>
          </section>

          <section className={`${ui.panel} ${styles.achievementsPanel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>我的成就</h2>
                <p className={ui.panelSub}>
                  已获得 {earnedCount} / {achievements.length}
                </p>
              </div>
            </div>
            <ul className={styles.achievementList}>
              {achievements.map((achievement) => (
                <li
                  key={achievement.name}
                  className={`${styles.achievementRow} ${
                    achievement.earned ? "" : styles.achievementLocked
                  }`}
                >
                  <span
                    className={`${styles.achievementIcon} ${
                      achievement.earned
                        ? styles.achievementIconEarned
                        : ""
                    }`}
                  >
                    {achievement.earned ? <AwardO /> : <Lock />}
                  </span>
                  <span className={styles.achievementCopy}>
                    <strong>{achievement.name}</strong>
                    <small>{achievement.desc}</small>
                  </span>
                  <span
                    className={`${ui.pill} ${
                      achievement.earned ? ui.pillHealthy : ui.pillMuted
                    }`}
                  >
                    {achievement.earned ? "已获得" : "未获得"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className={styles.sideColumn}>
          <section className={`${ui.panel} ${styles.activityPanel}`}>
            <div className={ui.panelHead}>
              <div>
                <h2 className={ui.panelTitle}>最近活动</h2>
                <p className={ui.panelSub}>最近的养护记录会出现在这里。</p>
              </div>
            </div>
            {records.length > 0 ? (
              <ul className={styles.activityList}>
                {records.slice(0, 4).map((record) => (
                  <li key={record.id} className={styles.activityRow}>
                    <span className={styles.activityIcon}>
                      <PlantGlyph
                        name={getActivityGlyph(record.type)}
                        size={17}
                      />
                    </span>
                    <span className={styles.activityCopy}>
                      <strong>{record.title}</strong>
                      <small>
                        {record.plantName} ·{" "}
                        {formatRelativeDate(new Date(record.completedAt))}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.emptyActivity}>
                <span className={styles.emptyActivityIcon}>
                  <NotesO />
                </span>
                <strong>暂无活动记录</strong>
                <p>完成一次养护任务后，这里会留下最近的照顾足迹。</p>
              </div>
            )}
          </section>

          <section className={styles.logoutSection}>
            <button
              type="button"
              className={`${ui.btnDanger} ${styles.logoutButton}`}
              onClick={handleLogout}
            >
              退出登录
            </button>
            <p className={styles.logoutHint}>
              退出后，本地保存的植物与养护数据仍会保留。
            </p>
          </section>
        </aside>
      </div>

      <Dialog
        visible={showEditName}
        title="编辑昵称"
        showCancelButton
        confirmButtonText={isUpdating ? "保存中..." : "保存"}
        cancelButtonText="取消"
        onConfirm={handleSaveName}
        onCancel={handleCancelEdit}
        className={styles.editNameDialog}
      >
        <div className={styles.editNameContent}>
          <Field
            value={newName}
            onChange={setNewName}
            placeholder="请输入新的昵称"
            maxLength={20}
            showWordLimit
            clearable
            label="昵称"
            autoFocus
          />
        </div>
      </Dialog>
    </div>
  );
};

export default UserProfile;
