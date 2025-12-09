import React from "react";
import Button from "../../button/button";
import styles from "./styles.module.scss";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import { useModalStore, usePublishStore, useUserStore } from "../../../store";
import PremCrownBtnSvg from "@/icons/prem-crown-2.svg";
import { useRouter } from "next/router";
import {
  createClusterContainer,
  createDraftClusters,
} from "@/utils/api.service";
import { DEFAULT_SOCIALS } from "@/lib/utils";
import { startLoading, stopLoading } from "@/utils/loadings";
import { toastError } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { getFirstConnectedSocial } from "@/components/routes/publish/publish-helpers";

export function UpgradePlanModal() {
  const { showUpgradeModal, setShowModal } = useModalStore();
  const router = useRouter();
  const globalUser = useUserStore((state) => state.globalUser);
  const setGlobalPosts = usePublishStore((state) => state.setGlobalPosts);

  const handleCreateSinglePost = async () => {
    try {
      if (!globalUser?.allConnectedSocials?.length) {
        setShowModal("showUpgradeModal", false);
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
            date: new Date(),
            id: ids[0],
            currentTab: getFirstConnectedSocial(
              globalUser.allConnectedSocials.map((s) => s.socialName)
            ),
            theSocials: defaultSocials,
          },
        ];
      });
      setShowModal("showUpgradeModal", false);
      router.push(`/publish/${clusterContainerId}?isNew=true`);
      stopLoading();
    } catch (err) {
      toastError("Failed to create post", handleErrorRequest(err));
      stopLoading();
    }
  };

  return (
    <Dialog
      open={showUpgradeModal}
      onOpenChange={() => setShowModal("showUpgradeModal", false)}
    >
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="text-left font-normal text-black ">
            Upgrade Plan To Access AI Features
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 text-left text-muted-foreground">
          Your current plan does not include features like AI Chat or Brand
          Voice creation. Upgrade now to unlock these features.
        </div>

        <DialogFooter className="flex justify-end">
          <Button
            className={styles.postManually}
            onClick={handleCreateSinglePost}
            variant="none"
          >
            Post manually
          </Button>
          <Button
            icon={PremCrownBtnSvg}
            className={styles.upgradeNow}
            onClick={() => {
              setShowModal("showSubscriptionModal", true);
              setShowModal("showUpgradeModal", false);
            }}
            variant="none"
          >
            Upgrade
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
