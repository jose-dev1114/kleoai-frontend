import { ReactNode, useState, useEffect } from "react";
import Layout from "../components/layout/layout";
import BezierIcon from "@/icons/analytics/bezier.svg";
import UserGroupIcon from "@/icons/analytics/user-group.svg";
import TrendupIcon from "@/icons/analytics/trendup.svg";

import FavoriteIcon from "@/icons/analytics/favorite.svg";
import CheckCircleIcon from "@/icons/analytics/checkCircle.svg";
import styles from "@/components/routes/analytics/styles.module.scss";


const AnalyticsPage = () => {
  const [notifyMe, setNotifyMe] = useState(false);

  // Initialize notifyMe from localStorage on component mount
  useEffect(() => {
    const savedNotifyMe = localStorage.getItem("analyticsNotifyMe");
    if (savedNotifyMe !== null) {
      setNotifyMe(savedNotifyMe === "true");
    }
  }, []);

  // Save notifyMe to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("analyticsNotifyMe", notifyMe.toString());
  }, [notifyMe]);

  return (
    <>
      <div className={styles.analyticsContainer}>
        <div className={styles.analyticsContent}>
          <div className={styles.comingSoon}>Coming soon 👀</div>
          <div className={styles.title}>Social-wide Analytics</div>
          <div className={styles.subtitle}>
            Track analytics for all your posts to understand what resonates. Get
            the latest feedback from your audience.
          </div>

          <div className={styles.features}>
            {[
              { name: "Cross-Platform Insights", icon: <BezierIcon /> },
              { name: "Audience Demographics", icon: <UserGroupIcon /> },
              { name: "Performance Tracking", icon: <TrendupIcon /> },
            ].map((feature, index) => (
              <div key={index}>
                {feature.icon}
                <div>{feature.name}</div>
              </div>
            ))}
          </div>

          <div className={styles.notifyMeContainer}>
            <div className={styles.notifyMeImage}></div>
            <div className={styles.notifyBtnContainer}>
              {!notifyMe ? (
                <div
                  className={styles.notifyBtn}
                  onClick={() => setNotifyMe(true)}
                >
                  <FavoriteIcon />
                  <span className={styles.notifyText}>Notify me</span>
                </div>
              ) : (
                <div className={styles.notificationMessage}>
                  <CheckCircleIcon />
                  You will be notified when Analytics are live
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

AnalyticsPage.getLayout = (page: ReactNode) => <Layout>{page}</Layout>;

export default AnalyticsPage;
