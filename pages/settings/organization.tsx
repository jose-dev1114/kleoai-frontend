import Layout from "@/components/layout/layout";
import { FC, ReactNode, useState, useEffect } from "react";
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
import { OrganizationProfile, UserButton, UserProfile } from "@clerk/nextjs";
import { SettingsLayout } from "./[[...index]]";
import { OrganizationHandler } from "@/components/routes/settings/Organization";
import { Skeleton } from "@/components/ui/skeleton";
import PageHead from "@/components/page-head";

// Organization settings skeleton loader
const OrganizationSkeleton: FC = () => {
  return (
    <>
      {/* Add Members Info Skeleton */}
      <div className={styles.wrapper}>
        <Skeleton className="h-6 w-48 mt-[19px] ml-[19px]" />
        <Skeleton className="h-4 w-[300px] mt-[15px] ml-[19px]" />
      </div>

      {/* Brand summary skeleton */}
      <div className={styles.wrapper}>
        <h3 className="mt-[19px] ml-[19px]">Brand summary</h3>
        <p className="ml-[19px]">
          Kleo AI will utilize this information for context when creating
          content for you.
        </p>

        <div className={classNames(styles.textcontainer)}>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-4 w-16 absolute bottom-2 right-2" />
        </div>
      </div>
    </>
  );
};

const SettingsOrgPage = () => {
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading state (in real app, you'd check actual loading state)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SettingsLayout>
      {isLoading ? <OrganizationSkeleton /> : <OrganizationHandler />}
    </SettingsLayout>
  );
};

export default function SettingsOrganizationPage() {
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
        {isLoading ? <OrganizationSkeleton /> : <OrganizationHandler />}
      </SettingsLayout>
    </>
  );
}

SettingsOrganizationPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};
