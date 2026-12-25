import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, HomeO } from "@react-vant/icons";
import { useTitle } from "../../hooks";
import ui from "../../components/common/ui.module.css";
import styles from "./404.module.css";

const Error404: React.FC = () => {
  useTitle();
  const navigate = useNavigate();

  return (
    <main className={styles.error404}>
      <section className={styles.errorCard}>
        <div className={styles.brand} aria-hidden="true">
          <span className={styles.brandMark}>G</span>
          <span className={styles.brandName}>GREENLY 小养</span>
        </div>

        <p className={styles.errorCode}>404</p>
        <h1 className={styles.errorTitle}>页面不见了</h1>
        <p className={styles.errorDesc}>
          看起来你要找的页面已经搬家，或者被植物们藏起来了。可以先回到首页，继续看看你的植物。
        </p>

        <div className={styles.errorActions}>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => navigate("/")}
          >
            <HomeO />
            回到首页
          </button>
          <button
            type="button"
            className={ui.btnSecondary}
            onClick={() => navigate(-1)}
          >
            <ArrowLeft />
            返回上页
          </button>
        </div>

        <div className={styles.errorTips}>
          <h2>可以试试这些方式</h2>
          <ul>
            <li>检查网址是否拼写正确</li>
            <li>刷新页面，或者从底部导航重新进入</li>
            <li>回到首页重新开始</li>
          </ul>
        </div>
      </section>
    </main>
  );
};

export default Error404;
