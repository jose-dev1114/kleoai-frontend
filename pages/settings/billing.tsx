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
import { SocialsHandler } from "@/components/routes/settings/Socials";
import { BillingHandler, BillingSkeleton } from "@/components/routes/settings/Billing";
import PageHead from '@/components/page-head';

const SettingsBillingPage = () => {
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
        {isLoading ? <BillingSkeleton /> : <BillingHandler />}
      </SettingsLayout>
    </>
  );
};

SettingsBillingPage.getLayout = (page: ReactNode) => {
  return <Layout>{page}</Layout>;
};

export default SettingsBillingPage;
