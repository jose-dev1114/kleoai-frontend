import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import styles from "./posts-categories.module.scss";
import MultiPostsEmptyState from "../empty-states/MultiPostsEmptyState";
import { PostDataType } from "../routes/publish/publish-helpers";
import ListlyPost from "../routes/calendar/calendar-views/listly/listly-post";
import SearchBar from "../search-bar/seach-bar";
type PostType = "drafts" | "scheduled" | "posted" | "failed";
import ClockIcon from "@/icons/clock.svg";
import { Loader2 } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { useEffect } from "react";
import { AllPostsSingletype } from "@/utils/api.types";
import { PostStatus, TagType } from "../routes/calendar/calendar-helpers";

type Props = {
  postDataContent?: AllPostsSingletype[];
  tabs: {
    value: PostStatus | "ALL_POSTS";
    label: string;
    count: number;
  }[];
  filterByStatus: PostStatus | "ALL_POSTS";
  onSearch: (searchValue: string) => void;
  onTabChange: (filterValue: PostStatus | "ALL_POSTS") => void;
  tags: TagType[];
  isLoading?: boolean;
  removePostByIndex: (index: number) => void;
  replacePost: (index: number, post: AllPostsSingletype) => void;
  handleCreateSinglePost: (date?: Date) => void;
  children?: React.ReactNode;
};

export interface CountsType {
  drafts: number;
  scheduled: number;
  posted: number;
  failed: number;
  allPosts: number;
}

const PostsCategories = ({
  postDataContent,
  tabs,
  filterByStatus,
  onSearch,
  onTabChange,
  isLoading = false,
  tags,
  removePostByIndex,
  replacePost,
  handleCreateSinglePost,
  children,
}: Props) => {
  return (
    <div className={styles.container}>
      <Tabs
        value={filterByStatus}
        onValueChange={(value) => onTabChange(value as PostStatus)}
        className={styles.tabsWrapper}
      >
        <TabsList className={styles.tabsList}>
          {tabs.map(({ value, label, count }) => (
            <TabsTrigger
              disabled={isLoading && value !== filterByStatus}
              key={value}
              value={value}
              className={`${styles.tabTrigger} ${styles[value.toLowerCase()]}`}
              data-count={count}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className={styles.searchBarContainer}>
          <SearchBar onSearch={onSearch} placeholder="Search" />
        </div>
        <div className={styles.tabsContentContainer}>
          {tabs.map(({ value }) => (
            <TabsContent
              key={value}
              value={value}
              className={styles.tabsContent}
            >
              {isLoading ? (
                <div className={styles.loadingContainer}>
                  <Loader2 className={styles.loader} />
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "2em",
                  }}
                >
                  {children ? (
                    // If children are provided, render them (for infinite scroll)
                    <>
                      {postDataContent && postDataContent.length > 0 ? (
                        <>
                          {postDataContent.map(
                            (post: AllPostsSingletype, index: number) => (
                              <div
                                key={post.id || index}
                                className={styles.postContainer}
                              >
                                <div className={styles.dateContainer}>
                                  <ClockIcon />
                                  <p>
                                    {post.scheduleDate ? new Date(
                                      post.scheduleDate
                                    ).toLocaleDateString() : 'No date'}{" "}
                                    <span>{post.scheduleDate ? new Date(post.scheduleDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
                                  </p>
                                </div>
                                <ListlyPost
                                  replacePost={replacePost}
                                  removePostByIndex={removePostByIndex}
                                  key={index}
                                  tags={tags}
                                  index={index}
                                  post={post}
                                />
                              </div>
                            )
                          )}
                          {children}
                        </>
                      ) : (
                        <MultiPostsEmptyState
                          handleCreateSinglePost={handleCreateSinglePost}
                          type={value}
                        />
                      )}
                    </>
                  ) : (
                    // Legacy mode without infinite scroll
                    <>
                      {postDataContent ? (
                        postDataContent.length > 0 ? (
                          postDataContent.map(
                            (post: AllPostsSingletype, index: number) => (
                              <div
                                key={post.id || index}
                                className={styles.postContainer}
                              >
                                <div className={styles.dateContainer}>
                                  <ClockIcon />
                                  <p>
                                    {post.scheduleDate ? new Date(
                                      post.scheduleDate
                                    ).toLocaleDateString() : 'No date'}{" "}
                                    <span>{post.scheduleDate ? new Date(post.scheduleDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
                                  </p>
                                </div>
                                <ListlyPost
                                  replacePost={replacePost}
                                  removePostByIndex={removePostByIndex}
                                  tags={tags}
                                  key={index}
                                  index={index}
                                  post={post}
                                />
                              </div>
                            )
                          )
                        ) : (
                          <MultiPostsEmptyState
                            handleCreateSinglePost={handleCreateSinglePost}
                            type={value}
                          />
                        )
                      ) : (
                        <div className={styles.loadingContainer}>
                          <Loader2 className={styles.loader} />
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  );
};

export default PostsCategories;
