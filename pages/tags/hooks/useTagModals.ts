import { useEffect, useState } from "react";
import {
  createUserTag,
  fetchUserTags,
  updateUserTag,
} from "@/utils/api.service";

import { toast } from "sonner";
import { toastError, toastSuccess } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { Tag, useModalStore, useTagsStore } from "../../../store";

const useTagModals = () => {
  const { setShowModal, showCreateTagModal, showUpdateTagModal } =
    useModalStore();
  const { tags, setUserTags } = useTagsStore();
  const [dataTags, setDataTags] = useState<Tag[]>([]);
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const tagsd = await fetchUserTags();
        setDataTags(tagsd.tags);
      } catch (err) {
        toastError("Tags", handleErrorRequest(err));
      }
    };
    fetchTags();
  }, [showCreateTagModal, setShowModal]);
  const [createLoading, setCreateLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const openCreate = () => setShowModal("showCreateTagModal", true);
  const closeCreate = () => setShowModal("showCreateTagModal", false);

  const openUpdate = (tagId: string) =>
    setShowModal("showUpdateTagModal", tagId);
  const closeUpdate = () => setShowModal("showUpdateTagModal", null);

  const createTag = async (name: string, color: string) => {
    try {
      setCreateLoading(true);
      const newTag = await createUserTag(name, color);
      
      // Fetch all tags from the server to refresh the list
      try {
        const result = await fetchUserTags();
        if (result?.tags) {
          setUserTags(result.tags);
        }
      } catch (err) {
        console.error("Error fetching tags after creation:", err);
      }
      
      toastSuccess("Tag created", "The tag was created successfully.");
      closeCreate();
      return null;
    } catch (err) {
      toastError("Tags", handleErrorRequest(err));
      return null;
    } finally {
      setCreateLoading(false);
    }
  };

  const updateTag = async (name: string, color: string) => {
    if (!showUpdateTagModal) return;

    try {
      setUpdateLoading(true);
      await updateUserTag(showUpdateTagModal, name, color);

      setUserTags(
        (tags || []).map((tag) =>
          tag.id === showUpdateTagModal ? { ...tag, name, color } : tag
        )
      );
      toastSuccess("Tag has been updated");
      closeUpdate();
    } catch (err) {
      toastError("Tags", handleErrorRequest(err));
    } finally {
      setUpdateLoading(false);
    }
  };

  const updateTagData = tags?.find((t) => t.id === showUpdateTagModal);

  return {
    showCreateTagModal,
    createLoading,
    openCreate,
    closeCreate,
    createTag,
    dataTags,
    showUpdateTagModal,
    updateLoading,
    openUpdate,
    closeUpdate,
    updateTag,
    updateTagData,
  };
};

export default useTagModals;
