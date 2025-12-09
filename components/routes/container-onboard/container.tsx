/* eslint-disable @next/next/no-img-element */
/* eslint-disable jsx-a11y/alt-text */
import React, { ReactNode, use, useEffect, useMemo } from "react";
import styles from "./style/ContainerPage.module.scss";
import KleoLogo from "@/icons/kleo-m-size.svg";
import Button from "@/components/button/button";
import { ButtonWithLottie } from "@/components/lottie/lottie";
import LogoutLottie from "@/lottie/logout.json";
import CompanyIcon from "@/icons/company.svg";
import {
  resetAllStores,
  useModalStore,
  useOrganizationSelectedStore,
  useUserStore,
} from "../../../store";
import ArrowLeft from "@/icons/arrow-left.svg";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { useRouter } from "next/router";
import { shortString } from "@/utils/handlers";
import { useClerk } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Fade } from "@chakra-ui/react";
import { orgById } from "../settings/Organization";
import DropDownArrow from "@/icons/sharp-dropdown.svg";
import SettingsFilled from "@/icons/settings-filled.svg";
import PlusWithCircle from "@/icons/plus-circle.svg";
import {
  setPrimaryOrganization,
  signOutAllSessions,
} from "@/utils/api.service";
import { toastError, toastSuccess } from "@/utils/toasters";
interface ContainerPageProps {
  children: ReactNode;
  perviousButton?: () => void;
  hideLogout: boolean;
  hidePrevious: boolean;
  mobile?: boolean;
  showOrganization?: boolean;
}

const useSafeClerk = () => {
  try {
    return useClerk();
  } catch {
    return { signOut: () => {} }; // fallback no-op
  }
};

const ContainerPage = ({
  children,
  perviousButton,
  hideLogout,
  hidePrevious,
  showOrganization,
  mobile = false,
}: ContainerPageProps) => {
  const [isMobile, setIsMobile] = React.useState(false);

  // Check if we're on a mobile device
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Set initial value
    checkMobile();

    // Add event listener for window resize
    window.addEventListener("resize", checkMobile);

    // Cleanup
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  const router = useRouter();
  const { signOut } = useSafeClerk();
  const setShowModal = useModalStore((state) => state.setShowModal);
  const { globalUser } = useUserStore();
  const { setOrganizationSelected, organizationSelected } =
    useOrganizationSelectedStore();
  const removeGlobalUser = useUserStore((state) => state.removeGlobalUser);
  const handleOrganizationChange = (organizationName: string) => {
    const organization = globalUser?.organizations.find(
      (org) => org.name === organizationName
    );
    if (organization) {
      setOrganizationSelected(organization);
    }
    router.push("/");
  };

  useEffect(() => {
    let _org = globalUser?.organizations.find(
      (org) => org.id === globalUser?.primaryOrganization
    );
    if (_org) {
      setOrganizationSelected(_org);
    }
  }, [globalUser, setOrganizationSelected, organizationSelected]);
  const handleLogout = async () => {
    try {
      await signOutAllSessions();
      removeGlobalUser();
      !mobile && (await signOut({ redirectUrl: "/sign-in" }));
    } catch (e) {
      console.log(e);
    }
  };
  const organization = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );
  const handleSetPrimary = async (id: string) => {
    try {
      // setLP(true);
      const result = await setPrimaryOrganization(id);
      // setLP(false);
      if (result) {
        resetAllStores();
        toastSuccess(
          "Switch Workspace",
          "Workspace changed successfully"
        );
        router.push("/calendar", undefined, { shallow: true });
      }
    } catch (error) {
      toastError("Switch Workspace", "Error changing primary workspace");
    }
  };
  // Create a condition variable to check if we should apply the no-scroll, centered layout
  const applyNoScrollCentered = isMobile && !showOrganization && hideLogout && hidePrevious;
  
  return (
    <div 
      className={styles.containerPage}
      style={applyNoScrollCentered ? { overflow: 'hidden', height: '100vh' } : {}}
    >
      <div
        className={
          styles.innerContainer + (isMobile ? " " + styles.mobileContainer : "")
        }
        style={applyNoScrollCentered ? { overflow: 'hidden', display: 'flex', flexDirection: 'column' } : {}}
      >
        {/* Hide navbar on mobile if all conditions are false */}
        {(!isMobile || showOrganization || !hideLogout || !hidePrevious) && (
          <div
            className={styles.topContainer}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: isMobile ? "0.75rem 1rem" : "0rem 3rem",
              justifyContent: "space-between",
              position: isMobile ? "sticky" : "static",
              top: isMobile ? 0 : "auto",
              zIndex: isMobile ? "auto" : "auto",
              backgroundColor: "white",
              boxShadow: isMobile ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
              display: isMobile && !showOrganization && hideLogout && hidePrevious ? "none" : "flex",
            }}
          >
          {/* Left side - Back button and selector */}
          <div
            className="flex items-center gap-2"
            style={{
              width: isMobile ? "auto" : "18%",
              flexWrap: "nowrap",
              justifyContent: isMobile ? "flex-start" : "center",
              gap: isMobile ? "10px" : "8px",
              alignItems: "center",
            }}
          >
            {showOrganization && !hidePrevious ? (
              <>
                <div
                  className={styles.previousStep}
                  onClick={() => {
                    if (perviousButton && !hidePrevious) {
                      perviousButton();
                    }
                  }}
                >
                  <ArrowLeft />
                  <span>Back</span>
                </div>
                <div className={styles.selectContainer}>
                  <Select
                    defaultValue={globalUser?.primaryOrganization}
                    onValueChange={(val) => {
                      handleSetPrimary(val);
                    }}
                  >
                    <SelectTrigger className="w-[180px] h-[42px] ">
                      <SelectValue placeholder="Select Organization" />
                    </SelectTrigger>
                    <SelectContent>
                      {globalUser?.organizations.map((org) => (
                        <SelectItem
                          key={org.id}
                          value={org.id}
                          className="cursor-pointer"
                        >
                          {org.name.slice(0, 15)}
                          {org.name.length > 15 && "..."}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : showOrganization ? (
              <div className={styles.selectContainer}>
                <Select
                  defaultValue={globalUser?.primaryOrganization}
                  onValueChange={(val) => {
                    handleSetPrimary(val);
                  }}
                >
                  <SelectTrigger className="w-[180px] h-[42px]">
                    <SelectValue placeholder="Select Organization" />
                  </SelectTrigger>
                  <SelectContent>
                    {globalUser?.organizations.map((org) => (
                      <SelectItem
                        key={org.id}
                        value={org.id}
                        className="cursor-pointer"
                      >
                        {org.name.slice(0, 15)}
                        {org.name.length > 15 && "..."}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div
                className={styles.previousStep}
                style={{
                  opacity: hidePrevious ? 0 : 1,
                  cursor: hidePrevious ? "default" : "pointer",
                }}
                aria-disabled={hidePrevious}
                onClick={() => {
                  if (perviousButton && !hidePrevious) {
                    perviousButton();
                  }
                }}
              >
                <ArrowLeft />
                <span>Back</span>
              </div>
            )}
          </div>
          <div
            className={`flex items-center ${hideLogout && styles.isDisabled}`}
            style={{
              width: !isMobile ? "18%" : "100px",
              justifyContent: "flex-end",
              marginLeft: isMobile ? "auto" : "0",
            }}
          >
            <ButtonWithLottie
              color="#fff"
              lottieJson={LogoutLottie}
              iconClassName={styles.iconlottie}
              aria-disabled={hideLogout}
              onClick={() => {
                if (hideLogout) {
                  return;
                }
                handleLogout();
              }}
              className={`${styles.logoutButton} ${
                hideLogout ? styles.isDisabled : ""
              }`}
            >
              <span>Log out</span>
            </ButtonWithLottie>
          </div>
        </div>
        )}
        <div
          className={styles.childContainer}
          style={
            isMobile
              ? applyNoScrollCentered
                ? {
                    // Comprehensive non-scrollable centered layout that scales on smaller screens
                    overflow: "hidden",
                    height: "100vh",
                    maxHeight: "100vh",
                    flex: 1,
                    width: "100%",
                    margin: 0,
                    padding: 0,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                  }
                : {
                    overflowY: "auto",
                    WebkitOverflowScrolling: "touch",
                    height: "auto",
                    flex: 1,
                    width: "100%",
                    margin: 0,
                  }
              : {}
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default ContainerPage;
