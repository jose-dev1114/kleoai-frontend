import React, { useEffect, useState } from "react";
import Modal from "react-modal";
import styles from "./posts-preview.module.scss";
import { useModalStore, usePublishStore, useUserStore } from "../../../store";
import PostsPreviewHeader from "./posts-preview-header";
import {
  getFirstConnectedSocial,
  PostDataType,
} from "@/components/routes/publish/publish-helpers";
import { SupportedSocialPlatforms } from "@/utils/api.service";
import PostsList from "./posts-list";
const PostsPreview = () => {
  // Publish store
  const { globalPosts } = usePublishStore();
  const { globalUser } = useUserStore();

  // Modal store
  const { showPostsPreviewModal, setShowModal } = useModalStore((state) => ({
    showPostsPreviewModal: state.showPostsPreviewModal,
    setShowModal: state.setShowModal,
  }));

  // Model close handler
  const closeModal = () => {
    setShowModal("showPostsPreviewModal", false);
  };

  const [allPosts, setAllPosts] = useState<PostDataType[]>([]);
  const [filter, setFilter] = useState("ALL_POSTS");
  const [currentTab, setCurrentTab] =
    useState<SupportedSocialPlatforms>("FACEBOOK");

  useEffect(() => {
    if (filter === "ALL_POSTS") {
      setAllPosts(globalPosts.map((post) => ({ ...post, currentTab })));
    } else {
      const filteredPosts = globalPosts
        .filter((post) => post.status === filter)
        .map((post) => ({ ...post, currentTab }));
      setAllPosts(filteredPosts);
    }
  }, [globalPosts, filter, currentTab]);

  useEffect(() => {
    globalUser?.allConnectedSocials?.length &&
      setCurrentTab(
        getFirstConnectedSocial(
          globalUser.allConnectedSocials.map((s) => s.socialName)
        ) as SupportedSocialPlatforms
      );
  }, [globalUser?.allConnectedSocials]);

  return (
    <>
      <Modal
        isOpen={showPostsPreviewModal}
        onRequestClose={closeModal}
        contentLabel="Posts Preview"
        className={styles.modalContent}
        overlayClassName={styles.modalOverlay}
      >
        {/* Posts Preview Header */}
        <div className={styles.modalHeader}>
          <PostsPreviewHeader
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            filter={filter}
            setFilter={setFilter}
            closeModal={closeModal}
          />
        </div>
        {/* Posts List */}
        {allPosts && allPosts.length > 0 ? (
          allPosts.map((eachPostData, i) => (
            <PostsList
              key={eachPostData.id}
              eachPostData={eachPostData}
              theIndex={i}
            />
          ))
        ) : (
          <div className={styles.noPostsMessage}>
            <p>No {filter.toLowerCase().replace("_", " ")} posts found</p>
          </div>
        )}
        <div className={styles.closeModel} onClick={closeModal} />
      </Modal>
    </>
  );
};

export default PostsPreview;
