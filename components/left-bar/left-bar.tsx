import {
  Dispatch,
  SetStateAction,
  use,
  useEffect,
  useMemo,
  useState,
} from "react";
import styles from "./left-bar.module.sass";
import cx from "classnames";
import { useRouter } from "next/router";
import Link from "next/link";
import { orgsDummy } from "../../public/data.json";
import PlusWithCircle from "@/icons/plus-circle.svg";
import ImageGalleryIcon from "@/icons/image-gallery.svg";
import ResetCreditsLotiJson from "@/lottie/reset-credits.json";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
// ---- Navigation Icons ----
import HomeIcon from "../../public/icons/left-bar/home.svg";
import AnalyticsIcon from "../../public/icons/left-bar/analytics.svg";
import FeedIcon from "../../public/icons/left-bar/feed.svg";
import SettingsIcon from "../../public/icons/left-bar/settings.svg";

import TempProgress from "../../public/temp-progres.svg";
import PremCrown from "../../public/icons/prem-crown.svg";
import PremCrownBtnSvg from "../../public/icons/prem-crown-2.svg";
import SettingsFilled from "../../public/icons/settings-filled.svg";

import UserIcon from "../../public/icons/user.svg";
import ChangeLog from "../../public/icons/change-log.svg";
import LogoutIcon from "../../public/icons/logout.svg";

// ---- Other Icons ----
import DropDownArrow from "../../public/icons/sharp-dropdown.svg";
import LeftNavbarHandleIcon from "../../public/icons/left-bar-handle.svg";
import Button from "../button/button";
import toast from "react-hot-toast";
import Fade from "@/utils/fades";
import Logo from "../../public/imgs/kleo-logo-black.svg";
import LeftBarArrow from "../../public/icons/left-bar-arrow.svg";
import LeftBarPremCrown from "../../public/icons/prem-crown.svg";
import ProgressCircle from "./circle-progres";
import { useClerk, useOrganizationList } from "@clerk/nextjs";
import { TooltipCustom } from "../ui/tooltip-custom";
import { ButtonWithLottie, LottieSvg } from "../lottie/lottie";

//json svgs
import SettingsLottieJson from "@/lottie/settings-lottie.json";
import AnalyticsLottieJson from "@/lottie/analyitcs-lottie.json";
// import PublishLottieJson from "@/lottie/publish-lottie.json";
import SmartFeedLottieJSON from "@/lottie/smartfeed-lottie.json";
import CalendarLottieJson from "@/lottie/calendar-lottie.json";
import AiGalleryLottieJson from "@/lottie/ai-gallery.json";
import useWindowSize from "@/utils/use-window-size";
import { resetAllStores, useModalStore, useUserStore } from "../../store";
import { orgById } from "../routes/settings/Organization";
import {
  setPrimaryOrganization,
  signOutAllSessions,
} from "@/utils/api.service";
import { toastError, toastSuccess, toastWarning } from "@/utils/toasters";
import { shortString } from "@/utils/handlers";
import moment from "moment";

export type Orgs = {
  onsite: boolean;
  orgName: string;
  orgSlug: string;
  orgAvatar: string;
};

const fadeDuration = 300;
type Props = {
  setIsCollapsed: Dispatch<SetStateAction<boolean>>;
  isCollapsed: boolean;
};
function LeftBar({ isCollapsed, setIsCollapsed }: Props) {
  const { chatOpened, setShowModal } = useModalStore();
  const removeGlobalUser = useUserStore((state) => state.removeGlobalUser);
  const { signOut, client } = useClerk();
  const [selectedProject, setSelectedProject] = useState({
    name: "BC.Partners",
    logo: "https://i.imgur.com/jXgKF0H.png",
  });
  const { globalUser } = useUserStore();
  const [tabIndex, setTabIndex] = useState(0);

  const router = useRouter();
  const [orgs, setOrgs] = useState<Orgs[]>([]);
  const [trigger, setTrigger] = useState("");
  const [forceCloseBar, setForceCloseBar] = useState(false);
  const [loadingPrimary, setLP] = useState(false);
  const [showUserInfoPopOver, setShowUserInfoPopOver] = useState(false);
  const NAVIGATIONS = [
    // {
    //   name: "Publish",
    //   icon: (
    //     <LottieSvg
    //       trigger={trigger === "/publish"}
    //       color="#fff"
    //       lottieJson={PublishLottieJson}
    //       className={styles.publishIcon}
    //     />
    //   ),
    //   path: "/publish",
    // },
    {
      name: "Calendar",
      icon: (
        <LottieSvg
          trigger={trigger === "/calendar"}
          color="#fff"
          lottieJson={CalendarLottieJson}
          className={styles.publishIcon}
        />
      ),
      path: "/calendar",
    },
    {
      name: "AI Gallery",
      icon:  <div> <ImageGalleryIcon /></div>,
      path: "/ai-gallery",
    },
    {
      name: "Analytics",
      icon: (
        <LottieSvg
          trigger={trigger === "/analytics"}
          color="#fff"
          lottieJson={AnalyticsLottieJson}
          className={styles.analyticsIcon}
        />
      ),
      path: "/analytics",
    },
    {
      name: "Smart Inbox",
      icon: (
        <LottieSvg
          trigger={trigger === "/feed"}
          color="#fff"
          lottieJson={SmartFeedLottieJSON}
          className={styles.smartIcon}
        />
      ),
      path: "/feed",
    },

    {
      name: "Settings",
      icon: (
        <LottieSvg
          trigger={trigger === "/settings"}
          color="#fff"
          lottieJson={SettingsLottieJson}
          className={styles.settingsIcon}
        />
      ),
      path: "/settings",
    },
  ];

  const parseIso = (
    date?: string | null,
    format: string = "MMM DD"
  ): string | null => {
    if (!date) return null;
    return moment(date).format(format);
  };

  const handleLogout = async () => {
    try {
      await signOutAllSessions();
      removeGlobalUser();
      await signOut({ redirectUrl: "/sign-in" });
    } catch (e) {
      console.log(e);
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      setLP(true);
      const result = await setPrimaryOrganization(id);
      setLP(false);
      if (result) {
        resetAllStores();
        toastSuccess(
          "Switch Workspace",
          "Workspace changed successfully"
        );
      }
    } catch (error) {
      setLP(false);
      toastError("Switch Workspace", "Error changing primary workspace");
    }
  };

  const { width } = useWindowSize();

  const organization = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  useEffect(() => {
    if (
      (width >= 1594 && width <= 1792 && chatOpened) ||
      (width && width <= 1350)
    ) {
      setForceCloseBar(true);
    } else {
      setForceCloseBar(false);
    }
  }, [width, chatOpened]);

  useEffect(() => {
    if (forceCloseBar) {
      setIsCollapsed(true);
    }
  }, [forceCloseBar]);

  useEffect(() => {
    localStorage.setItem("isLeftBarCollapsed", isCollapsed.toString());
  }, [isCollapsed]);

  useEffect(() => {
    const pathIndex = NAVIGATIONS.findIndex(
      ({ path }) =>
        router.pathname.includes(path) ||
        (router.pathname === "/" && path === " ")
    );
    setTabIndex(pathIndex);
    setTrigger(router.pathname);
  }, [router.pathname]);

  useEffect(() => {
    // setCreditsUsed(77);
    // setOrgs(orgsDummy);
  }, []);

  return (
    <div
      style={{ transition: "width " + fadeDuration + "ms" }}
      className={cx(styles.leftBarContainer, isCollapsed && styles.isCollapsed)}
    >
      <div className={styles.upperPart}>
        <div className={styles.logoAndhandleIcon}>
          <div className={styles.logo}>
            <img width={32} src="/imgs/logo-only.png" />
            <Fade in={!isCollapsed} duration={fadeDuration}>
              <p>Kleo</p>
            </Fade>
          </div>
          <Fade in={!isCollapsed} removeFromDom duration={fadeDuration}>
            <div
              className={styles.handleIcon}
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              <LeftNavbarHandleIcon />
            </div>
          </Fade>
        </div>
        <Fade
          className={styles.handleIconCollapsedContainer}
          in={isCollapsed}
          duration={fadeDuration * 0.2}
          // removeFromDom
        >
          <div
            className={styles.handleIconCollapsed}
            style={
              forceCloseBar
                ? { opacity: 0, pointerEvents: "none" }
                : {
                    opacity: 1,
                    pointerEvents: !isCollapsed ? "none" : "all",
                  }
            }
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <LeftNavbarHandleIcon />
          </div>
        </Fade>
        <div className={styles.dropdownBigContainer}>
          <DropdownMenu>
            <DropdownMenuTrigger
              style={{ width: "100%", marginTop: "22px", outline: "none" }}
              disabled={loadingPrimary}
            >
              <Button variant="none" className={styles.projectSelectorBtn}>
                <div className={styles.brandInfo}>
                  <img
                    alt={`${organization?.name} logo`}
                    src={
                      organization?.imageUrl
                        ? organization?.imageUrl ?? ""
                        : "/imgs/default-org.png"
                    }
                  />
                  <Fade removeFromDom in={!isCollapsed} duration={100}>
                    <label>{shortString(organization?.name ?? "", 15)}</label>
                  </Fade>
                </div>
                <Fade removeFromDom in={!isCollapsed} duration={100}>
                  <DropDownArrow />
                </Fade>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className={styles.orgDropdownContent}
              key={organization?.name}
              align="start"
            >
              {[
                ...(globalUser?.organizations ?? []).filter(
                  (p) => organization?.id === p.id
                ),
                ...(globalUser?.organizations ?? []).filter(
                  (p) => organization?.id !== p.id
                ),
              ].map(({ imageUrl, name, slug, id }, i) => (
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
                    {/* {imageUrl ? (
                      <img alt={`${name} logo`} src={imageUrl} />
                    ) : (
                      <span className={styles.empty} />
                    )} */}

                    <img
                      alt={`${name} logo`}
                      src={imageUrl ? imageUrl : "/imgs/default-org.png"}
                    />

                    <label>{shortString(name, 15)}</label>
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
              {/* {orgs.map(({ orgAvatar, orgName, orgSlug }, i) => (
                <div
                  onClick={(e) => {
                    if (
                      ["svg", "path", "BUTTON"].includes(
                        (e.target as any).tagName
                      )
                    ) {
                      return;
                    }
                    toast.success("clicked " + orgName);
                  }}
                  key={orgSlug}
                  className={styles.eachOrg}
                >
                  <div className={styles.leftPart}>
                    <img alt={`${orgName} logo`} src={orgAvatar} />
                    <label>{orgName}</label>
                  </div>
                  {i === 0 && (
                    <Button
                      onClick={() => {
                        toast.success("clicked settings");
                      }}
                      btnCustomSize={[24 * 0.5, 24 * 0.5]}
                      icon={SettingsFilled}
                      className={styles.settingsButton}
                      variant="none"
                    ></Button>
                  )}
                </div>
              ))} */}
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
        </div>
        <div className={styles.navMenu}>
          {tabIndex !== -1 && (
            <div
              style={{
                transform: `translateY(calc(${tabIndex} * (36px + 5px) + 165px))`,
              }}
              className={styles.bothIconLineAndBg}
            >
              <span className={styles.iconLine}></span>
              <span className={styles.bg}></span>
            </div>
          )}
          {NAVIGATIONS.map(({ icon: Icon, name, path }) => (
            <Tooltip key={name} delayDuration={10}>
              <TooltipTrigger>
                <Link
                  className={cx(
                    styles.navItem,
                    router.pathname.includes(path) && styles.navItemActive,
                    router.pathname === "/" &&
                      path === " " &&
                      styles.navItemActive
                  )}
                  href={path === " " ? "/" : path}
                  key={name}
                >
                  {Icon}
                  <Fade removeFromDom in={!isCollapsed} duration={fadeDuration}>
                    <span>{name}</span>
                  </Fade>
                </Link>
              </TooltipTrigger>
              <TooltipContent
                className={"tooltip"}
                style={isCollapsed ? { opacity: "1" } : { opacity: "0" }}
                sideOffset={14}
                side="right"
              >
                <p>{name}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>

      <div className={styles.bottomPart}>
        <DropdownMenu
          open={showUserInfoPopOver}
          onOpenChange={setShowUserInfoPopOver}
        >
          <DropdownMenuTrigger style={{ width: "fit-content" }}>
            <div
              style={{ position: "relative", zIndex: 50 }}
              className={styles.profileAvatar}
            >
              <img alt="Profile avatar" src={globalUser?.avatar} />
              <span className={styles.hoverCircle}></span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            avoidCollisions={false}
            align="start"
            side="bottom"
            alignOffset={-10}
            sideOffset={-37}
            className={styles.profileHoverCard}
            style={{ zIndex: 49 }}
          >
            <div className={styles.userInfo}>
              <b>{globalUser?.firstName + " " + globalUser?.lastName}</b>
              <p>{globalUser?.email}</p>
            </div>

            <ul>
              <li
                onClick={() => {
                  router.push("/settings/");
                  setShowUserInfoPopOver(false);
                }}
              >
                <UserIcon />
                <span>Account</span>
              </li>

              <li
                onClick={() => {
                  if (
                    organization?.members
                      .find((l) => l.userId === globalUser?.id)
                      ?.role.toLowerCase()
                      .match(/admin/g)
                  ) {
                    router.push("/settings/billing");
                    setShowUserInfoPopOver(false);
                  } else {
                    toastWarning(
                      "Please contact your administrator for billing information.",
                      ""
                    );
                  }
                }}
                className={styles.disabled}
                style={{
                  opacity: organization?.members
                    .find((l) => l.userId === globalUser?.id)
                    ?.role.toLowerCase()
                    .match(/admin/g)
                    ? 1
                    : 0.5,
                }}
              >
                <ChangeLog />
                <span>Billing</span>
              </li>

              <li
                onClick={() => {
                  handleLogout();
                  setShowUserInfoPopOver(false);
                }}
              >
                <LogoutIcon />
                <span>Logout</span>
              </li>
            </ul>
          </DropdownMenuContent>
        </DropdownMenu>
        {(organization && (
          <>
            <Fade
              className={styles.collapsedBottom}
              in={isCollapsed}
              style={
                !isCollapsed
                  ? { pointerEvents: "none" }
                  : { pointerEvents: "all" }
              }
              duration={fadeDuration * 0.65}
            >
              <Tooltip delayDuration={10}>
                <TooltipTrigger>
                  <ProgressCircle
                    progress={
                      globalUser?.creditBalance
                        ? (globalUser.creditBalance.monthlyCreditsUsed /
                            globalUser.creditBalance.monthlyCreditsTotal) * 100
                        : 0
                    }
                  />
                </TooltipTrigger>
                <TooltipContent
                  className={"tooltip"}
                  sideOffset={20}
                  side="left"
                >
                  <p>
                    {globalUser?.creditBalance
                      ? (
                          (globalUser.creditBalance.monthlyCreditsUsed /
                            globalUser.creditBalance.monthlyCreditsTotal) * 100 < 1
                            ? (
                                (globalUser.creditBalance.monthlyCreditsUsed /
                                  globalUser.creditBalance.monthlyCreditsTotal) * 100
                              ).toFixed(2) + "% credits used"
                            : ~~(
                                (globalUser.creditBalance.monthlyCreditsUsed /
                                  globalUser.creditBalance.monthlyCreditsTotal) * 100
                              ) + "% credits used"
                        )
                      : "0% credits used"}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* Blue Add-on Progress Circle */}
              {globalUser?.creditBalance && globalUser.creditBalance.addonCreditsBalance > 0 && (
                <Tooltip delayDuration={10}>
                  <TooltipTrigger>
                    <div className={styles.addonProgressCircle}>
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Background Circle */}
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="#E0F6FD"
                          strokeWidth="4"
                          fill="none"
                        />
                        {/* Progress Circle */}
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="#2EC4ED"
                          strokeWidth="4"
                          fill="none"
                          strokeDasharray={2 * Math.PI * 10}
                          strokeDashoffset={
                            2 * Math.PI * 10 - 
                            (globalUser.creditBalance.addonCreditsBalance > 0
                              ? (globalUser.creditBalance.addonCreditUsed /
                                  globalUser.creditBalance.addonCreditsBalance) * 100
                              : 0) / 100 * (2 * Math.PI * 10)
                          }
                          strokeLinecap="round"
                          transform="rotate(-90 12 12)"
                        />
                      </svg>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent
                    className={"tooltip"}
                    sideOffset={20}
                    side="left"
                  >
                    <p>
                      {globalUser.creditBalance.addonCreditsBalance > 0
                        ? (
                            (globalUser.creditBalance.addonCreditUsed /
                              globalUser.creditBalance.addonCreditsBalance) * 100 < 1
                              ? (
                                  (globalUser.creditBalance.addonCreditUsed /
                                    globalUser.creditBalance.addonCreditsBalance) * 100
                                ).toFixed(2) + "% add-on credits used"
                              : ~~(
                                  (globalUser.creditBalance.addonCreditUsed /
                                    globalUser.creditBalance.addonCreditsBalance) * 100
                                ) + "% add-on credits used"
                          )
                        : "0% add-on credits used"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              )}
           
            </Fade>
            <Fade in={!isCollapsed} duration={fadeDuration}>
              <div
                className={styles.headerContainer}
                onClick={() => router.push("/settings/billing")}
              >
                <h1>Workspace credits</h1>
                <div className={styles.arrowIconContainer}>
                  <LeftBarArrow />
                </div>
              </div>
              {globalUser?.subscription ? (
                <div className={styles.usageInfoContainer}>
                  <LeftBarPremCrown />
                  <p>
                    <b>
                      {globalUser?.creditBalance
                        ? (
                            (globalUser.creditBalance.monthlyCreditsUsed /
                              globalUser.creditBalance.monthlyCreditsTotal) * 100 < 1
                              ? (
                                  (globalUser.creditBalance.monthlyCreditsUsed /
                                    globalUser.creditBalance.monthlyCreditsTotal) * 100
                                ).toFixed(2)
                              : ~~(
                                  (globalUser.creditBalance.monthlyCreditsUsed /
                                    globalUser.creditBalance.monthlyCreditsTotal) * 100
                                )
                          )
                        : 0}
                      % of monthly credits used
                    </b>
                  </p>
                </div>
              ) : (
                <div className={styles.usageInfoContainer}>
                  <p>No credits available in Free Plan</p>
                </div>
              )}
              {/* Monthly Credits Progress Bar */}
              <div className={styles.progressBarBg}>
                <div
                  style={{
                    width: `${
                      globalUser?.creditBalance
                        ? (globalUser.creditBalance.monthlyCreditsUsed /
                            globalUser.creditBalance.monthlyCreditsTotal) * 100
                        : 0
                    }%`,
                  }}
                  className={styles.actuallProgress}
                ></div>
              </div>
              
              {/* Add-on Credits Progress Bar */}
              {globalUser?.creditBalance && (
                <>
                  <div className={styles.usageInfoContainer} style={{ marginTop: '12px' }}>
                    <p>
                      <b>
                        {globalUser.creditBalance.addonCreditsBalance > 0
                          ? (
                              (globalUser.creditBalance.addonCreditUsed /
                                globalUser.creditBalance.addonCreditsBalance) * 100 < 1
                                ? (
                                    (globalUser.creditBalance.addonCreditUsed /
                                      globalUser.creditBalance.addonCreditsBalance) * 100
                                  ).toFixed(2)
                                : ~~(
                                    (globalUser.creditBalance.addonCreditUsed /
                                      globalUser.creditBalance.addonCreditsBalance) * 100
                                  )
                            )
                          : 0}
                        % of add-on credits used
                      </b>
                    </p>
                  </div>
                  <div className={styles.progressBarBg} style={{ background: '#E0F6FD' }}>
                    <div
                      style={{
                        width: `${
                          globalUser.creditBalance.addonCreditsBalance > 0
                            ? (globalUser.creditBalance.addonCreditUsed /
                                globalUser.creditBalance.addonCreditsBalance) * 100
                            : 0
                        }%`,
                        background: '#2EC4ED' // Light blue for add-on credits progress
                      }}
                      className={styles.actuallProgress}
                    ></div>
                  </div>
                </>
              )}
              {/* {organization?.plan !== "FREE" ? (
                <ButtonWithLottie
                  className={styles.resetBtnFull}
                  color="#fff"
                  lottieJson={ResetCreditsLotiJson}
                  iconClassName={styles.iconlottie}
                  onClick={() => {
                    setShowModal("showTokensReset", true);
                  }}
                >
                  <span> Reset Tokens</span>
                </ButtonWithLottie>
              ) : (
                <Button
                  icon={PremCrownBtnSvg}
                  className={styles.upgradeNow}
                  onClick={() => setShowModal("showUpgradeModal", true)}
                  variant="none"
                >
                  Upgrade
                </Button>
              )} */}
              {/* <footer className={styles.footer}>
            <p>© 2024 Kleosi Inc.</p>
            <ul>
              <li>Privacy</li>
              <li>Terms</li>
            </ul>
          </footer> */}
            </Fade>
          </>
        )) ||
          null}
      </div>
    </div>
  );
}

export default LeftBar;
