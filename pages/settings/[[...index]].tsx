import Layout from "@/components/layout/layout";
import { FC, ReactNode, use, useEffect, useMemo, useState } from "react";
import styles from "@/components/routes/settings/settings.module.scss";
import UserIcon from "@/icons/user.svg";
import BagIcon from "@/icons/bag.svg";
import SocialIcon from "@/icons/social.svg";
import WalletIcon from "@/icons/wallet.svg";
import CopyIcon from "@/icons/copy.svg";
import TitleShortcutIcon from "@/icons/title-shortcut.svg";
import classNames from "classnames";
import { toast } from "sonner";
import { UniqueIdWrap } from "@/components/routes/settings/UniqueId";
import { Shortcuts } from "@/components/routes/settings/Shortcuts";
import { DefaultOrganizationSelect } from "@/components/routes/settings/DefaultOrganization";
import { UserButton, UserProfile } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import { useRouter as useRouterRl } from "next/router";
import { useModalStore, useUserStore } from "../../store";
// import UpgradeModal from "@/components/modals/upgrademodal";
import { orgById } from "@/components/routes/settings/Organization";
import { Skeleton } from "@/components/ui/skeleton";
import PageHead from "@/components/page-head";
import Head from "next/head";

export const tabs = [
  {
    label: "Account",
    path: "/settings/",
    Icon: UserIcon,
    needsAdmin: false,
  },
  {
    label: "Organization",
    path: "/settings/organization",
    Icon: BagIcon,
    needsAdmin: false,
  },
  {
    label: "Socials",
    Icon: SocialIcon,
    path: "/settings/socials",
    needsAdmin: true,
  },
  {
    label: "Billing",
    Icon: WalletIcon,
    path: "/settings/billing",
    needsAdmin: true,
  },
];

export const SettingsLayout: FC<{ children: ReactNode }> = ({ children }) => {
  const { push } = useRouter();
  const router = useRouterRl();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<number | null>(null);
  const { setShowModal } = useModalStore();
  const { globalUser } = useUserStore();

  const organization = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  const isGoodToLoad = !!(
    organization &&
    (organization.userId === globalUser?.id ||
      organization.members
        .find((l) => l.userId === globalUser?.id)
        ?.role.toLowerCase()
        .match(/admin/g))
  );

  useEffect(() => {
    const tab = tabs.findIndex((tab) => tab.path === pathname);
    if (tab !== -1) {
      setActiveTab(tab);
    }
  }, [pathname]);

  useEffect(() => {
    if (activeTab === null && pathname.replace(/\/$/, "") === "/settings") {
      setActiveTab(0);
    }
  }, [activeTab, pathname]);

  useEffect(() => {
    if (
      typeof activeTab === "number" &&
      tabs?.[activeTab].needsAdmin &&
      !isGoodToLoad
    ) {
      setActiveTab(0);
    }
  }, [activeTab, isGoodToLoad]);

  return (
    <>
      <Head>
        <title>Kleo | Settings</title>
      </Head>
      <div className={styles.settingsPage}>
        {/* <UpgradeModal
        onrequestclose={() => setShowModal("showUpgradeModal", false)}
      /> */}
        <div className={styles.headerPart}>
          <div className={styles.content}>
            <div className={styles.tabs}>
              {tabs
                .filter((l) => (l.needsAdmin ? isGoodToLoad : true))
                .map((tab, index) => (
                  <button
                    className={classNames(
                      styles.tab,
                      activeTab !== null && activeTab === index && styles.active
                    )}
                    key={index}
                    onClick={() => {
                      push(tab.path);
                    }}
                  >
                    <tab.Icon />
                    <span>{tab.label}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>

        <div className={styles.container}>
          <div
            style={{
              display:
                isGoodToLoad ||
                (typeof activeTab === "number" && !tabs?.[activeTab].needsAdmin)
                  ? "block"
                  : "none",
            }}
            className={styles.content}
            key={router.asPath}
          >
            <Shortcuts
              path={activeTab !== null ? tabs?.[activeTab] : undefined}
            />

            {children ?? null}
          </div>
        </div>
      </div>
    </>
  );
};

// Skeleton loaders for Settings page components
const UserProfileSkeleton: FC = () => {
  return (
    <div className={styles.wrapper}>
      <div className="p-5">
        {/* User header section */}
        <div className="flex items-center gap-4 mb-6">
          <Skeleton className="h-14 w-14 rounded-full" />
          <div>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>

        {/* Form fields skeleton */}
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const DefaultOrganizationSkeleton: FC = () => {
  return (
    <div className={styles.wrapper}>
      <h3 className="mt-[19px] ml-[19px]">Your Default Organization</h3>
      <p className="ml-[19px]">
        Choose the Workspace to show by default when you sign in.
      </p>

      {/* Project selector button skeleton */}
      <div className={classNames(styles.projectSelectorBtn, "ml-[19px] mt-3")}>
        <div className={styles.brandInfo}>
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-5 w-32" />
        </div>
        <Skeleton className="h-4 w-4" />
      </div>

      {/* Bottom bar skeleton */}
      <div className={styles.bottomBar}>
        <Skeleton className="h-4 w-48" />
      </div>
    </div>
  );
};

const SecurityProfileSkeleton: FC = () => {
  return (
    <div className={styles.wrapper}>
      <div className="p-5">
        <Skeleton className="h-6 w-36 mb-6" />

        {/* Security settings skeleton */}
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-60" />
                <Skeleton className="h-8 w-16 rounded-md" />
              </div>
              <Skeleton className="h-[1px] w-full mt-4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SettingsPageSkeleton: FC = () => {
  return (
    <>
      <UserProfileSkeleton />
      {/* <DefaultOrganizationSkeleton /> */}
      <SecurityProfileSkeleton />
    </>
  );
};

const SettingsPage = () => {
  const { globalUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading state (in real app, you'd check actual loading state)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <SettingsLayout>
        {isLoading ? (
          <SettingsPageSkeleton />
        ) : (
          <>
            <UserProfile routing="hash" />
            {/* <UniqueIdWrap label="User" id={globalUser?.id} /> */}
            <DefaultOrganizationSelect />
            <UserProfile routing="path" path="/security" />
          </>
        )}
      </SettingsLayout>
    </>
  );
};

SettingsPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default SettingsPage;
