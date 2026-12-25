import React, { Suspense, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { ConfigProvider } from "react-vant";
import { Layout, BlankLayout } from "./components/layout";
import Loading from "./components/common/Loading";
import { useStore } from "./store";
import { initializeMockCareData } from "./utils/initializeMockData";
import "./App.css";

// 懒加载页面组件
const Home = React.lazy(() => import("./pages/home"));
const PlantList = React.lazy(() => import("./pages/plant/list"));
const PlantDetail = React.lazy(() => import("./pages/plant/detail"));
const PlantAdd = React.lazy(() => import("./pages/plant/add"));
const PlantEdit = React.lazy(() => import("./pages/plant/edit"));
const Care = React.lazy(() => import("./pages/care"));
const EditCareTask = React.lazy(() => import("./pages/care/edit"));
// const CareRecord = React.lazy(() => import("./pages/care/record"));
// const CareReminder = React.lazy(() => import("./pages/care/reminder"));
// const CareStats = React.lazy(() => import("./pages/care/stats"));
const AIPage = React.lazy(() => import("./pages/ai"));
const AIRecognition = React.lazy(() => import("./pages/ai/recognition"));
// const AIGenerate = React.lazy(() => import("./pages/ai/generate"));
// const AIDiagnosis = React.lazy(() => import("./pages/ai/diagnosis"));
const UserProfile = React.lazy(() => import("./pages/user/profile"));
// const UserSettings = React.lazy(() => import("./pages/user/settings"));
// const UserLogin = React.lazy(() => import("./pages/user/login"));
// const UserRegister = React.lazy(() => import("./pages/user/register"));
const Error404 = React.lazy(() => import("./pages/error/404"));
// const Error500 = React.lazy(() => import("./pages/error/500"));

// Botanical Atelier 主题配置（像素单位，与 16px 根字号一致）
const botanicalTheme = {
  "--rv-primary-color": "#18392d",
  "--rv-success-color": "#3f7258",
  "--rv-warning-color": "#c96e4b",
  "--rv-danger-color": "#a94a35",
  "--rv-info-color": "#3f7258",
  "--rv-background-color": "#f4efe3",
  "--rv-background-color-light": "#fffdf8",
  "--rv-text-color": "#18392d",
  "--rv-text-color-2": "#315345",
  "--rv-text-color-3": "#5e6f65",
  "--rv-border-color": "rgba(24, 57, 45, 0.14)",
  "--rv-active-color": "#efe7d7",
  "--rv-active-opacity": "0.7",
  "--rv-disabled-opacity": "0.45",
  "--rv-bottom-bar-background-color": "#fffdf8",
  "--rv-tab-active-text-color": "#18392d",
  "--rv-tab-default-color": "#315345",
  "--rv-tabs-default-color": "#18392d",
  "--rv-tabs-line-height": "46px",
  "--rv-tabs-nav-background-color": "#fffdf8",
  "--rv-tab-item-font-size": "14px",
  "--rv-tab-item-text-color": "#315345",
  "--rv-tab-item-active-text-color": "#18392d",
  "--rv-tab-item-active-background-color": "#efe7d7",
  "--rv-tabs-bottom-bar-color": "#18392d",
  "--rv-button-primary-background-color": "#18392d",
  "--rv-button-primary-border-color": "#18392d",
  "--rv-button-primary-text-color": "#fffdf8",
  "--rv-button-success-background-color": "#3f7258",
  "--rv-button-success-border-color": "#3f7258",
  "--rv-button-warning-background-color": "#c96e4b",
  "--rv-button-warning-border-color": "#c96e4b",
  "--rv-button-danger-background-color": "#a94a35",
  "--rv-button-danger-border-color": "#a94a35",
  "--rv-button-default-background-color": "#fffdf8",
  "--rv-button-default-border-color": "rgba(24, 57, 45, 0.16)",
  "--rv-button-default-text-color": "#18392d",
  "--rv-button-height": "44px",
  "--rv-button-font-size": "14px",
  "--rv-button-border-radius": "999px",
  "--rv-cell-background-color": "transparent",
  "--rv-cell-border-color": "rgba(24, 57, 45, 0.1)",
  "--rv-cell-text-color": "#18392d",
  "--rv-cell-label-text-color": "#315345",
  "--rv-cell-value-text-color": "#18392d",
  "--rv-field-input-text-color": "#18392d",
  "--rv-field-placeholder-text-color": "#76877d",
  "--rv-field-border-color": "rgba(24, 57, 45, 0.13)",
  "--rv-field-focus-border-color": "#18392d",
  "--rv-field-error-border-color": "#a94a35",
  "--rv-field-error-text-color": "#a94a35",
  "--rv-field-success-border-color": "#3f7258",
  "--rv-field-success-text-color": "#3f7258",
  "--rv-dialog-background-color": "#fffdf8",
  "--rv-dialog-border-radius": "20px",
  "--rv-dialog-title-text-color": "#18392d",
  "--rv-dialog-message-text-color": "#315345",
  "--rv-toast-background-color": "rgba(24, 57, 45, 0.92)",
  "--rv-toast-text-color": "#fffdf8",
  "--rv-toast-border-radius": "12px",
  "--rv-notice-bar-background-color": "#f8ead2",
  "--rv-notice-bar-text-color": "#7a4b17",
  "--rv-notice-bar-border-color": "rgba(156, 99, 32, 0.2)",
  "--rv-pull-refresh-text-color": "#315345",
  "--rv-pull-refresh-loading-color": "#18392d",
  "--rv-list-text-color": "#315345",
  "--rv-list-loading-color": "#18392d",
  "--rv-list-finished-text-color": "#5e6f65",
  "--rv-list-error-text-color": "#a94a35",
  "--rv-empty-text-color": "#5e6f65",
  "--rv-checkbox-background-color": "#fffdf8",
  "--rv-checkbox-border-color": "rgba(24, 57, 45, 0.24)",
  "--rv-checkbox-active-background-color": "#18392d",
  "--rv-checkbox-active-border-color": "#18392d",
  "--rv-checkbox-disabled-background-color": "#f4efe3",
  "--rv-checkbox-disabled-border-color": "rgba(24, 57, 45, 0.14)",
  "--rv-checkbox-disabled-text-color": "#5e6f65",
  "--rv-checkbox-icon-color": "#fffdf8",
  "--rv-checkbox-icon-size": "16px",
  "--rv-radio-background-color": "#fffdf8",
  "--rv-radio-border-color": "rgba(24, 57, 45, 0.24)",
  "--rv-radio-active-background-color": "#18392d",
  "--rv-radio-active-border-color": "#18392d",
  "--rv-radio-disabled-background-color": "#f4efe3",
  "--rv-radio-disabled-border-color": "rgba(24, 57, 45, 0.14)",
  "--rv-radio-disabled-text-color": "#5e6f65",
  "--rv-radio-icon-color": "#fffdf8",
  "--rv-radio-icon-size": "10px",
  "--rv-rate-icon-color": "rgba(24, 57, 45, 0.2)",
  "--rv-rate-icon-active-color": "#c96e4b",
  "--rv-rate-icon-size": "22px",
  "--rv-rate-icon-gutter": "6px",
  "--rv-slider-background-color": "rgba(24, 57, 45, 0.12)",
  "--rv-slider-active-background-color": "#18392d",
  "--rv-slider-button-background-color": "#fffdf8",
  "--rv-slider-button-border-color": "rgba(24, 57, 45, 0.2)",
  "--rv-slider-button-active-border-color": "#18392d",
  "--rv-slider-button-active-background-color": "#18392d",
  "--rv-slider-button-active-box-shadow": "0 0 0 4px rgba(24, 57, 45, 0.16)",
  "--rv-uploader-background-color": "#fffdf8",
  "--rv-uploader-border-color": "rgba(24, 57, 45, 0.13)",
  "--rv-uploader-border-radius": "16px",
};

function App() {
  const {
    checkAuth,
    fetchPlants,
    fetchCarePlans,
    fetchCareTasks,
    initializeApp,
  } = useStore();

  // 初始化应用
  useEffect(() => {
    const initApp = async () => {
      try {
        // 初始化模拟数据（仅在开发环境）
        initializeMockCareData();

        // 初始化应用设置
        initializeApp();

        // 检查用户认证状态
        await checkAuth();

        // 加载数据
        await Promise.all([fetchPlants(), fetchCarePlans(), fetchCareTasks()]);

        console.log("应用初始化完成");
      } catch (error) {
        console.error("应用初始化失败:", error);
      }
    };

    initApp();
  }, [checkAuth, fetchPlants, fetchCarePlans, fetchCareTasks, initializeApp]);

  return (
    <ConfigProvider themeVars={botanicalTheme}>
      <Router>
        <div className="app">
          <Suspense fallback={<Loading />}>
            <Routes>
              {/* 主布局路由 */}
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="home" element={<Home />} />

                {/* 植物管理路由 */}
                <Route path="plant">
                  <Route index element={<PlantList />} />
                  <Route path="list" element={<PlantList />} />
                  <Route path="detail/:id" element={<PlantDetail />} />
                  <Route path="add" element={<PlantAdd />} />
                  <Route path="edit/:id" element={<PlantEdit />} />
                </Route>

                {/* 养护管理路由 */}
                <Route path="care">
                  <Route index element={<Care />} />
                  <Route
                    path="plan"
                    element={<Navigate to="/care" replace />}
                  />
                  {/* <Route path="add" element={<AddCareTask />} /> */}
                  <Route path="edit/:id" element={<EditCareTask />} />
                </Route>

                {/* AI功能路由 */}
                <Route path="ai" element={<AIPage />} />
                {/* 暂时保留chat路由作为重定向 */}
                <Route path="ai/chat" element={<AIPage />} />
                <Route path="ai/recognition" element={<AIRecognition />} />
                {/* <Route path="ai/generate" element={<AIGenerate />} />
                <Route path="ai/diagnosis" element={<AIDiagnosis />} /> */}

                {/* 用户中心路由 */}
                <Route path="user">
                  <Route index element={<UserProfile />} />
                  <Route path="profile" element={<UserProfile />} />
                  {/* <Route path="settings" element={<UserSettings />} /> */}
                </Route>
              </Route>

              {/* 错误页面路由 - 公共访问 */}
              <Route
                path="/error"
                element={
                  <BlankLayout>
                    <Outlet />
                  </BlankLayout>
                }
              >
                <Route path="404" element={<Error404 />} />
                {/* <Route path="500" element={<Error500 />} /> */}
              </Route>

              {/* 默认重定向 */}
              <Route path="*" element={<Navigate to="/error/404" replace />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </ConfigProvider>
  );
}

export default App;
