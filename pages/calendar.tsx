import { ReactNode } from "react";
import Layout from "../components/layout/layout";
import styles from "@/components/routes/calendar/posts.module.sass";
import cx from "classnames";
import CalendarPage from "@/components/routes/calendar";
import PageHead from "@/components/page-head";

function PostPage() {
  return (
    <>
      <div className={cx(styles.page, styles.postsPage)}>
        <CalendarPage />
      </div>
    </>
  );
}

PostPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default PostPage;
