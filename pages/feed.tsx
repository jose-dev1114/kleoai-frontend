import { ReactNode, useState, useEffect } from "react";
import Layout from "../components/layout/layout";
import CommentIcon from "@/icons/feed/comment.svg";
import MagicStickIcon from "@/icons/feed/magicStick.svg";
import FavoriteIcon from "@/icons/feed/favorite.svg";
import CheckCircleIcon from "@/icons/feed/checkCircle.svg";
import styles from "@/components/routes/feed/styles.module.scss";
import PageHead from '@/components/page-head';

const FeedPage = () => {
  const [notifyMe, setNotifyMe] = useState(false);

  // Initialize notifyMe from localStorage on component mount
  useEffect(() => {
    const savedNotifyMe = localStorage.getItem("feedNotifyMe");
    if (savedNotifyMe !== null) {
      setNotifyMe(savedNotifyMe === "true");
    }
  }, []);

  // Save notifyMe to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("feedNotifyMe", notifyMe.toString());
  }, [notifyMe]);

  return (
    <>
      <div className={styles.feedContainer}>
        <div className={styles.feedContent}>
          <div className={styles.comingSoon}>Coming soon 👀</div>
          <div className={styles.title}>Smart Inbox</div>
          <div className={styles.subtitle}>
            Get the latest feedback from all your audience in one place. Answer
            them here and give audience what they need.
          </div>

          <div className={styles.features}>
            {[
              { name: "Unified Comment Management", icon: <CommentIcon /> },
              { name: "AI-Powered Reply Suggestions", icon: <MagicStickIcon /> },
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
                  You will be notified when Smart Inbox is live
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

FeedPage.getLayout = (page: ReactNode) => <Layout>{page}</Layout>;

export default FeedPage;
