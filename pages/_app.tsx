import { NextPage } from "next";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { ReactNode, useEffect, useState } from "react";
import {
  ClerkProvider,
  SignInButton,
  GoogleOneTap,
  SignedIn,
  RedirectToSignIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import "../styles/index.css";
import "../styles/globals.sass";
// import "../styles/calendar.sass";
import AuthWrapper from "../utils/auth-wrapper";
import { Toaster as ToasterComp } from "@/components/ui/sonner";
import TagManager from "react-gtm-module";

import LogoutModal from "@/components/modals/logout";
import { useWindowSize } from "../hooks/useWindowsSize";
import DisableMobileView from "@/components/disableMobileView";
import { GoogleTagManager } from "@next/third-parties/google";
import Hotkeys from "@/components/hotkeys";
import PageHead from "@/components/page-head";
import { getPageMetadata } from "@/components/layout/layout";
import { init as initFullStory } from "@fullstory/browser";
import { ActionLoadingProvider } from "@/components/ai-gallery/hooks/useActionLoadingContext";
import PlansUpdateModal from "@/components/modals/plans-update-modal";
import SubscriptionModal from "@/components/modals/subscription-modal";
import SelectPlanModal from "@/components/modals/select-plan-modal";

type Page<P = {}> = NextPage<P> & {
  getLayout?: () => ReactNode;
};

type Props = AppProps & {
  Component: Page;
};
const publicPages = [
  "",
  "/",
  "/pricing",
  "/sign-in",
  "/sign-up",
  "/terms",
  "/privacy",
  "/cookies",
];

function MyApp({ Component, pageProps }: Props) {
  const { pathname } = useRouter();
  const isPublicPage = publicPages.includes(pathname);
  const getLayout = Component.getLayout || ((page: ReactNode) => page);
  const { isMobile: isMobileDevice } = useWindowSize();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // const tagManagerArgs = {
    //   gtmId: "G-01EQMH15XS",
    // };
    // TagManager.initialize(tagManagerArgs);
  }, []);

  const [showMobileDialog, setShowMobileDialog] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    initFullStory({
      orgId: "o-2381V4-na1",
    });
  }, []);

  useEffect(() => {
    if (isHydrated && isMobileDevice) {
      setShowMobileDialog(true);
    }
  }, [isHydrated, isMobileDevice]);

  // if (!isHydrated) return null;

 
  const metadata = getPageMetadata(pathname);
  return (
    <ClerkProvider>
      <ActionLoadingProvider>
        <GoogleTagManager gtmId="GTM-NGFLB2GB" />
        {/* Page metadata applied at app level, before authentication */}
        <PageHead 
          title={metadata.title} 
          description={metadata.description} 
        />
        {/* <ChakraProvider> */}
        <ToasterComp richColors />
        <LogoutModal />
        <PlansUpdateModal/>
        <SubscriptionModal />
        <SelectPlanModal />
        <DisableMobileView isOpen={showMobileDialog} onOpenChange={setShowMobileDialog} />
        {isPublicPage ? (
          getLayout(<Component {...pageProps} />)
        ) : (
          <>
            <SignedIn>
              <Hotkeys />
              <AuthWrapper>{getLayout(<Component {...pageProps} />)}</AuthWrapper>
            </SignedIn>
            <SignedOut>
              <RedirectToSignIn />
            </SignedOut>
          </>
        )}
        {/* </ChakraProvider> */}
      </ActionLoadingProvider>
    </ClerkProvider>
  );
}

export default MyApp;
