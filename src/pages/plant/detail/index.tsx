import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarO,
  Checked,
  ClockO,
  Delete,
  Edit,
  LocationO,
} from "@react-vant/icons";
import { useStore } from "../../../store";
import { useTitle } from "../../../hooks";
import Loading from "../../../components/common/Loading";
import { PlantImage } from "../../../components/common";
import { PlantGlyph } from "../../../components/common/PlantGlyph";
import ui from "../../../components/common/ui.module.css";
import styles from "./detail.module.css";

interface PlantDetailView {
  id: string;
  name: string;
  species: string;
  status: "healthy" | "needs_care" | "sick";
  image: string;
  location: string;
  createdAt: Date;
  lastWatered: Date;
  nextWatering: Date;
  wateringFrequency: number;
  careLevel: "easy" | "medium" | "hard";
  lightNeeds: "low" | "medium" | "high";
  waterNeeds: "low" | "medium" | "high";
  temperature: {
    min: number;
    max: number;
  };
  humidity: number;
  description: string;
  careTips: string[];
}

const parseDate = (value: unknown, fallbackOffsetDays = 0) => {
  if (value) {
    const date = new Date(value as string);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }
  return new Date(Date.now() + fallbackOffsetDays * 24 * 60 * 60 * 1000);
};

const formatDate = (date: Date) =>
  date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

const getStatusMeta = (status: PlantDetailView["status"]) => {
  if (status === "sick") {
    return { text: "生病", className: ui.pillDanger };
  }
  if (status === "needs_care") {
    return { text: "需要养护", className: ui.pillAttention };
  }
  return { text: "健康", className: ui.pillHealthy };
};

const getCareLevelText = (level: PlantDetailView["careLevel"]) => {
  switch (level) {
    case "medium":
      return "中等养护";
    case "hard":
      return "困难养护";
    default:
      return "简单养护";
  }
};

const getLightText = (light: PlantDetailView["lightNeeds"]) => {
  switch (light) {
    case "low":
      return "低光照";
    case "high":
      return "高光照";
    default:
      return "中等光照";
  }
};

const getWaterText = (water: PlantDetailView["waterNeeds"]) => {
  switch (water) {
    case "low":
      return "少浇水";
    case "high":
      return "多浇水";
    default:
      return "适中浇水";
  }
};

const PlantDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { plants = [], deletePlant, waterPlant, fetchPlants } = useStore();

  useTitle();

  const [ready, setReady] = useState(false);
  const [watering, setWatering] = useState(false);
  const [waterMessage, setWaterMessage] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        await fetchPlants();
      } finally {
        if (active) {
          setReady(true);
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [fetchPlants]);

  const plant = useMemo<PlantDetailView | null>(() => {
    if (!id) return null;
    const foundPlant = plants.find((item) => item.id === id);
    if (!foundPlant) return null;

    const rawStatus = foundPlant.status;
    const status: PlantDetailView["status"] =
      rawStatus === "sick"
        ? "sick"
        : rawStatus === "needs_care" ||
            (!rawStatus && foundPlant.health !== "good")
          ? "needs_care"
          : "healthy";

    return {
      id: foundPlant.id,
      name: foundPlant.name || "未命名植物",
      species: foundPlant.species || "未知品种",
      status,
      image:
        foundPlant.image ||
        "https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?w=400",
      location: foundPlant.location || "未设置位置",
      createdAt: parseDate(foundPlant.createdAt),
      lastWatered: parseDate(foundPlant.lastWatered),
      nextWatering: parseDate(foundPlant.nextWatering, 7),
      wateringFrequency: foundPlant.wateringFrequency || 7,
      careLevel: foundPlant.careLevel || "easy",
      lightNeeds: foundPlant.lightNeeds || "medium",
      waterNeeds: foundPlant.waterNeeds || "medium",
      temperature: foundPlant.temperature || { min: 15, max: 30 },
      humidity: foundPlant.humidity ?? 60,
      description:
        foundPlant.description ||
        foundPlant.notes ||
        "还没有为这株植物写下描述，可以在编辑页补充它的来历和变化。",
      careTips:
        Array.isArray(foundPlant.careTips) && foundPlant.careTips.length > 0
          ? foundPlant.careTips
          : [
              "保持土壤适度湿润",
              "提供适当的光照",
              "定期检查植物状态",
            ],
    };
  }, [id, plants]);

  const handleEdit = () => {
    navigate(`/plant/edit/${id}`);
  };

  const handleDelete = async () => {
    if (!plant) return;
    if (window.confirm("确定要删除这株植物吗？")) {
      try {
        await deletePlant(plant.id);
        navigate("/plant/list");
      } catch (error) {
        console.error("删除植物失败:", error);
        alert("删除失败，请重试");
      }
    }
  };

  const handleWater = async () => {
    if (!plant || watering) return;
    setWatering(true);
    try {
      await waterPlant(plant.id);
      setWaterMessage("已记录今天的浇水，下一次浇水时间已自动顺延。");
    } catch (error) {
      console.error("记录浇水失败:", error);
      alert("记录浇水失败，请重试");
    } finally {
      setWatering(false);
    }
  };

  if (!ready) {
    return (
      <div className={ui.page}>
        <Loading text="正在读取植物档案..." />
      </div>
    );
  }

  if (!plant) {
    return (
      <div className={ui.page}>
        <div className={ui.empty}>
          <h3>植物不存在</h3>
          <p>这株植物可能已经被删除，或者链接里的编号有误。</p>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => navigate("/plant/list")}
          >
            返回植物列表
          </button>
        </div>
      </div>
    );
  }

  const statusMeta = getStatusMeta(plant.status);
  const daysUntilWatering = Math.ceil(
    (plant.nextWatering.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const cycleMs = Math.max(
    1000 * 60 * 60,
    plant.nextWatering.getTime() - plant.lastWatered.getTime()
  );
  const elapsedMs = Math.min(
    cycleMs,
    Math.max(0, Date.now() - plant.lastWatered.getTime())
  );
  const hydrationProgress = Math.min(
    100,
    Math.max(0, Math.round((elapsedMs / cycleMs) * 100))
  );
  const wateringLabel =
    daysUntilWatering <= 0
      ? daysUntilWatering === 0
        ? "今天该浇水了"
        : `已超过 ${Math.abs(daysUntilWatering)} 天`
      : `还有 ${daysUntilWatering} 天`;

  return (
    <div className={ui.page}>
      <div className={styles.topBar}>
        <button
          type="button"
          className={ui.backLink}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft />
          返回
        </button>
        <div className={ui.actions}>
          <button
            type="button"
            className={ui.btnSecondary}
            onClick={handleEdit}
          >
            <Edit />
            编辑档案
          </button>
          <button
            type="button"
            className={ui.btnDanger}
            onClick={handleDelete}
          >
            <Delete />
            删除
          </button>
        </div>
      </div>

      <article className={styles.hero}>
        <div className={styles.photoColumn}>
          <div className={styles.photoFrame}>
            <PlantImage
              src={plant.image}
              alt={plant.name}
              width="100%"
              height="100%"
            />
          </div>
        </div>

        <div className={styles.identity}>
          <div className={styles.badges}>
            <span className={`${ui.pill} ${statusMeta.className}`}>
              {statusMeta.text}
            </span>
            <span className={`${ui.pill} ${ui.pillMuted}`}>
              {getCareLevelText(plant.careLevel)}
            </span>
            <span className={`${ui.pill} ${ui.pillMuted}`}>
              <LocationO />
              {plant.location}
            </span>
          </div>

          <h1 className={styles.name}>{plant.name}</h1>
          <p className={styles.species}>{plant.species}</p>
          <p className={styles.description}>{plant.description}</p>

          <dl className={styles.quickFacts}>
            <div>
              <dt>
                <CalendarO />
                加入时间
              </dt>
              <dd>{formatDate(plant.createdAt)}</dd>
            </div>
            <div>
              <dt>
                <PlantGlyph name="water" size={15} />
                浇水周期
              </dt>
              <dd>每 {plant.wateringFrequency} 天</dd>
            </div>
            <div>
              <dt>
                <ClockO />
                上次浇水
              </dt>
              <dd>{formatDate(plant.lastWatered)}</dd>
            </div>
          </dl>

          <div className={styles.heroActions}>
            <button
              type="button"
              className={ui.btnPrimary}
              onClick={handleWater}
              disabled={watering}
            >
              <PlantGlyph name="water" size={16} />
              {watering ? "记录中..." : "立即浇水"}
            </button>
            <button
              type="button"
              className={ui.btnSecondary}
              onClick={() => navigate("/care")}
            >
              查看养护计划
            </button>
          </div>

          {waterMessage && (
            <p className={styles.feedback} role="status">
              <Checked />
              {waterMessage}
            </p>
          )}
        </div>
      </article>

      <section className={styles.careStrip} aria-label="养护需求">
        <div className={styles.careItem}>
          <span className={styles.careIcon}>
            <PlantGlyph name="water" size={20} />
          </span>
          <span className={styles.careMeta}>
            <small>浇水需求</small>
            <strong>{getWaterText(plant.waterNeeds)}</strong>
          </span>
        </div>
        <div className={styles.careItem}>
          <span className={styles.careIcon}>
            <PlantGlyph name="light" size={20} />
          </span>
          <span className={styles.careMeta}>
            <small>光照需求</small>
            <strong>{getLightText(plant.lightNeeds)}</strong>
          </span>
        </div>
        <div className={styles.careItem}>
          <span className={styles.careIcon}>
            <PlantGlyph name="temperature" size={20} />
          </span>
          <span className={styles.careMeta}>
            <small>适宜温度</small>
            <strong>
              {plant.temperature.min}°C – {plant.temperature.max}°C
            </strong>
          </span>
        </div>
        <div className={styles.careItem}>
          <span className={styles.careIcon}>
            <PlantGlyph name="humidity" size={20} />
          </span>
          <span className={styles.careMeta}>
            <small>湿度要求</small>
            <strong>{plant.humidity}%</strong>
          </span>
        </div>
      </section>

      <div className={styles.contentGrid}>
        <section className={`${ui.panel} ${styles.waterPanel}`}>
          <div className={styles.panelHead}>
            <div>
              <h2 className={ui.panelTitle}>浇水提醒</h2>
              <p className={ui.panelSub}>
                根据上次浇水时间与浇水周期估算。
              </p>
            </div>
            <span
              className={`${ui.pill} ${
                daysUntilWatering <= 0 ? ui.pillAttention : ui.pillHealthy
              }`}
            >
              {wateringLabel}
            </span>
          </div>

          <dl className={styles.waterStats}>
            <div>
              <dt>上次浇水</dt>
              <dd>{formatDate(plant.lastWatered)}</dd>
            </div>
            <div>
              <dt>下次浇水</dt>
              <dd>{formatDate(plant.nextWatering)}</dd>
            </div>
            <div>
              <dt>距离下次</dt>
              <dd>{Math.max(0, daysUntilWatering)} 天</dd>
            </div>
          </dl>

          <div className={styles.progressBlock}>
            <div className={styles.progressLabel}>
              <span>浇水周期</span>
              <span>{hydrationProgress}%</span>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={hydrationProgress}
              aria-label="浇水周期进度"
            >
              <span
                className={styles.progressFill}
                style={{ width: `${hydrationProgress}%` }}
              />
            </div>
            <p className={styles.progressNote}>
              进度接近 100% 时，说明它快要需要下一次浇水了。
            </p>
          </div>
        </section>

        <aside className={styles.sideColumn}>
          <section className={ui.panel}>
            <h2 className={ui.panelTitle}>养护技巧</h2>
            <ul className={styles.tipsList}>
              {plant.careTips.map((tip, index) => (
                <li key={`${tip}-${index}`} className={styles.tipItem}>
                  <span className={styles.tipIndex}>{index + 1}</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={ui.panel}>
            <h2 className={ui.panelTitle}>摆放位置</h2>
            <div className={styles.locationRow}>
              <span className={styles.locationIcon}>
                <LocationO />
              </span>
              <div>
                <strong>{plant.location}</strong>
                <p>记录当前摆放的位置，方便调整光照和浇水频率。</p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default PlantDetail;
