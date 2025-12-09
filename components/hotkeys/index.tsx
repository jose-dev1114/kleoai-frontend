import { useHotkeys } from "react-hotkeys-hook";
import { useUserStore } from "../../store";
import { toastError } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { DEFAULT_SOCIALS } from "@/lib/utils";
import { useModalStore } from "../../store";
import { useRouter } from "next/navigation";
import { startLoading, stopLoading } from "@/utils/loadings";
import {
  createClusterContainer,
  createDraftClusters,
} from "@/utils/api.service";
import { usePublishStore } from "../../store";
import { getFirstConnectedSocial } from "../routes/publish/publish-helpers";

const Hotkeys = () => {
  const { globalUser } = useUserStore();
  const { setShowModal } = useModalStore();
  const { setGlobalPosts } = usePublishStore();
  const router = useRouter();
  useHotkeys(
    ["meta+p", "ctrl+p"],
    () => {
      handleCreateSinglePost(new Date());
      return false;
    },
    {
      enableOnFormTags: ["INPUT", "TEXTAREA", "SELECT"],
      preventDefault: true,
      enableOnContentEditable: true,
    }
  );
  const handleCreateSinglePost = async (date?: Date) => {
    try {
      if (!globalUser?.allConnectedSocials?.length) {
        setShowModal("showSocialSettingsModal", true);
        return;
      }
      startLoading();
      const { clusterContainerId } = await createClusterContainer();
      const { ids } = await createDraftClusters(clusterContainerId, 1);
      setGlobalPosts(() => {
        if (!globalUser?.allConnectedSocials) return [];
        const defaultSocials: any = {};
        globalUser.allConnectedSocials.forEach(({ socialName }) => {
          defaultSocials[socialName] = {
            ...DEFAULT_SOCIALS.SOCIAL_LEVEL_DEFAULTS,
            ...DEFAULT_SOCIALS[socialName],
            enabled: true,
          };
        });
        return [
          {
            ...DEFAULT_SOCIALS.POST_LEVEL_DEFAULTS,
            date: date ?? new Date(),
            id: ids[0],
            currentTab: getFirstConnectedSocial(
              globalUser.allConnectedSocials.map((s) => s.socialName)
            ),
            theSocials: defaultSocials,
          },
        ];
      });
      router.push(`/publish/${clusterContainerId}?isNew=true`);
      stopLoading();
    } catch (err) {
      toastError("Failed to create post", handleErrorRequest(err));
      stopLoading();
    }
  };
  return null;
};

export default Hotkeys;
