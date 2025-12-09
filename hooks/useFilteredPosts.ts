import { PostDataType } from "@/components/routes/publish/publish-helpers";
import { useState, useEffect } from "react";
import { usePublishStore } from "../store";

export const useFilteredPosts = ({
  initialFilter = "ALL_POSTS",
}: {
  initialFilter?: string;
}) => {
  const { globalPosts } = usePublishStore();

  const [filter, setFilter] = useState(initialFilter);
  const [filteredPosts, setFilteredPosts] = useState<PostDataType[]>([]);

  useEffect(() => {
    if (filter === "ALL_POSTS") {
      setFilteredPosts(globalPosts);
    } else {
      const filtered = globalPosts.filter((post) => post.status === filter);
      setFilteredPosts(filtered);
    }
  }, [globalPosts, filter]);

  return { filteredPosts, filter, setFilter };
};
