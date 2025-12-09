import { FC, useEffect, useMemo, useRef, useState } from "react";
import { ContainerLayoutV2 } from "../../pages/settings/cancel-subscription";
import { resetAllStores, useModalStore, useUserStore } from "../../store";
import { orgById } from "../routes/settings/Organization";
import styles from "./paymentdue.module.scss";
import LogoKleo from "@/imgs/kleo-face.png";
import Image from "next/image";
import { toastError, toastSuccess } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import { getPortal, setPrimaryOrganization } from "@/utils/api.service";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import OpenLinkIcon from "@/icons/openlinklight.svg";
import { useRouter } from "next/router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Button from "../button/button";
import Fade from "@/utils/fades";
import SettingsFilled from "../../public/icons/settings-filled.svg";
import DropDownArrow from "../../public/icons/sharp-dropdown.svg";
import PlusWithCircle from "@/icons/plus-circle.svg";
import ContainerPage from "../routes/container-onboard/container";

export const PaymentOverdueScreen: FC = () => {
  const router = useRouter();
  const { push } = useRouter();
  const [loading, setLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const { globalUser, setGlobalUser } = useUserStore();
  const [loadingPrimary, setLP] = useState(false);
const noSubscription = globalUser?.subscription === null
  const primaryOrg = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  const getPortalLink = async () => {
    try {
      setPortalLoading(true);
      const portal = await getPortal("/calendar");
      setPortalLoading(false);
      if (portal?.url) {
        window.location.href = portal.url;
      }
    } catch (e) {
      setPortalLoading(false);
      toastError("Billing Portal", handleErrorRequest(e));
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      setLP(true);
      const result = await setPrimaryOrganization(id);
      setLP(false);
      if (result) {
        resetAllStores();
        router.push("/calendar");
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

  const member = useMemo(() => {
    if (!globalUser || !primaryOrg) {
      return false;
    }
    return primaryOrg?.members
      .filter((l) => l.userId !== primaryOrg.userId)
      .find((l) => l.userId === globalUser.id);
  }, [globalUser, primaryOrg]);

  // const isMemberAdmin = !!(member
  //   ? member.role.toLowerCase().match(/admin/g)
  //   : !!globalUser && !!primaryOrg && globalUser.id === primaryOrg.userId);

  const isMemberAdmin = false;

  const handleCancelSubscription = async () => {
    try {
      setLoading(true);
      const portal = await getPortal("/calendar");
      if (portal?.url) {
        window.location.href = portal.url;
      }
      setLoading(false);
      if (portal) {
        globalUser &&
          setGlobalUser({
            ...globalUser,
            organizations: globalUser.organizations.map((org) => {
              if (org.id === primaryOrg?.id) {
                return {
                  ...org,
                  cancelAtPeriodEnd: true,
                };
              }
              return org;
            }),
          });
      }
    } catch (e) {
      setLoading(false);
      toastError("Cancel Subscription", handleErrorRequest(e));
    }
  };

  // useEffect(() => {
  //   if (primaryOrg && primaryOrg?.plan !== "FREE") {
  //     router.push("/calendar");
  //   }
  // }, [primaryOrg, member]);
  return null
  // return (
  //   (!!primaryOrg && !!member && primaryOrg?.plan === "FREE" && (
  //     <ContainerLayoutV2 backbutton={false} logoutButton>
  //       <div className={styles.contentInside}>
  //         <div className={styles.topdropdown}>
  //           <DropdownMenu>
  //             <DropdownMenuTrigger
  //               className={styles.projectSelectorBtn}
  //               disabled={loadingPrimary}
  //             >
  //               <div className={styles.brandInfo}>
  //                 <img
  //                   alt={`${primaryOrg?.name} logo`}
  //                   src={
  //                     primaryOrg?.imageUrl
  //                       ? primaryOrg?.imageUrl
  //                       : "/imgs/default-org.png"
  //                   }
  //                 />

  //                 <label>{primaryOrg?.name}</label>
  //               </div>
  //               <DropDownArrow />
  //             </DropdownMenuTrigger>
  //             <DropdownMenuContent
  //               className={styles.orgDropdownContent}
  //               key={orgById(globalUser?.primaryOrganization)?.name}
  //               align="start"
  //             >
  //               {[
  //                 ...(globalUser?.organizations ?? []).filter(
  //                   (p) => orgById(globalUser?.primaryOrganization)?.id !== p.id
  //                 ),
  //               ].map(({ imageUrl, name, slug, id }, i) => (
  //                 <button
  //                   disabled={loadingPrimary}
  //                   onClick={(e) => {
  //                     handleSetPrimary(id);
  //                   }}
  //                   key={slug}
  //                   className={styles.eachOrg}
  //                 >
  //                   <div className={styles.leftPart}>
  //                     <img
  //                       alt={`${primaryOrg?.name} logo`}
  //                       src={imageUrl ? imageUrl : "/imgs/default-org.png"}
  //                     />

  //                     <label>{name}</label>
  //                   </div>
  //                 </button>
  //               ))}

  //               <div
  //                 onClick={() => {
  //                   router.push("/onboard/?newOrg=true");
  //                 }}
  //                 className={styles.addChannel}
  //               >
  //                 <PlusWithCircle />
  //                 <span>Create Workspace</span>
  //               </div>
  //             </DropdownMenuContent>
  //           </DropdownMenu>
  //         </div>
  //         <div className={styles.centralContent}>
  //           {/* <LogoKleo /> */}
  //           <Image src={LogoKleo} alt="Kleo Logo" width={166} height={166} />
  //           <h1>🔔 Payment Overdue. Your Access is Paused!</h1>
  //           <p>
  //             {isMemberAdmin
  //               ? "Your subscription payment is overdue, and your team's access to Kleo is temporarily locked."
  //               : "Your team's Kleo subscription hasn't been paid, and your access is temporarily locked."}
  //           </p>
  //           <span>
  //             {isMemberAdmin
  //               ? "Act now to restore full access and keep your content running smoothly."
  //               : "Reach out to your admin now to restore full access."}
  //           </span>
  //           {(isMemberAdmin && (
  //             <div className={styles.buttons}>
  //               <button
  //                 className={styles.cancel}
  //                 onClick={() => handleCancelSubscription()}
  //                 disabled={loading}
  //               >
  //                 Cancel Subscription
  //               </button>
  //               <button
  //                 className={styles.portal}
  //                 onClick={() => getPortalLink()}
  //                 disabled={portalLoading}
  //               >
  //                 {portalLoading ? (
  //                     <span>Loading...</span>
  //                 ) : (
  //                   <>
  //                     <span>Billing Portal</span>
  //                     <OpenLinkIcon />
  //                   </>
  //                 )}
  //               </button>
  //             </div>
  //           )) ||
  //             null}
  //         </div>

  //         <div className={styles.links}>
  //           <a
  //             onClick={(e) => {
  //               e.preventDefault();
  //               window.location.href = "https://support.mykleo.ai";
  //             }}
  //           >
  //             Support
  //           </a>
  //           <a
  //             onClick={(e) => {
  //               e.preventDefault();
  //               window.location.href = "/terms";
  //             }}
  //           >
  //             Terms
  //           </a>
  //           <a
  //             onClick={(e) => {
  //               e.preventDefault();
  //               window.location.href = "/privacy";
  //             }}
  //           >
  //             Privacy
  //           </a>
  //         </div>
  //       </div>
  //     </ContainerLayoutV2>
  //   )) ||
  //   null
  // );
};
