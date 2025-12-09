import {
  API,
  getAllBrandVoice,
  getGlobalDetails,
  getStats,
  getUser,
  setAuthToken,
} from "@/utils/api.service";
import { useAuth, useOrganization } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useUserStore } from "../store";
import { parseJwt } from "./handlers";
import { useRouter } from "next/router";
import useWindowSize from "./use-window-size";
import classNames from "classnames";
import KleoWhiteIcon from "@/imgs/kleo-logo-white.svg";
import { socketsHandler } from "./socket.service";
import { orgById } from "@/components/routes/settings/Organization";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { FullStory } from "@fullstory/browser";
export default function AuthWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { getToken } = useAuth();
  const { width } = useWindowSize();
  const { setGlobalUser, globalUser, setGlobalDetails, setGlobalStats } =
    useUserStore();
  const [pass, setPass] = useState(false);
  const [refresh, setRefresh] = useState(0x0);
  const [isLoading, setIsLoading] = useState(true);
  const [shouldRender, setShouldRender] = useState(false);
  const pathname = usePathname();
  const primaryOrg = orgById(globalUser?.primaryOrganization);
  const dataClerkUser = useUser();
  const noSubscription = globalUser?.subscription === null;

  useEffect(() => {
    (window as any).refreshTokenClerk = getToken({ template: "KLEOtest" });
    const initAuth = async () => {
      try {
        const token = await getToken({ template: "KLEOtest" });
        if (token) {
          setAuthToken(token);
          // Get user data early
          try {
            const theUser = await getUser();
            // Critical early routing checks:
            // 1. If on calendar path and no organizations, redirect immediately to onboard with newOrg flag

            // 2. If no primary organization and not on onboard page, redirect immediately

            // Continue with normal flow
            FullStory("setIdentity", {
              uid: theUser.id,
              properties: {
                name: "Kleo User",
                displayName: theUser?.fullName ?? "",
                email: theUser?.email ?? "",
                org: theUser?.primaryOrganization ?? "",
              },
            });

            setGlobalUser({
              ...theUser,
              connectedSocialsByName: theUser.allConnectedSocials?.reduce(
                (acc: any, social: any) => {
                  acc[social.socialName] = social;
                  return acc;
                },
                {} as Record<string, any>
              ),
            });

            const globalDetails = await getGlobalDetails();
            if (globalDetails) {
              setGlobalDetails({
                ...globalDetails,
              });
            }

            // const stats = await getStats();
            // if (stats) {
            //   setGlobalStats(stats);
            // }

            await socketsHandler.init();
            if (
              theUser.organizations &&
              theUser.organizations.length === 0 &&
              theUser.OrganizationMembership.length === 0
            ) {
              router.replace("/onboard/?newOrg=true");
            }
            // Set loading state after all data is loaded
            setIsLoading(false);
            setTimeout(() => {
              setPass(true);
            }, 200);
          } catch (userError) {
            console.error("Error fetching user data:", userError);
            setIsLoading(false);
          }
        } else {
          setAuthToken(null);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error fetching token:", error);
        setIsLoading(false);
      }
    };

    initAuth();
  }, [
    // DONT ADD THESE, IT WILL CAUSE INFINITE LOOPS, REMOVE THEM IF YOU ADDED MORE ON OTHER COMPONENTS
    // getToken,
    refresh,
    pathname,
    // router,
    // setGlobalUser,
    // setGlobalDetails,
    // setGlobalStats,
  ]);

  useEffect(() => {
    if (!globalUser) {
      setPass(false);
      setRefresh((p) => p + 0x1);
    }
  }, [globalUser]);

  useEffect(() => {
    if (globalUser) {
      const primaryOrg = orgById(globalUser?.primaryOrganization);
      const isMemberOnly = primaryOrg?.members
        .filter((l) => l.userId !== primaryOrg.userId)
        .find((l) => l.userId === globalUser.id);

      // Consolidated routing logic - handle all redirects in one place
      // Prevent flash of content by making decisions before setting pass to true

      // 1. Free plan member-only users should go to payment-overdue
      if (
        isMemberOnly &&
        // primaryOrg?.subEndReason &&
        noSubscription &&
        !pathname?.toLowerCase().match(/(onboard|cancel)/g)
      ) {
        router.push("/payment-overdue");
        return;
      }

      // 2. Users with all skip flags set should not be on onboard page
      if (
        globalUser.organizations.length > 0 &&
        dataClerkUser?.user?.organizationMemberships &&
        dataClerkUser?.user?.organizationMemberships.length > 0 &&
        primaryOrg?.purchaseSkip === true &&
        primaryOrg?.brandDetailSkip === true &&
        primaryOrg?.analyzeSkip === true &&
        primaryOrg?.createWorkspaceSkip === true &&
        pathname?.toLowerCase().match(/(onboard)/g) &&
        !router.query.newOrg
      ) {
        router.push("/calendar");
        return;
      }

      // 3. If user needs to complete onboarding and is not on an onboarding page
      // if (
      //   globalUser.organizations.length > 0 &&
      //   (primaryOrg?.purchaseSkip === false ||
      //     primaryOrg?.brandDetailSkip === false ||
      //     primaryOrg?.analyzeSkip === false) &&
      //   !pathname?.toLowerCase().match(/(onboard)/g)
      // ) {
      //   router.push("/onboard");
      //   return;
      // }

      // 4. If user has no primary organization and is not on onboard page
      // if (
      //   !globalUser.primaryOrganization &&
      //   !pathname?.toLowerCase().match(/(onboard)/g)
      // ) {
      //   router.push("/onboard");
      //   return;
      // }

      // All routing checks passed, allow the app to render
      setTimeout(() => {
        setPass(true);
        setIsLoading(false);
      }, 200);
    }
  }, [globalUser, pathname, router.query]);

  useEffect(() => {
    if (globalUser && pass) {
      setIsLoading(false);
    }
  }, [globalUser, pass]);

  let loaded = !!(
    width > 0x0 &&
    (pass || router.pathname.includes("onboard")) &&
    !!globalUser
  );

  return (
    <>
      <div key={refresh}>
        <div className={classNames("loaderscreen", loaded ? "fadeout" : "")}>
          <div className="loader">
            <div className="loader_cube loader_cube--color"></div>
            <div className="loader_cube loader_cube--glowing"></div>
          </div>
          <KleoWhiteIcon />
        </div>
        {isLoading ? null : loaded ? children : null}
      </div>
    </>
  );
}
