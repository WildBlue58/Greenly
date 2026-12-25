import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  HomeO,
  FlowerO,
  ServiceO,
  ChatO,
  UserO,
  Search,
  Plus,
  ArrowLeft,
  Close,
} from "@react-vant/icons";
import styles from "./layout.module.css";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightContent?: React.ReactNode;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = "小养",
  showBack = false,
  onBack,
  rightContent,
  className = "",
}) => {
  const navigate = useNavigate();

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  }, [onBack, navigate]);

  return (
    <header className={`${styles.redesignHeader} ${className}`}>
      <div className={styles.brandCluster}>
        {showBack && (
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBack}
            aria-label="返回"
          >
            <ArrowLeft />
          </button>
        )}
        <button
          type="button"
          className={styles.wordmark}
          onClick={() => navigate("/")}
          aria-label="Greenly 小养，返回首页"
        >
          <span className={styles.wordmarkMark} aria-hidden="true">
            G
          </span>
          <span className={styles.wordmarkCopy}>
            <small>GREENLY</small>
            <strong>{title}</strong>
          </span>
        </button>
      </div>
      {rightContent && (
        <div className={styles.redesignHeaderRight}>{rightContent}</div>
      )}
    </header>
  );
};

interface FooterProps {
  children?: React.ReactNode;
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ children, className = "" }) => {
  return (
    <footer className={`${styles.footer} ${className}`}>{children}</footer>
  );
};

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  visible,
  onClose,
  children,
  className = "",
}) => {
  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, onClose]);

  return (
    <>
      {visible && (
        <button
          type="button"
          className={styles.sidebarOverlay}
          onClick={onClose}
          aria-label="关闭快捷操作"
        />
      )}
      <div
        id="quick-actions-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-actions-title"
        aria-hidden={!visible}
        className={`${styles.sidebar} ${
          visible ? styles.visible : ""
        } ${className}`}
      >
        {children}
      </div>
    </>
  );
};

interface NavigationProps {
  active: string;
  onChange: (value: string) => void;
  className?: string;
}

export const Navigation: React.FC<NavigationProps> = ({
  active,
  onChange,
  className = "",
}) => {
  const tabs = useMemo(
    () => [
      { key: "home", title: "首页", icon: HomeO },
      { key: "plant", title: "植物", icon: FlowerO },
      { key: "care", title: "养护", icon: ServiceO },
      { key: "ai", title: "AI助手", icon: ChatO },
      { key: "user", title: "我的", icon: UserO },
    ],
    []
  );

  return (
    <nav
      className={`${styles.redesignNav} ${className}`}
      aria-label="主导航"
    >
      <div className={styles.navInner}>
        {tabs.map((tab) => {
          const isActive = active === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              className={`${styles.navButton} ${
                isActive ? styles.navButtonActive : ""
              }`}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onChange(tab.key)}
            >
              <Icon />
              <span>{tab.title}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface LayoutProps {
  showHeader?: boolean;
  showFooter?: boolean;
  headerProps?: Partial<HeaderProps>;
  className?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  showHeader = true,
  showFooter = true,
  headerProps = {},
  className = "",
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const activeTab = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith("/plant")) return "plant";
    if (path.startsWith("/care")) return "care";
    if (path.startsWith("/ai")) return "ai";
    if (path.startsWith("/user")) return "user";
    return "home";
  }, [location.pathname]);

  const handleTabChange = useCallback(
    (value: string) => {
      navigate(`/${value === "home" ? "" : value}`);
    },
    [navigate]
  );

  const handleSidebarToggle = useCallback(() => {
    setSidebarVisible((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarVisible(false);
  }, []);

  const goTo = useCallback(
    (path: string) => {
      navigate(path);
      handleSidebarClose();
    },
    [navigate, handleSidebarClose]
  );

  return (
    <div className={`${styles.layout} ${className}`}>
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>

      {showHeader && (
        <Header
          title={headerProps.title || "小养"}
          showBack={headerProps.showBack}
          onBack={headerProps.onBack}
          rightContent={
            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.headerButton}
                aria-label={sidebarVisible ? "关闭快捷操作" : "打开快捷操作"}
                aria-expanded={sidebarVisible}
                aria-controls="quick-actions-panel"
                onClick={handleSidebarToggle}
              >
                {sidebarVisible ? <Close /> : <Plus />}
              </button>
            </div>
          }
          {...headerProps}
        />
      )}

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>

      {showFooter && (
        <Navigation active={activeTab} onChange={handleTabChange} />
      )}

      <Sidebar visible={sidebarVisible} onClose={handleSidebarClose}>
        <div className={styles.sidebarContent}>
          <div className={styles.sidebarHead}>
            <div>
              <h2 id="quick-actions-title" className={styles.sidebarTitle}>
                快捷操作
              </h2>
              <p className={styles.sidebarSub}>为你的植物做点什么</p>
            </div>
            <button
              type="button"
              className={styles.sidebarClose}
              onClick={handleSidebarClose}
              aria-label="关闭快捷操作"
            >
              <Close />
            </button>
          </div>
          <div className={styles.sidebarMenu}>
            <button
              type="button"
              className={styles.sidebarItem}
              onClick={() => goTo("/plant/add")}
            >
              <span className={`${styles.sidebarIcon} ${styles.sidebarIconLime}`}>
                <Plus />
              </span>
              <span className={styles.sidebarItemCopy}>
                <strong>添加植物</strong>
                <small>建立一份新的植物档案</small>
              </span>
            </button>
            <button
              type="button"
              className={styles.sidebarItem}
              onClick={() => goTo("/care")}
            >
              <span className={`${styles.sidebarIcon} ${styles.sidebarIconMoss}`}>
                <ServiceO />
              </span>
              <span className={styles.sidebarItemCopy}>
                <strong>养护计划</strong>
                <small>查看今天与接下来的任务</small>
              </span>
            </button>
            <button
              type="button"
              className={styles.sidebarItem}
              onClick={() => goTo("/ai")}
            >
              <span className={`${styles.sidebarIcon} ${styles.sidebarIconClay}`}>
                <ChatO />
              </span>
              <span className={styles.sidebarItemCopy}>
                <strong>AI 咨询</strong>
                <small>识别植物或询问养护问题</small>
              </span>
            </button>
          </div>
        </div>
      </Sidebar>
    </div>
  );
};

export const BlankLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <div className={styles.blankLayout}>{children}</div>;
};

export const TabBarLayout: React.FC = () => {
  return <Layout showHeader={false} showFooter={true} />;
};

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSearch?: (value: string) => void;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "搜索植物、养护知识...",
  onSearch,
  className = "",
}) => {
  const handleSearch = useCallback(() => {
    if (onSearch && value.trim()) {
      onSearch(value.trim());
    }
  }, [onSearch, value]);

  return (
    <div className={`${styles.searchBar} ${className}`}>
      <div className={styles.searchInput}>
        <Search className={styles.searchIcon} />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={styles.searchInputField}
          onKeyDown={(event) => event.key === "Enter" && handleSearch()}
          aria-label={placeholder}
        />
        {value && (
          <button
            type="button"
            className={styles.clearIcon}
            onClick={() => onChange("")}
            aria-label="清空搜索"
          >
            <Close />
          </button>
        )}
      </div>
      {onSearch && (
        <button
          type="button"
          className={styles.searchButton}
          onClick={handleSearch}
          disabled={!value.trim()}
        >
          搜索
        </button>
      )}
    </div>
  );
};
