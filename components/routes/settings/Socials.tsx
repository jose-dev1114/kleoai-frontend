/* eslint-disable react/no-unescaped-entities */
import { FC, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import styles from "@/components/routes/settings/settings.module.scss";
import classNames from "classnames";
import UploadIcon from "@/icons/upload.svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OnboardStore, useModalStore, useUserStore } from "../../../store";
import { UniqueIdWrap } from "./UniqueId";
import ProfileImage from "@/imgs/profile.png";
import PlusIcon from "@/icons/plus-light.svg";
import SecurityIcon from "@/icons/security.svg";
import BookIcon from "@/icons/book.svg";
import Openlink from "@/icons/linkopen.svg";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import { Skeleton } from "@/components/ui/skeleton";

import FacebookSmallIcon from "@/icons/socialssmallsquare/facebook.svg";
import InstgramSmallIcon from "@/icons/socialssmallsquare/instagram.svg";
import GoogleSmallIcon from "@/icons/socialssmallsquare/Business.svg";
import XSmallIcon from "@/icons/socialssmallsquare/X.svg";
import PinterestSmallIcon from "@/icons/socialssmallsquare/pinterest.svg";
import LinkedInSmallIcon from "@/icons/socialssmallsquare/linkedin.svg";

import FacebookIcon from "@/icons/settingssocials/facebook.svg";
import InstgramIcon from "@/icons/settingssocials/instagram.svg";
import GoogleIcon from "@/icons/settingssocials/google.svg";
import XIcon from "@/icons/settingssocials/x.svg";
import YoutubeIcon from "@/icons/settingssocials/youtube.svg";
import PinterestIcon from "@/icons/settingssocials/pinterest.svg";
import SmallIcon from "@/icons/settingssocials/linkedin.svg";
import UnlinkIcon from "@/icons/settingssocials/unlink.svg";
import TiktokIcon from "@/icons/settingssocials/tiktok.svg";
import ArrowRight from "@/icons/settingssocials/arrowright.svg";
import BlueSKy from "@/icons/settingssocials/bluesky.svg";
import InfoCircle from "@/icons/info-out-circle.svg";
import {
  fetchSocialConnectLink,
  fetchSocialsConnected,
  getUser,
  GlobalUserType,
  unlinkSocial,
} from "@/utils/api.service";
import { toast } from "sonner";
// import ExtraSlotsModal from "@/components/modals/extraslotsmodal";
import { handleErrorRequest } from "@/utils/error-handler";
import { sleep } from "@/utils/handlers";
import { orgById } from "./Organization";
import { SocialMedia } from "@/utils/api.types";
import LargeDefaultImage from "@/imgs/largeDefaultImage.png";
import { toastError } from "@/utils/toasters";

export const socialsIcons: Record<string, ReactNode> = {
  facebook: <FacebookIcon />,
  instagram: <InstgramIcon />,
  business: <GoogleIcon />,
  x: <XIcon />,
  youtube: <YoutubeIcon />,
  pinterest: <PinterestIcon />,
  linkedin: <SmallIcon />,
  tiktok: <TiktokIcon />,
  bluesky: <BlueSKy />,
};

export const socialsIconsSmall: Record<string, ReactNode> = {
  facebook: <FacebookSmallIcon />,
  instagram: <InstgramSmallIcon />,
  business: <GoogleSmallIcon />,
  x: <XSmallIcon />,
  pinterest: <PinterestSmallIcon />,
  linkedin: <LinkedInSmallIcon />,
};

export const dummyDataSocials = [
  {
    social: "facebook",
    name: "Facebook",
  },
  {
    social: "instagram",
    name: "Instagram",
  },
  {
    social: "x",
    name: "X",
  },
  {
    social: "pinterest",
    name: "Pinterest",
  },

  {
    social: "linkedin",
    name: "LinkedIn",
    avatar: "https://www.linkedin.com/in/ahmed-ali-0b1b3b1b1/",
  },
  {
    social: "business",
    name: "Google",
  },

  {
    social: "youtube",
    name: "YouTube",
    comingsoon: true,
  },
  {
    social: "tiktok",
    name: "TikTok",
    comingsoon: true,
  },
  {
    social: "bluesky",
    name: "Bluesky",
    comingsoon: true,
  },
  // {
  //   social: "tiktok",
  //   name: "BlueSky",
  //   connected: false,
  //   comingsoon: true,
  // },
];

export const SocialsSkeleton: FC = () => {
  // Create an array of 9 items to match the social accounts in dummyDataSocials
  const socialCount = 9;

  return (
    <div className={styles.socialsContainer}>
      {/* Main social connections container */}
      <div className={styles.socialswrapper}>
        <div className={styles.headerpart}>
          <div className={styles.left}>
            <h3>Connect your socials</h3>
            {/* <p>Press on the social icon to connect your account</p> */}
          </div>

          <div className={styles.right}>
            <Skeleton className="h-8 w-28" />
          </div>
        </div>

        <div className={styles.contentdata}>
          {Array(socialCount)
            .fill(0)
            .map((_, index) => (
              <div key={index} className={styles.social}>
                <div className={styles.left}>
                  <Skeleton className="h-10 w-10" />
                  <Skeleton className="h-5 w-24 ml-3" />
                </div>

                <div className={styles.right}>
                  <Skeleton className="h-9 w-28" />
                </div>
              </div>
            ))}
        </div>

        <div className={styles.bottom}>
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-64 ml-2" />
        </div>
      </div>

      {/* Right side containers */}
      <div className={styles.rightcontainer}>
        {/* First box */}
        <div className={classNames(styles.socialswrapper, styles.first)}>
          <Skeleton className="h-6 w-6 mb-2" />
          <Skeleton className="h-5 w-48 mb-2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full mt-1" />
          <Skeleton className="h-4 w-2/3 mt-1" />
        </div>

        {/* Second box */}
        <div className={classNames(styles.socialswrapper, styles.second)}>
          <Skeleton className="h-6 w-6 mb-2" />
          <Skeleton className="h-5 w-48 mb-2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full mt-1" />

          <div className={styles.viewarticle}>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const SocialsHandler: FC = () => {
  const windowRef = useRef<Window | null>(null);
  const { globalUser } = useUserStore();
  const { setShowModal } = useModalStore();
  const [hover1, setFirstHover] = useState(false);
  // const [loadingConnect, setLoadingConnect] = useState(false);
  const [loadingUnlink, setLoadingUnlink] = useState(false);
  const [socials, setSocials] =
    useState<typeof dummyDataSocials>(dummyDataSocials);
  const [linkingLoading, setLinkingLoading] = useState<boolean>(false);

  const primaryOrg = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  const handleClickAccounts = async (social: string) => {
    try {
      setLinkingLoading(true);

      const res = await fetchSocialConnectLink();

      if (!res || !res?.status || !res?.content?.url) {
        setLinkingLoading(false);
        throw new Error("Unable to link social accounts.");
      }

      windowRef.current && windowRef.current.close();

      windowRef.current = window.open(res.content.url, "_blank");

      windowRef.current?.focus();
    } catch (e) {
      setLinkingLoading(false);
      // setLoadingConnect(false);
      console.log(e);
      toastError(
        "Link Account",
        (e as any)?.response.data?.error ?? "Failed to connect social account"
      );
    }
  };

  const handleunlink = async (social: string) => {
    try {
      setLoadingUnlink(true);
      await unlinkSocial(social.toUpperCase());
    } catch (e) {
      setLoadingUnlink(false);
      toastError(
        "Unlink Account",
        (e as any)?.response.data?.error ?? "Failed to unlink social account"
      );
    }
  };

  const linkedAccounts = primaryOrg?.profile[0x0]?.linkedaccounts ?? [];

  useEffect(() => {
    if (linkingLoading || loadingUnlink) {
      setLoadingUnlink(false);
      setLinkingLoading(false);
    }
  }, [primaryOrg, linkedAccounts]);

  const socialByPlatform = (platform: string): SocialMedia | null => {
    return (
      primaryOrg?.profile[0x0].linkedaccounts.find(
        (s) => s.socialname === platform.toUpperCase()
      ) ?? null
    );
  };

  // console.log(LargeDefaultImage);
  return (
    <>
      {/* <ExtraSlotsModal
        onrequestclose={() => {
          setShowModal("showExtraSlotsModal", false);
        }}
      /> */}
      <div className={styles.socialsContainer}>
        <div className={styles.socialswrapper}>
          <div className={styles.headerpart}>
            <div className={styles.left}>
              <h3>Connect your socials</h3>
              {/* <p>Press on the social icon to connect your account</p> */}
            </div>

            <div className={styles.right}>
              <button
                className={classNames(
                  styles.details,
                  hover1 && styles.hidestuff
                )}
              >
                {primaryOrg?.profile?.[0x0]?.linkedaccounts.length ?? 0}/
                {primaryOrg?.channelsLinkLimit ?? "--"} <span>Connected</span>
              </button>

              {6 - (primaryOrg?.channelsLinkLimit ?? 0x0) > 0x0 &&
                primaryOrg?.channelsLinkLimit !==
                  primaryOrg?.profile?.[0x0]?.linkedaccounts.length && (
                  <button
                    className={styles.plus}
                    onMouseEnter={() => setFirstHover(true)}
                    onMouseLeave={() => setFirstHover(false)}
                    disabled={
                      linkingLoading ||
                      6 - (primaryOrg?.channelsLinkLimit ?? 0x0) <= 0x0
                    }
                    onClick={() => {
                      setShowModal("showManagePlanModal", true);
                    }}
                  >
                    <PlusIcon />
                    <span>Add Channels</span>
                  </button>
                )}
            </div>
          </div>

          <div className={styles.contentdata}>
            {socials.map((data, index) => (
              <div key={index} className={styles.social}>
                {socialByPlatform(data.social) ? (
                  <div className={styles.left}>
                    <div className={styles.account}>
                      <div
                        className={styles.accountImage}
                        style={{
                          backgroundImage: `url(${
                            (!!socialByPlatform(data.social)?.avatar?.length &&
                              socialByPlatform(data.social)?.avatar) ||
                            "/imgs/largeDefaultImage.png"
                          })`,
                        }}
                      >
                        {socialsIconsSmall[data.social]}
                      </div>
                      <div className={styles.accountdetails}>
                        <span>{data.name}</span>
                        <p>
                          {socialByPlatform(data.social)?.displayName ?? "--"}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.left}>
                    {socialsIcons[data.social]}
                    <span>{data.name}</span>
                  </div>
                )}

                <div className={styles.right}>
                  {socialByPlatform(data.social) ? (
                    <>
                      <span className={styles.connectedStyle}>Connected</span>
                      <button
                        className={classNames(
                          styles.unlink,
                          loadingUnlink && styles.active
                        )}
                        disabled={loadingUnlink}
                        onClick={() => handleunlink(data.social)}
                      >
                        {loadingUnlink ? (
                          <LottieSvg
                            className={styles.loadingButton}
                            color="#e5e7eb"
                            autoPlay
                            loop
                            trigger
                            lottieJson={LottieLoadingJson}
                          />
                        ) : (
                          <>
                            <UnlinkIcon />
                            <span>Disconnect</span>
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className={classNames(
                          styles.connect,
                          !!data?.comingsoon && styles.comingsoon
                        )}
                        onClick={() => {
                          if (!!data?.comingsoon) {
                            return;
                          }

                          if (
                            (primaryOrg?.profile?.[0x0]?.linkedaccounts
                              .length ?? 0x0) >=
                            (primaryOrg?.channelsLinkLimit ?? 0x0)
                          ) {
                            setShowModal("showManagePlanModal", true);
                            return;
                          }

                          handleClickAccounts(data.social);
                        }}
                        disabled={!!data?.comingsoon || linkingLoading}
                      >
                        {linkingLoading ? (
                          <LottieSvg
                            className={styles.loadingButton}
                            color="white"
                            autoPlay
                            loop
                            trigger
                            lottieJson={LottieLoadingJson}
                          />
                        ) : (
                          <>
                            <span>
                              {!!data?.comingsoon ? "Coming soon" : "Connect"}
                            </span>
                            {(!data?.comingsoon && <ArrowRight />) || null}
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.bottom}>
            <InfoCircle />
            <p>
              When connecting your socials, you'll be securely redirected to our
              verified partner,{" "}
              <a href="https://ayrshare.com/" target="_blank">
                <strong>Ayrshare</strong>
              </a>
              .
            </p>
          </div>
        </div>
        <div className={styles.rightcontainer}>
          <div className={classNames(styles.socialswrapper, styles.first)}>
            <SecurityIcon />
            <h3>Securely connect your socials</h3>
            <p>
              You’ll be redirected to our trusted partner,{" "}
              <a href="https://ayrshare.com/" target="_blank">
                <strong>Ayrshare</strong>
              </a>
              , to complete the connection. Ayrshare handles social integrations
              securely and reliably on Kleo's behalf.
            </p>
          </div>

          <div className={classNames(styles.socialswrapper, styles.second)}>
            <BookIcon />
            <h3>How to connect your socials</h3>
            <p>
              Link your social media accounts to Kleo to start creating and
              scheduling posts.
            </p>
            <div
              className={`${styles.videoSquare} cursor-pointer`}
              onClick={() => {
                window.open(
                  "https://support.mykleo.ai/en/articles/10755551-connect-your-social-channels",
                  "_blank"
                );
              }}
            >
              <img src="/imgs/connect-your-social-channel.png" alt="" />
            </div>
            <div
              className={`${styles.viewarticle} cursor-pointer`}
              onClick={() =>
                window.open(
                  "https://support.mykleo.ai/en/articles/10755551-connect-your-social-channels",
                  "_blank"
                )
              }
            >
              <span>View Article</span>
              <button>
                <Openlink />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
