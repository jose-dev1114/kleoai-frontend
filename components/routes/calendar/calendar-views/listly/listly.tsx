import styles from "./listly.module.scss";
import PostsCategories, {
  CountsType,
} from "@/components/tabs-list/posts-categories";
import { useEffect, useState, useRef } from "react";
import { getAllPosts } from "@/utils/api.service";
import { AllPostsSingletype } from "@/utils/api.types";
import {
  ChannelType,
  MemberType,
  PostStatus,
  TagType,
} from "../../calendar-helpers";
import InfiniteScroll from "react-infinite-scroll-component";
import { Loader2 } from "lucide-react";

// Define a constant for page size
const PAGE_SIZE = 10;

type Props = {
  tags: TagType[];
  members: MemberType[];
  channels: ChannelType[];
  filterByStatus: PostStatus | "ALL_POSTS";
  setFilterByStatus: (status: PostStatus | "ALL_POSTS") => void;
  handleCreateSinglePost: (date?: Date) => void;
};

const Listly = ({
  tags,
  members,
  channels,
  filterByStatus,
  setFilterByStatus,
  handleCreateSinglePost,
}: Props) => {
  const [postsData, setPostsData] = useState<AllPostsSingletype[]>([]);
  const [counts, setCounts] = useState<CountsType | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [searchValue, setSearchValue] = useState<string | undefined>(undefined);
  const removePostByIndex = (index: number) => {
    setPostsData((prev) => prev.filter((_, i) => i !== index));
  };
  const replacePost = (index: number, post: AllPostsSingletype) => {
    setPostsData((prev) => {
      const updatedPosts = [...prev];
      updatedPosts[index] = post;
      return updatedPosts;
    });
  };
  // Use a ref to track if this is the initial load
  const isInitialLoad = useRef(true);

  const fetchPostsData = async (search?: string, reset: boolean = false) => {
    console.log("fetching data ");
    try {
      setLoading(true);

      // If we're resetting (e.g., changing tabs or search), reset page index
      const currentPageIndex = reset ? 0 : pageIndex;

      // Get selected filters
      const selectedTags = tags
        .filter((tag) => tag.selected)
        .map((tag) => tag.id);
      const selectedMembers = members
        .filter((member) => member.selected)
        .map((member) => member.id);
      const selectedChannels = channels
        .filter((channel) => channel.selected)
        .map((channel) => channel.type);

      const {
        clusters,
        totalDraft,
        totalScheduled,
        totalPosted,
        totalFailed,
        totalAll,
      } = await getAllPosts({
        status: [filterByStatus],
        pageIndex: currentPageIndex,
        pageSize: PAGE_SIZE,
        search,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        publishers: selectedMembers.length > 0 ? selectedMembers : undefined,
        platforms: selectedChannels.length > 0 ? selectedChannels : undefined,
      });

      // Update posts data - either replace or append
      if (reset) {
        setPostsData(clusters || []);
        setPageIndex(1); // Set to 1 because we've loaded the first page (index 0)
      } else {
        setPostsData((prev) => [...prev, ...(clusters || [])]);
        setPageIndex(currentPageIndex + 1);
      }

      // Update counts
      setCounts({
        drafts: totalDraft,
        scheduled: totalScheduled,
        posted: totalPosted,
        failed: totalFailed,
        allPosts: totalAll,
      });

      // Check if we have more data to load
      setHasMore(!!clusters.length);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching posts:", error);
      setLoading(false);
      setHasMore(false);
    }
  };
  const timerId = useRef<NodeJS.Timeout | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const handleSearch = async (value: string) => {
    if (timerId.current) clearTimeout(timerId.current);
    setSearchLoading(true);
    if (!value || !value.length) {
      setSearchValue(undefined);
      await fetchPostsData(value, true);
      setSearchLoading(false);
      return;
    }
    timerId.current = setTimeout(async () => {
      setSearchValue(value);
      await fetchPostsData(value, true);
      setSearchLoading(false);
    }, 1000);
  };

  const handleTabChange = (filterValue: PostStatus | "ALL_POSTS") => {
    setFilterByStatus(filterValue);
    // Reset when changing tabs
    setHasMore(true);
    setPageIndex(0);
    setPostsData([]);
  };

  const loadMorePosts = () => {
    console.log("triggered loading more");
    if (!loading && hasMore) {
      console.log("loading more started");
      fetchPostsData(searchValue);
    } else {
      console.log("not loading more cuz of condition");
    }
  };

  // Track filter changes with a ref to avoid unnecessary API calls during initial load
  const prevFilters = useRef({
    tags: tags.filter((tag) => tag.selected).map((tag) => tag.id),
    members: members
      .filter((member) => member.selected)
      .map((member) => member.id),
    channels: channels
      .filter((channel) => channel.selected)
      .map((channel) => channel.type),
  });

  // Effect for status filter changes
  useEffect(() => {
    // Reset and fetch when filter changes
    if (!isInitialLoad.current) {
      fetchPostsData(searchValue, true);
    } else {
      isInitialLoad.current = false;
      fetchPostsData(searchValue);
    }
  }, [filterByStatus]);

  // Effect for tag, member, and channel filter changes
  useEffect(() => {
    // Skip on initial render
    if (isInitialLoad.current) return;

    const currentFilters = {
      tags: tags.filter((tag) => tag.selected).map((tag) => tag.id),
      members: members
        .filter((member) => member.selected)
        .map((member) => member.id),
      channels: channels
        .filter((channel) => channel.selected)
        .map((channel) => channel.type),
    };

    // Check if filters have changed
    const tagsChanged =
      JSON.stringify(currentFilters.tags) !==
      JSON.stringify(prevFilters.current.tags);
    const membersChanged =
      JSON.stringify(currentFilters.members) !==
      JSON.stringify(prevFilters.current.members);
    const channelsChanged =
      JSON.stringify(currentFilters.channels) !==
      JSON.stringify(prevFilters.current.channels);

    // If any filter has changed, reset and fetch new data
    if (tagsChanged || membersChanged || channelsChanged) {
      console.log("Filters changed, reloading data");
      // Update the ref with current filters
      prevFilters.current = currentFilters;
      // Reset pagination and fetch with new filters
      setHasMore(true);
      setPageIndex(0);
      setPostsData([]);
      fetchPostsData(searchValue, true);
    }
  }, [tags, members, channels]);

  return (
    <div id="scrollableDivs" className={styles.container}>
      <div className={styles.scrollContainer}>
        <PostsCategories
          handleCreateSinglePost={handleCreateSinglePost}
          replacePost={replacePost}
          filterByStatus={filterByStatus}
          onSearch={handleSearch}
          onTabChange={handleTabChange}
          postDataContent={postsData}
          removePostByIndex={removePostByIndex}
          tags={tags}
          isLoading={(loading && postsData.length === 0) || searchLoading}
          tabs={[
            {
              value: "ALL_POSTS",
              label: "All Posts",
              count: counts?.allPosts || 0,
            },
            { value: "DRAFT", label: "Drafts", count: counts?.drafts || 0 },
            {
              value: "SCHEDULED",
              label: "Scheduled",
              count: counts?.scheduled || 0,
            },
            { value: "POSTED", label: "Posted", count: counts?.posted || 0 },
            { value: "FAILED", label: "Failed", count: counts?.failed || 0 },
          ]}
        >
          {postsData.length > 0 && (
            <InfiniteScroll
              dataLength={postsData.length}
              next={loadMorePosts}
              hasMore={hasMore}
              loader={
                <div className={styles.loaderContainer}>
                  <Loader2 className={styles.loader} />
                </div>
              }
              scrollableTarget="scrollableDivs"
              endMessage={
                <p className={styles.endMessage}>
                  You’ve reached the end of your posts.
                </p>
              }
            >
              <></>
            </InfiniteScroll>
          )}
        </PostsCategories>
      </div>
    </div>
  );
};

export default Listly;
