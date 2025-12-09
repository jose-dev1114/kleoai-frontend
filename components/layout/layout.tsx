import { useRouter } from "next/router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Toaster } from "react-hot-toast";
import useWindowSize from "../../utils/use-window-size";
import { TooltipProvider } from "@/components/ui/tooltip";
import styles from "./layout.module.sass";
import LeftBar from "../left-bar/left-bar";
import LogoutModal from "../modals/logout";
import CreateOrg from "../modals/create-org";
import OrgList from "../modals/org-list";
import OrgProfile from "../modals/org-profile";
import OrgSwitcher from "../modals/org-switcher";
import RightBar from "../right-bar/right-bar";
import EarlyAccessModal from "../modals/earlyaccess";
import UploadMediaExternalModal from "../modals/upload-media-modal";
import { useModalStore, useUserStore } from "../../store";
import DeleteChatModal from "../modals/delete-chat";
import MoveToDraftsModal from "../modals/move-to-drafts-modal";
import { ContainerLayoutV2 } from "../../pages/settings/cancel-subscription";
import { PaymentOverdueScreen } from "./payment-overdue";
import SocialSettingsModal from "../modals/social-settings-modal";
// import ResetTokensModal from "../modals/reset-tokens";
import NoCreditsLeftModal from "../modals/no-credits-left";
import CreditPacksModal from "../modals/credit-packs-modal";
import PageHead from "../page-head";
// import ManagePlan from "../modals/manage-plan";
import { UpgradePlanModal } from "../modals/upgrade-plan";
import { orgById } from "../routes/settings/Organization";

type LayoutProps = {} & React.HTMLAttributes<HTMLElement>;

// Map of paths to their corresponding titles and descriptions
interface PageMetadata {
  title: string;
  description: string;
}

const pathToTitleMap: Record<string, PageMetadata> = {
  "": {
    title: "",
    description:
      "Kleo amplifies your social media presence with AI-powered content creation and automatic publishing",
  },
  "/": {
    title: "",
    description:
      "Kleo amplifies your social media presence with AI-powered content creation and automatic publishing",
  },
  "/publish": {
    title: "Publish",
    description: "Create and schedule content for your social media channels",
  },
  "/calendar": {
    title: "Calendar",
    description: "View and manage your content publishing schedule",
  },
  "/analytics": {
    title: "Analytics",
    description: "Track performance of your social media content",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your account and platform settings",
  },
  "/brand-kit": {
    title: "Brand Kit",
    description: "Create and manage your brand kit with AI-powered analysis",
  },
  "/tags": {
    title: "Tags",
    description: "Organize and categorize your content with tags",
  },
  "/hashtags": {
    title: "Hashtags",
    description: "Manage hashtags for improved content discoverability",
  },
  "/social-accounts": {
    title: "Social Accounts",
    description: "Connect and manage your social media accounts",
  },
  "/chat": {
    title: "Chat",
    description: "Interact with our AI assistant for content creation",
  },
  "/campaigns": {
    title: "Campaigns",
    description: "Create and manage marketing campaigns across platforms",
  },
  "/media": {
    title: "Media Library",
    description: "Store and organize your media assets",
  },
  "/settings/organization": {
    title: "Settings Organization",
    description: "Manage your organization's profile and preferences",
  },
  "/settings/billing": {
    title: "Settings Billing",
    description: "View and manage your billing information and subscriptions",
  },
  "/settings/cancel-subscription": {
    title: "Settings Cancel Subscription",
    description: "Cancel or modify your current subscription plan",
  },
  "/settings/socials": {
    title: "Settings Socials",
    description: "Configure your connected social media accounts",
  },
  "/feed": {
    title: "Smart Inbox",
    description: "View and manage incoming messages and notifications",
  },
  "/onboard": {
    title: "Onboarding",
    description: "Complete your onboarding process",
  },
  "/sign-in": {
    title: "Sign In",
    description: "Sign in to your account",
  },
  "/sign-up": {
    title: "Sign Up",
    description: "Sign up to your account",
  },
  "/terms": {
    title: "Terms of Service",
    description: "Terms of Service",
  },
  "/privacy": {
    title: "Privacy Policy",
    description: "Privacy Policy",
  },
  "/cookies": {
    title: "Cookies ",
    description: "Cookies ",
  },
  "/ai-gallery": {
    title: "AI Gallery",
    description: "AI Gallery",
  },
  "/ai-gallery/:id": {
    title: "AI Gallery",
    description: "AI Gallery",
  },
};

// Get the current path and determine the page title and description
export const getPageMetadata = (
  path: string
): { title: string; description: string } => {
  const defaultMetadata = {
    title: "Kleo",
    description:
      "Kleo amplifies your social media presence with AI-powered content creation and automatic publishing",
  };

  // Check for exact path matches
  if (pathToTitleMap[path]) {
    return pathToTitleMap[path];
  }

  // Check for dynamic routes (e.g., /ai-gallery/123 should match /ai-gallery/:id)
  for (const [routePattern, metadata] of Object.entries(pathToTitleMap)) {
    if (routePattern.includes(":")) {
      // Convert route pattern to regex (e.g., /ai-gallery/:id -> /ai-gallery/[^/]+)
      const regexPattern = routePattern.replace(/:[\w]+/g, "[^/]+");
      const regex = new RegExp(`^${regexPattern}$`);
      
      if (regex.test(path)) {
        return metadata;
      }
    }
  }

  // Check for nested paths
  for (const [basePath, metadata] of Object.entries(pathToTitleMap)) {
    if (path.startsWith(basePath) && basePath !== "/" && !basePath.includes(":")) {
      return metadata;
    }
  }

  // Dynamic paths with IDs (Next.js file-based routing)
  if (path.match(/\/\[.*\]/)) {
    const basePathEnd = path.indexOf("/[");
    if (basePathEnd !== -1) {
      const basePath = path.substring(0, basePathEnd);
      if (pathToTitleMap[basePath]) {
        return pathToTitleMap[basePath];
      }
    }
  }

  // Default title and description if no match is found
  return defaultMetadata;
};

export default function Layout({ children }: LayoutProps) {
  const { width } = useWindowSize();
  const [isCollapsed, setIsCollapsed] = useState(
    localStorage.getItem("isLeftBarCollapsed") === "true"
  );
  const { chatOpened, setShowModal, showNoCreditsLeft } = useModalStore();
  const router = useRouter();
  const { globalUser } = useUserStore();
useEffect(() => { 
    if (globalUser?.primaryOrganization === 'NONE') {
        router.push("/onboard?newOrg=true");
      }
}, [globalUser])
  useEffect(() => {
    document.addEventListener("keydown", function (event) {
      if (event.key === "Tab" || (event.ctrlKey && event.key === "z")) {
        event.preventDefault();
      }
    });
  }, []);
  const primaryOrg = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );
  // useEffect(() => {
  //   const checkTokensAndShowModal = async () => {
  //     if (globalUser && primaryOrg) {
  //       const tokensUsed = globalUser.tokensUsed || 0;
  //       const tokensLimit = 100000;

  //       // Only show the modal if tokens are actually consumed (tokensUsed > 0)
  //       // and the user has reached or exceeded the limit
  //       if (tokensUsed > 0 && tokensUsed >= tokensLimit && tokensLimit > 0) {
  //         // Use ref to ensure modal is only shown once
  //         if (!modalShownRef.current) {
  //           setShowModal("showNoCreditsLeft", true);
  //           modalShownRef.current = true;
  //         }
  //       }
  //     }
  //   };

  //   checkTokensAndShowModal();
  // }, [globalUser, primaryOrg, setShowModal]);

  const modalShownRef = useRef(false);

  return (
    <>
      <OrgProfile />
      <CreateOrg />
      <EarlyAccessModal />
      <DeleteChatModal />
      <SocialSettingsModal />
      <UpgradePlanModal />
      {/* <ResetTokensModal
        onrequestclose={() => {
          setShowModal("showTokensReset", false);
        }}
      /> */}
      {/* <ManagePlan /> */}
      <NoCreditsLeftModal showNoCreditsLeft={showNoCreditsLeft} />
      <CreditPacksModal
        onrequestclose={() => setShowModal("showCreditPacksModal", false)}
      />
      <OrgSwitcher />
      <OrgList />
      <Toaster
        containerStyle={{
          fontSize: "15px",
          zIndex: 999999999999999,
        }}
        toastOptions={{
          duration: 5000,
          success: {
            duration: 3000,
            style: {
              borderRadius: "10px",
              background: "#12171D",
              color: "#fff",
            },
          },
          error: {
            duration: 5000,
            style: {
              borderRadius: "10px",
              background: "#f03232",
              color: "#fff",
            },
          },
        }}
      />
      <TooltipProvider>
        <div className={styles.layout}>
          {/* Dynamic page title and description is now handled in _app.tsx */}

          {/* <div className={styles.breakPointDisclaimer}>
            <p>
              Kleo is best experienced on a desktop. We&apos;re working on a
              mobile version, stay tuned 😭
            </p>
          </div> */}
          <LeftBar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
          <div
            style={{
              transition: "width 0.3s",
              width: `calc( 100% - ${isCollapsed ? 57 : 234}px - ${
                chatOpened && width > 1594 ? 424 : 0
              }px - 64px )`,
            }}
            className={styles.pageContent}
          >
            {children}
          </div>
          <RightBar />
        </div>
      </TooltipProvider>
    </>
  );
}
