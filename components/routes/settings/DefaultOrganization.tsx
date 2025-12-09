import Button from "@/components/button/button";
import styles from "@/components/routes/settings/settings.module.scss";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CopyIcon from "@/icons/copy.svg";
import { FC, useMemo, useState } from "react";
import { toast } from "sonner";
import SettingsFilled from "@/icons/settings-filled.svg";
import PlusWithCircle from "@/icons/plus-circle.svg";
import Fade from "@/utils/fades";
import DropDownArrow from "@/icons/sharp-dropdown.svg";
import { Orgs } from "@/components/left-bar/left-bar";
import { useUser } from "@clerk/nextjs";
import { resetAllStores, useUserStore } from "../../../store";
import { orgById } from "./Organization";
import { useRouter } from "next/navigation";
import { setPrimaryOrganization } from "@/utils/api.service";
import { shortString } from "@/utils/handlers";
import defaultOrg from "@/imgs/default-org.png";
import { toastError, toastSuccess } from "@/utils/toasters";

export const DefaultOrganizationSelect: FC = () => {
  const { globalUser } = useUserStore();
  const router = useRouter();
  const [loadingPrimary, setLP] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const handleSetPrimary = async (id: string) => {
    try {
      setLP(true);
      const result = await setPrimaryOrganization(id);
      setLP(false);
      if (result) {
        resetAllStores();
        toastSuccess(
          "Workspace switched",  
          "Workspace was switched successfully"
        );
      }
    } catch (error) {
      setLP(false);
      toastError("Switch Workspace", "Error changing primary workspace");
    }
  };

  const primaryOrg = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  return null;
  
  return (
    <div className={styles.wrapper}>
      <h3>Your Default Organization</h3>
      <p>Choose the Organization to show by default when you sign in.</p>

      <DropdownMenu>
        <DropdownMenuTrigger
          className={styles.projectSelectorBtn}
          disabled={loadingPrimary}
        >
          <div className={styles.brandInfo}>
            <img
              alt={`${primaryOrg?.name} logo`}
              src={
                primaryOrg?.imageUrl
                  ? primaryOrg?.imageUrl ?? ""
                  : "/imgs/default-org.png"
              }
            />

            <label>{shortString(primaryOrg?.name ?? "", 30)}</label>
          </div>
          <DropDownArrow />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className={styles.orgDropdownContent}
          align="start"
        >
          {[
            globalUser?.organizations.find((p) => primaryOrg?.id === p.id) ??
              null,
            ...(globalUser?.organizations.filter(
              (p) => primaryOrg?.id !== p.id
            ) ?? []),
          ]
            .filter((l) => !!l)
            .map(({ imageUrl, name, slug, id }, i) => (
              <button
                disabled={loadingPrimary}
                onClick={(e) => {
                  if (i === 0x0) {
                    router.push("/settings/organization");
                    return;
                  }

                  handleSetPrimary(id);
                }}
                key={slug}
                className={styles.eachOrg}
              >
                <div className={styles.leftPart}>
                  <img
                    alt={`${name} logo`}
                    src={imageUrl ? imageUrl : "/imgs/default-org.png"}
                  />

                  {/* {imageUrl ? (
                  ) : (
                    <span />
                  )} */}

                  <label>{shortString(name, 30)}</label>
                </div>
                {i === 0x0 ? (
                  <Button
                    onClick={() => {
                      router.push("/settings/organization");
                    }}
                    btnCustomSize={[24 * 0.5, 24 * 0.5]}
                    icon={SettingsFilled}
                    className={styles.settingsButton}
                    variant="none"
                  ></Button>
                ) : null}
              </button>
            ))}
          <div
            onClick={() => {
              router.push("/onboard/?newOrg=true");
            }}
            className={styles.addChannel}
          >
            <PlusWithCircle />
            <span>Create Workspace</span>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className={styles.bottomBar}>
        <span>Changes are saved automatically.</span>
      </div>
    </div>
  );
};
