import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Arrow,
  ChatO,
  FlowerO,
  Plus,
  ServiceO,
  Success,
} from "@react-vant/icons";
import { useStore } from "../../store";
import { useCare, useTitle } from "../../hooks";
import type { Plant } from "../../store/types";
import styles from "./home.redesign.module.css";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { plants, fetchPlants, user } = useStore() as any;
  const { todayTasks, careStats, fetchCareTasks } = useCare();

  useTitle();

  const [stats, setStats] = useState({
    totalPlants: 0,
    healthyPlants: 0,
    needsCare: 0,
    todayTasks: 0,
  });

  useEffect(() => {
    fetchPlants();
    fetchCareTasks();
  }, [fetchPlants, fetchCareTasks]);

  useEffect(() => {
    setStats({
      totalPlants: plants.length,
      healthyPlants: plants.filter((plant: Plant) => plant.status === "healthy")
        .length,
      needsCare: plants.filter((plant: Plant) => plant.status === "needs_care")
        .length,
      todayTasks: todayTasks.length,
    });
  }, [plants, todayTasks]);

  const recentPlants = useMemo(() => plants.slice(0, 3), [plants]);
  const featuredPlant = recentPlants[0];
  const userName = user?.name || "植物爱好者";
  const careMessage =
    stats.needsCare > 0
      ? `今天有 ${stats.needsCare} 株植物需要你多看一眼。`
      : "今天植物状态都很稳定，继续保持。";

  const quickActions = [
    {
      icon: Plus,
      title: "添加植物",
      desc: "为新伙伴建立养护档案",
      tone: "lime",
      onClick: () => navigate("/plant/add"),
    },
    {
      icon: ServiceO,
      title: "养护计划",
      desc: "安排浇水、光照与施肥",
      tone: "moss",
      onClick: () => navigate("/care"),
    },
    {
      icon: ChatO,
      title: "问问小养",
      desc: "诊断叶片、虫害和生长状态",
      tone: "clay",
      onClick: () => navigate("/ai/chat"),
    },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1 className={styles.headline}>
            让每一片叶子，
            <br />
            <em>都有自己的节奏。</em>
          </h1>
          <p className={styles.heroText}>
            你好，{userName}。{careMessage}
          </p>
          <div className={styles.heroActions}>
            <button
              className={styles.primaryAction}
              type="button"
              onClick={() => navigate("/plant/add")}
            >
              <Plus />
              添加植物
            </button>
            <button
              className={styles.secondaryAction}
              type="button"
              onClick={() => navigate("/care")}
            >
              查看养护计划
              <Arrow />
            </button>
          </div>
        </div>

        <div className={styles.specimen}>
          <div className={styles.specimenFrame}>
            {featuredPlant?.image ? (
              <img src={featuredPlant.image} alt={featuredPlant.name} />
            ) : (
              <FlowerO className={styles.specimenFallback} />
            )}
          </div>
          <div className={styles.specimenCard}>
            <div>
              <span className={styles.specimenLabel}>今日焦点</span>
              <strong>{featuredPlant?.name || "第一株植物"}</strong>
            </div>
            <span className={styles.healthPill}>
              {featuredPlant?.status === "needs_care" ? "需要养护" : "状态良好"}
            </span>
          </div>
          <div className={styles.specimenFoot}>
            <span>{stats.totalPlants} 株植物</span>
            <span>{stats.healthyPlants} 株健康</span>
            <span>{stats.todayTasks} 项今日任务</span>
          </div>
        </div>
      </section>

      <section className={styles.healthStrip} aria-label="植物概览">
        <div className={styles.healthItem}>
          <span>植物档案</span>
          <strong>{stats.totalPlants}</strong>
        </div>
        <div className={styles.healthItem}>
          <span>健康状态</span>
          <strong>{stats.healthyPlants}</strong>
        </div>
        <div className={styles.healthItem}>
          <span>需要关注</span>
          <strong>{stats.needsCare}</strong>
        </div>
        <div className={styles.healthItem}>
          <span>今日任务</span>
          <strong>{stats.todayTasks}</strong>
        </div>
      </section>

      <div className={styles.contentGrid}>
        <section className={styles.plantsSection}>
          <div className={styles.sectionHead}>
            <h2>我的植物</h2>
            <button
              className={styles.textButton}
              type="button"
              onClick={() => navigate("/plant/list")}
            >
              查看全部
              <Arrow />
            </button>
          </div>

          {recentPlants.length > 0 ? (
            <ul className={styles.plantGrid}>
              {recentPlants.map((plant: Plant) => (
                <li className={styles.plantCard} key={plant.id}>
                  <div className={styles.plantImage}>
                    <img src={plant.image} alt={plant.name} />
                    <span
                      className={
                        plant.status === "healthy"
                          ? styles.statusHealthy
                          : styles.statusAttention
                      }
                    >
                      {plant.status === "healthy" ? "健康" : "需养护"}
                    </span>
                  </div>
                  <div className={styles.plantBody}>
                    <div>
                      <h3>{plant.name}</h3>
                      <p>
                        {plant.species || "观叶植物"}
                        {plant.location ? ` · ${plant.location}` : ""}
                      </p>
                      {plant.wateringFrequency ? (
                        <p className={styles.plantCareMeta}>
                          每 {plant.wateringFrequency} 天浇水
                        </p>
                      ) : null}
                    </div>
                    <button
                      className={styles.circleButton}
                      type="button"
                      aria-label={`查看${plant.name}详情`}
                      onClick={() => navigate(`/plant/detail/${plant.id}`)}
                    >
                      <Arrow />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.emptyState}>
              <FlowerO />
              <h3>还没有植物档案</h3>
              <p>从第一株植物开始，记录它的光照、浇水和生长变化。</p>
              <button
                className={styles.primaryAction}
                type="button"
                onClick={() => navigate("/plant/add")}
              >
                添加第一株植物
              </button>
            </div>
          )}
        </section>

        <aside className={styles.sideColumn}>
          <section className={styles.actionPanel}>
            <div className={styles.compactHead}>
              <h2>接下来做什么</h2>
            </div>
            <ul className={styles.actionList}>
              {quickActions.map((action, index) => (
                <li key={index}>
                  <button
                    className={styles.actionRow}
                    type="button"
                    onClick={action.onClick}
                  >
                    <span
                      className={`${styles.actionIcon} ${styles[action.tone]}`}
                    >
                      <action.icon />
                    </span>
                    <span className={styles.actionCopy}>
                      <strong>{action.title}</strong>
                      <small>{action.desc}</small>
                    </span>
                    <Arrow className={styles.actionArrow} />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.carePanel}>
            <div className={styles.compactHead}>
              <h2>今日养护</h2>
              <span className={styles.taskCount}>
                {todayTasks.length > 0
                  ? `${careStats?.completedCount ?? 0}/${todayTasks.length}`
                  : "0/0"}
              </span>
            </div>
            {todayTasks.length > 0 ? (
              <ul className={styles.taskList}>
                {todayTasks.map((task: any) => (
                  <li
                    key={task.id}
                    className={`${styles.taskRow} ${
                      task.completed ? styles.taskDone : ""
                    }`}
                  >
                    <span className={styles.taskCheck}>
                      {task.completed ? <Success /> : null}
                    </span>
                    <span>{task.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.careEmpty}>
                <div className={styles.carePhoto}>
                  <img src="/plants/succulent.jpg" alt="" />
                </div>
                <strong>今天没有紧急任务</strong>
                <p>给叶片擦擦灰，或者检查一下盆土湿度，都是很好的日常照顾。</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default Home;
