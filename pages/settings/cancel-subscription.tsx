import Layout from "@/components/layout/layout";
import { FC, ReactNode, useEffect, useMemo, useState } from "react";
import styles from "@/components/routes/settings/settings.module.scss";
import UserIcon from "@/icons/user.svg";
import BagIcon from "@/icons/bag.svg";
import SocialIcon from "@/icons/social.svg";
import CrossCircleRed from "@/icons/cross-circle-red.svg";
import BackArrow from "@/icons/back-arrow-line.svg";
import NextArrow from "@/icons/next-arrow.svg";
import WarnignIcon from "@/icons/warning.svg";
import BackIcon from "@/icons/back.svg";
import CopyIcon from "@/icons/copy.svg";
import TitleShortcutIcon from "@/icons/title-shortcut.svg";
import classNames from "classnames";
import { toast } from "sonner";
import { UniqueIdWrap } from "@/components/routes/settings/UniqueId";
import { Shortcuts } from "@/components/routes/settings/Shortcuts";
import { DefaultOrganizationSelect } from "@/components/routes/settings/DefaultOrganization";
import {
  OrganizationProfile,
  useClerk,
  UserButton,
  UserProfile,
} from "@clerk/nextjs";
import { SettingsLayout } from "./[[...index]]";
import { SocialsHandler } from "@/components/routes/settings/Socials";
import { useRouter } from "next/navigation";
import { useUserStore } from "../../store";
import { orgById } from "@/components/routes/settings/Organization";
import moment from "moment";
import { toastError, toastSuccess } from "@/utils/toasters";
import { handleErrorRequest } from "@/utils/error-handler";
import {
  cancelSubscription,
  getPortal,
  reactivateSubscription,
  signOutAllSessions,
} from "@/utils/api.service";
import LottieLoadingJson from "@/lottie/loading-lottie.json";
import { ButtonWithLottie, LottieSvg } from "@/components/lottie/lottie";
import LogoutLottie from "@/lottie/logout.json";

const useSafeClerk = () => {
  try {
    return useClerk();
  } catch {
    return { signOut: () => {} }; // fallback no-op
  }
};

export const ContainerLayoutV2: FC<{
  children: ReactNode;
  backbutton?: boolean;
  logoutButton?: boolean;
}> = ({ children, backbutton = true, logoutButton = false }) => {
  const { push } = useRouter();
  const removeGlobalUser = useUserStore((state) => state.removeGlobalUser);
  const { signOut } = useSafeClerk();

  const handleLogout = async () => {
    try {
      await signOutAllSessions();
      removeGlobalUser();
      await signOut({ redirectUrl: "/sign-in" });
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <div className={styles.containerv2}>
      <div className={styles.innercontent}>
        <div className={styles.headerpartinner}>
          {(backbutton && (
            <button
              className={styles.backbutton}
              onClick={() => push("/settings/billing")}
            >
              <BackIcon />
              <span>Back to Kleo</span>
            </button>
          )) ||
            null}

          <img src="/imgs/black-logo.png" alt="Kleo Logo" />

          {logoutButton ? (
            <ButtonWithLottie
              color="#fff"
              lottieJson={LogoutLottie}
              iconClassName={styles.iconlottie}
              onClick={() => handleLogout()}
              className={`${styles.logoutButton}`}
            >
              <span>Log out</span>
            </ButtonWithLottie>
          ) : null}
        </div>
        <div className={styles.scrollablecontent}>{children}</div>
      </div>
    </div>
  );
};

const QuestionsWhyLeaving = [
  "It wasn't what I expected",
  "Missing key features I needed",
  "I wasn't using it enough",
  "It's too expensive",
  "Other",
];

const footerLinks = [
  { title: "Support", link: "/support" },
  { title: "Terms", link: "/terms" },
  { title: "Privacy", link: "/privacy" },
];

const SettingsSocialsPage = () => {
  const { globalUser, setGlobalUser, globalDetails } = useUserStore();
  const { push } = useRouter();
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState<string>("None");
  const [rate, setRate] = useState<string>("0");
  const [feedback, setFeedback] = useState<string>("");
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [pass, setPass] = useState<boolean>(false);

  const primaryOrg = useMemo(
    () => orgById(globalUser?.primaryOrganization),
    [globalUser]
  );

  const handleReasonChange = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  const handleCancelSubscription = async () => {
    try {
      setLoading(true);
      const portal = await getPortal("/settings/billing");
      portal?.url && window.open(portal.url, "_blank");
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

  useEffect(() => {
    if (globalUser) {
      if (globalUser.subscription.cancelAtPeriodEnd) {
        push("/settings/billing");
      } else {
        setPass(true);
      }
    }
  }, [globalUser?.subscription.cancelAtPeriodEnd]);

  return (
    (pass && (
      <ContainerLayoutV2>
        <div className={styles.alert}>
          <h3>who&apos;s going to help generate posts? 😮</h3>
          <div className={styles.alertcontent}>
            <h4>
              Here&apos;s what you&apos;ll lose on{" "}
              {moment(globalUser?.subscription.currentPeriodEnd ?? 0).format("MMMM DD, YYYY")}
            </h4>
            <p>
              Once you cancel, Kleo will continue to be available until your
              subscription period ends. After that, you&apos;ll lose access to
              key features. You can re-activate your subscription at any time to
              regain full access and functionality.
            </p>

            <ul>
              <li>
                <CrossCircleRed />
                <div className={styles.text}>
                  <h5>Kleo AI Assistant</h5>
                  <p>
                    Say goodbye to generating posts by simply chatting with Kleo
                    AI.
                  </p>
                </div>
              </li>
              <li>
                <CrossCircleRed />
                <div className={styles.text}>
                  <h5>Image to post</h5>
                  <p>
                    Kleo won&apos;t be able to turn your images into engaging
                    post descriptions anymore.
                  </p>
                </div>
              </li>

              <li>
                <CrossCircleRed />
                <div className={styles.text}>
                  <h5>URL to post</h5>
                  <p>
                    No more AI-powered posts from your favorite articles, blogs,
                    or links.
                  </p>
                </div>
              </li>

              <li>
                <CrossCircleRed />
                <div className={styles.text}>
                  <h5>Brand Voice</h5>
                  <p>
                    No more posts that sound just like your brand. Kleo
                    won&apos;t help keep your tone, style, and messaging
                    consistent
                  </p>
                </div>
              </li>

              <li>
                <CrossCircleRed />
                <div className={styles.text}>
                  <h5>Hashtag recommendations</h5>
                  <p>
                    Kleo will no longer generate optimized hashtags for your
                    posts.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.rateus}>
          <h3>What is the main reason you are cancelling?</h3>
          <div className={styles.checkboxes}>
            {QuestionsWhyLeaving.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={selectedReasons.includes(item)}
                  onChange={() => handleReasonChange(item)}
                />
                <span>{item}</span>
              </label>
            ))}
          </div>

          <h3>How was your experience with Kleo?</h3>
          <div className={styles.radios}>
            {new Array(10).fill(null).map((_, i) => (
              <label key={i}>
                <input
                  type="radio"
                  name="rating"
                  value={i + 1}
                  checked={rate === String(i + 1)}
                  onChange={(e) => setRate(e.target.value)}
                />
                <span>{i + 1}</span>
              </label>
            ))}
          </div>

          <h3>Do you have any feedback?</h3>
          <textarea
            placeholder="We'd love to learn from your experience!"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          <div className={styles.smallText}>
            We appreciate any feedback to help us bring Kleo to your set
            expectations.
          </div>
        </div>

        <div className={styles.warning}>
          <div className={styles.buttons}>
            <button
              className={styles.back}
              onClick={() => push("/settings/billing")}
            >
              <BackArrow />
              <span>Back to Kleo</span>
            </button>
            <button
              className={styles.cancel}
              disabled={loading}
              onClick={handleCancelSubscription}
            >
              {loading ? (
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
                  <span>Proceed to cancel</span>
                  <NextArrow />
                </>
              )}
            </button>
          </div>
        </div>
      </ContainerLayoutV2>
    )) ||
    null
  );
};

export default SettingsSocialsPage;
