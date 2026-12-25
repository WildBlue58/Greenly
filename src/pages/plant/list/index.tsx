import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PullRefresh } from "react-vant";
import {
  Arrow,
  CalendarO,
  Close,
  FlowerO,
  LocationO,
  Plus,
  Search,
} from "@react-vant/icons";
import { useStore } from "../../../store";
import { useTitle } from "../../../hooks";
import { PlantImage } from "../../../components/common";
import { PlantGlyph } from "../../../components/common/PlantGlyph";
import ui from "../../../components/common/ui.module.css";
import styles from "./list.module.css";

type StatusFilter = "all" | "healthy" | "needs_care" | "sick";

const formatDate = (value?: string) => {
  if (!value) return "未知";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "未知";
  return date.toLocaleDateString("zh-CN", {
    month: "numeric",
    day: "numeric",
  });
};

const PlantList: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { plants = [], fetchPlants } = useStore();

  useTitle();

  const [searchValue, setSearchValue] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>("all");
  const [locationFilter, setLocationFilter] = useState("all");

  useEffect(() => {
    fetchPlants();
  }, [fetchPlants, location.pathname]);

  const onRefresh = async () => {
    await fetchPlants();
  };

  const statusCounts = useMemo(
    () => ({
      all: plants.length,
      healthy: plants.filter((plant) => plant.status === "healthy").length,
      needs_care: plants.filter((plant) => plant.status === "needs_care")
        .length,
      sick: plants.filter((plant) => plant.status === "sick").length,
    }),
    [plants]
  );

  const statusOptions = useMemo(() => {
    const base: Array<{
      value: StatusFilter;
      label: string;
      count: number;
    }> = [
      { value: "all", label: "全部", count: statusCounts.all },
      { value: "healthy", label: "健康", count: statusCounts.healthy },
      {
        value: "needs_care",
        label: "需要养护",
        count: statusCounts.needs_care,
      },
    ];
    if (statusCounts.sick > 0) {
      base.push({ value: "sick", label: "生病", count: statusCounts.sick });
    }
    return base;
  }, [statusCounts]);

  const locationOptions = useMemo<string[]>(
    () =>
      Array.from(
        new Set<string>(
          plants
            .map((plant) => plant.location)
            .filter((item: unknown): item is string => Boolean(item))
        )
      ),
    [plants]
  );

  const filteredPlants = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    return plants.filter((plant) => {
      const name = (plant.name || "").toLowerCase();
      const species = (plant.species || "").toLowerCase();
      const matchesSearch =
        !keyword || name.includes(keyword) || species.includes(keyword);
      const matchesStatus =
        filterStatus === "all" || plant.status === filterStatus;
      const matchesLocation =
        locationFilter === "all" || plant.location === locationFilter;
      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [plants, searchValue, filterStatus, locationFilter]);

  const hasActiveFilters =
    searchValue.trim() !== "" ||
    filterStatus !== "all" ||
    locationFilter !== "all";

  const clearFilters = () => {
    setSearchValue("");
    setFilterStatus("all");
    setLocationFilter("all");
  };

  const getStatusMeta = (status: string) => {
    if (status === "sick") {
      return { text: "生病", className: styles.statusSick };
    }
    if (status === "needs_care") {
      return { text: "需要养护", className: styles.statusAttention };
    }
    return { text: "健康", className: styles.statusHealthy };
  };

  return (
    <div className={ui.page}>
      <div className={ui.pageHead}>
        <div className={ui.pageHeadCopy}>
          <h1 className={ui.title}>我的植物</h1>
          <p className={ui.subtitle}>
            共 {statusCounts.all} 株植物，{statusCounts.healthy} 株状态良好
            {statusCounts.needs_care > 0
              ? `，${statusCounts.needs_care} 株需要多看一眼`
              : ""}
            。
          </p>
        </div>
        <div className={ui.actions}>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => navigate("/plant/add")}
          >
            <Plus />
            添加植物
          </button>
        </div>
      </div>

      <section className={styles.toolbar} aria-label="搜索与筛选植物">
        <div className={styles.searchField}>
          <Search className={styles.searchIcon} />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="搜索植物名称或品种"
            className={styles.searchInput}
            aria-label="搜索植物名称或品种"
          />
          {searchValue && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={() => setSearchValue("")}
              aria-label="清空搜索"
            >
              <Close />
            </button>
          )}
        </div>

        <div className={styles.filterRow}>
          <div
            className={styles.filterPills}
            role="group"
            aria-label="按健康状态筛选"
          >
            {statusOptions.map((option) => {
              const isActive = filterStatus === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`${styles.filterPill} ${
                    isActive ? styles.filterPillActive : ""
                  }`}
                  aria-pressed={isActive}
                  onClick={() => setFilterStatus(option.value)}
                >
                  {option.label}
                  <span className={styles.filterCount}>{option.count}</span>
                </button>
              );
            })}
          </div>

          {locationOptions.length > 0 && (
            <label className={styles.locationSelect}>
              <span className={ui.srOnly}>按摆放位置筛选</span>
              <LocationO />
              <select
                value={locationFilter}
                onChange={(event) => setLocationFilter(event.target.value)}
                aria-label="按摆放位置筛选"
              >
                <option value="all">全部位置</option>
                {locationOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className={styles.resultLine} aria-live="polite">
          <span>
            显示 {filteredPlants.length} / {plants.length} 株植物
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              className={styles.resetLink}
              onClick={clearFilters}
            >
              清空筛选
            </button>
          )}
        </div>
      </section>

      <PullRefresh onRefresh={onRefresh} className={styles.pullRefresh}>
        {filteredPlants.length > 0 ? (
          <ul className={styles.plantGrid}>
            {filteredPlants.map((plant) => {
              const statusMeta = getStatusMeta(plant.status);
              return (
                <li key={plant.id} className={styles.plantCard}>
                  <Link
                    to={`/plant/detail/${plant.id}`}
                    className={styles.cardLink}
                  >
                    <div className={styles.imageWrap}>
                      <PlantImage
                        src={plant.image}
                        alt={plant.name}
                        width="100%"
                        height="100%"
                      />
                      <span
                        className={`${styles.statusBadge} ${statusMeta.className}`}
                      >
                        {statusMeta.text}
                      </span>
                    </div>

                    <div className={styles.cardBody}>
                      <div className={styles.cardTitleRow}>
                        <h2 className={styles.plantName}>{plant.name}</h2>
                        <span className={styles.plantSpecies}>
                          {plant.species || "未填写品种"}
                        </span>
                      </div>

                      <div className={styles.metaList}>
                        <span className={styles.metaItem}>
                          <LocationO />
                          {plant.location || "未设置位置"}
                        </span>
                        <span className={styles.metaItem}>
                          <PlantGlyph name="water" size={14} />
                          每 {plant.wateringFrequency || 7} 天浇水
                        </span>
                        <span className={styles.metaItem}>
                          <CalendarO />
                          {formatDate(plant.createdAt)} 加入
                        </span>
                      </div>

                      {plant.nextWatering && (
                        <p className={styles.nextWater}>
                          下次浇水：{formatDate(plant.nextWatering)}
                        </p>
                      )}
                    </div>
                  </Link>

                  <div className={styles.cardActions}>
                    <Link
                      to={`/plant/detail/${plant.id}`}
                      className={styles.detailLink}
                    >
                      查看详情
                      <Arrow />
                    </Link>
                    <Link
                      to={`/plant/edit/${plant.id}`}
                      className={styles.editLink}
                    >
                      编辑
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <FlowerO />
            </div>
            <h2>
              {hasActiveFilters ? "没有找到匹配的植物" : "还没有植物档案"}
            </h2>
            <p>
              {hasActiveFilters
                ? "换个关键词或放宽筛选条件，也许它就在别的角落里。"
                : "从第一株植物开始，记录它的光照、浇水和生长变化。"}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className={ui.btnSecondary}
                onClick={clearFilters}
              >
                清空筛选条件
              </button>
            ) : (
              <button
                type="button"
                className={ui.btnPrimary}
                onClick={() => navigate("/plant/add")}
              >
                <Plus />
                添加第一株植物
              </button>
            )}
          </div>
        )}
      </PullRefresh>
    </div>
  );
};

export default PlantList;
