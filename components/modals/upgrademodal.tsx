// import FacebookIcon from "@/icons/onboard/facebook.svg";
// import XIcon from "@/icons/onboard/x.svg";
// import PinterestIcon from "@/icons/onboard/pinterest.svg";
// import GoogleIcon from "@/icons/onboard/google.svg";
// import LinkedinIcon from "@/icons/onboard/linkedin.svg";
// import InstgramIcon from "@/icons/onboard/instagram.svg";
// import CheckIcon from "@/icons/onboard/check.svg";
// import CrossIcon from "@/icons/onboard/cross.svg";

// import cx from "classnames";
// import { useRouter } from "next/router";
// import { useEffect, useMemo, useState } from "react";
// import toast from "react-hot-toast";
// import Modal from "react-modal";
// import { useModalStore, useOnboardStore, useUserStore } from "../../store";
// import styles from "./styles/upgrademodal.module.scss";
// import Button from "../button/button";
// import { getGapWidth } from "@/utils/gap-width";
// import { CreateOrganization, useClerk } from "@clerk/nextjs";
// import MinusIcon from "@/icons/minus.svg";
// import PlusIcon from "@/icons/plus.svg";
// import ArrowDown from "@/icons/arrow-down.svg";
// import CrossSvg from "@/icons/cross.svg";
// import { orgById } from "../routes/settings/Organization";
// import { createCheckoutSession } from "@/utils/api.service";
// import { toastError, toastSuccess } from "@/utils/toasters";
// import { handleErrorRequest } from "@/utils/error-handler";
// import LottieLoadingJson from "@/lottie/loading-lottie.json";
// import { LottieSvg } from "@/components/lottie/lottie";
// import { Channel } from "../routes/onboarding/setupPlan";
// import classNames from "classnames";

// Modal.setAppElement("#__next");

// type LogoutModalProps = {
//   onrequestclose?: () => void;
// } & React.HTMLAttributes<HTMLElement>;

// function UpgradeModal({
//   className,
//   onrequestclose,
//   ...props
// }: LogoutModalProps) {
//   const router = useRouter();
//   const { showUpgradeModal } = useModalStore((state) => state);
//   const { globalUser, globalDetails } = useUserStore((state) => state);

//   const {
//     workspaceFile,
//     workspaceDetails,
//     setSwiperControll,
//     companyDetails,
//     subscriptionDetails,
//     setSubscriptionDetails,
//     setWorkspaceDetails,
//   } = useOnboardStore();
//   const setShowModal = useModalStore((state) => state.setShowModal);
//   const gap = useMemo(() => getGapWidth("margin"), ["margin"]);
//   const [planLoading, setPlanLoading] = useState(false);

//   function closeModal() {
//     onrequestclose?.();
//     document.body.style.overflow = "initial";
//     document.body.style.paddingRight = "0px";
//   }

//   const primaryOrg = useMemo(
//     () => orgById(globalUser?.primaryOrganization),
//     [globalUser]
//   );

//   const onSetupPlan = async () => {
//     try {
//       setPlanLoading(true);
//       const { payment, channels } = subscriptionDetails;
//       const payResult = await createCheckoutSession(
//         "KLEO",
//         payment === "annually" ? "YEARLY" : "MONTHLY",
//         channels.length,
//         0x0,
//         // !globalUser?.doneTrial
//         false
//       );

//       if (payResult && payResult?.paymentLink) {
//         window.location.href = payResult.paymentLink;
//       } else {
//         setPlanLoading(false);
//       }
//     } catch (e) {
//       setPlanLoading(false);
//       toastError("Payment Error", handleErrorRequest(e));
//     }
//   };

//   const handlePayment = (payment: any) => {
//     setSubscriptionDetails({
//       ...subscriptionDetails,
//       payment,
//     });
//   };

//   const toggleChannel = (channel: Channel) => {
//     if (
//       subscriptionDetails.channels.length === 1 &&
//       subscriptionDetails.channels.includes(channel)
//     ) {
//       return;
//     }
//     const isSelected = subscriptionDetails.channels.includes(channel);
//     setSubscriptionDetails({
//       ...subscriptionDetails,
//       channels: isSelected
//         ? subscriptionDetails.channels.filter((ch) => ch !== channel)
//         : [channel, ...subscriptionDetails.channels],
//     });
//   };
//   const handleSocialIcon = (channel: Channel) => {
//     return subscriptionDetails.channels.includes(channel)
//       ? styles.isActive
//       : "";
//   };

//   const priceMonthly = (discount: boolean) => {
//     return (
//       ((globalDetails?.amountPerChannel ?? 0x0) -
//         (discount ? globalDetails?.discountInChannel ?? 0x0 : 0x0)) *
//       subscriptionDetails.channels.length
//     );
//   };

//   const handlePlan = (plan: any) => {
//     if (plan === "basic") {
//       setSubscriptionDetails({
//         channels: [
//           "FACEBOOK",
//           "INSTAGRAM",
//           "PINTEREST",
//           "LINKEDIN",
//           "GOOGLE",
//           "X",
//         ],
//         plan: "kleoFree",
//         payment: "monthly",
//       });
//     } else {
//       setSubscriptionDetails({
//         channels: ["FACEBOOK"],
//         payment: "annually",
//         plan: "kleoYearly",
//       });
//     }
//   };

//   const amountPerPacket =
//     (globalDetails?.amountPerChannel ?? 0x0) *
//     (primaryOrg?.commitment === "MONTHLY" ? 1 : 12);

//   const disableTabBasicPlan =
//     subscriptionDetails.plan === "kleoFree";
//   console.log("disableTabBasicPlan", disableTabBasicPlan);
//   return (
//     <div {...props}>
//       <Modal
//         isOpen={!!showUpgradeModal}
//         onRequestClose={closeModal}
//         contentLabel="Add Extra Slots"
//         className={styles.externalModal}
//         closeTimeoutMS={100}
//         overlayClassName={styles.overlayModal}
//       >
//         <button className={styles.closebutton} onClick={() => closeModal()}>
//           <CrossSvg />
//         </button>
//         <h4>Select your plan</h4>
//         <p>Build your plan based on your social media presence</p>

//         <div
//           className={classNames(
//             styles.plansContainer,
//             disableTabBasicPlan ? "disabled" : ""
//           )}
//         >
//           <div
//             onClick={() => {
//               {
//                 handlePayment("monthly");
//               }
//             }}
//             className={`${styles.monthlyLabel} ${
//               subscriptionDetails.payment === "monthly"
//                 ? styles.isActiveLabel
//                 : ""
//             }`}
//           >
//             Monthly
//           </div>
//           <div
//             onClick={() => {
//               {
//                 if (disableTabBasicPlan) return;
//                 handlePayment("annually");
//               }
//             }}
//             className={`${styles.annualLabel} ${
//               disableTabBasicPlan ? styles.disabledPlan : ""
//             } ${
//               subscriptionDetails.payment === "annually"
//                 ? styles.isActiveLabel
//                 : ""
//             }`}
//           >
//             Annually<span>🎉 2 months free</span>
//           </div>
//         </div>

//         <div className={styles.card}>
//           <div className={styles.selectChannels}>
//             Select Channels
//             <div className={styles.channelCount}>
//               {subscriptionDetails.channels.length}
//             </div>
//           </div>
//           <div className={styles.channelIcons}>
//             <span
//               className={`${styles.channelIconsItems} ${handleSocialIcon(
//                 "FACEBOOK"
//               )}`}
//               onClick={() => {
//                 toggleChannel("FACEBOOK");
//               }}
//             >
//               <FacebookIcon />
//             </span>
//             <span
//               className={`${styles.channelIconsItems} ${handleSocialIcon(
//                 "INSTAGRAM"
//               )}`}
//               onClick={() => {
//                 toggleChannel("INSTAGRAM");
//               }}
//             >
//               <InstgramIcon />
//             </span>
//             <span
//               className={`${styles.channelIconsItems} ${handleSocialIcon(
//                 "PINTEREST"
//               )}`}
//               onClick={() => {
//                 toggleChannel("PINTEREST");
//               }}
//             >
//               <PinterestIcon />
//             </span>
//             <span
//               className={`${styles.channelIconsItems} ${handleSocialIcon(
//                 "LINKEDIN"
//               )}`}
//               onClick={() => {
//                 toggleChannel("LINKEDIN");
//               }}
//             >
//               <LinkedinIcon />
//             </span>
//             <span
//               className={`${styles.channelIconsItems} ${handleSocialIcon(
//                 "GOOGLE"
//               )}`}
//               onClick={() => {
//                 toggleChannel("GOOGLE");
//               }}
//             >
//               <GoogleIcon />
//             </span>
//             <span
//               className={`${styles.channelIconsItems} ${handleSocialIcon("X")}`}
//               onClick={() => {
//                 toggleChannel("X");
//               }}
//             >
//               <XIcon />
//             </span>
//           </div>
//         </div>

//         <div
//           className={`${styles.planBox} ${
//             subscriptionDetails.plan === "kleoMonthly" ||
//             subscriptionDetails.plan === "kleoYearly"
//               ? styles.isActivePlanBox
//               : ""
//           }`}
//         >
//           <div className={styles.planDetails}>
//             <span className={styles.planName}>Business</span>
//             <div className={styles.planPrice}>
//               $
//               {priceMonthly(
//                 subscriptionDetails.payment !== "monthly"
//               ).toLocaleString()}
//               <div className={styles.monthlyLabel}>
//                 / Month <br />
//                 for {subscriptionDetails.channels.length} channel
//                 {subscriptionDetails.channels.length > 1 ? "s" : ""}
//               </div>
//             </div>
//             <p className={styles.planDescription}>
//               Billed at{" "}
//               {subscriptionDetails.payment === "monthly" ? (
//                 <>${(priceMonthly(false) * 12).toLocaleString()} yearly</>
//               ) : (
//                 <>
//                   <span className={styles.lineThrough}>
//                     ${(priceMonthly(false) * 12).toLocaleString()}
//                   </span>{" "}
//                   ${(priceMonthly(true) * 12).toLocaleString()} yearly
//                 </>
//               )}
//             </p>
//           </div>
//           <div className={styles.planFeatures}>
//             <div className={styles.featureText}>
//               <span>
//                 <CheckIcon />
//               </span>
//               Unlimited scheduling and posting
//             </div>
//             <div className={styles.featureText}>
//               <img
//                 src={"/icons/onboard/kleo-assistant.png"}
//                 alt="Kleo Assistant"
//               />
//               Access to Kleo AI assistant
//             </div>
//           </div>
//         </div>

//         <div className={styles.paymentDescription}>
//           Prices are displayed in USD. Applicable taxes may apply. Current
//           pricing is in beta and subject to change.
//         </div>

//         <button className={styles.subsbutton} onClick={() => onSetupPlan()}>
//           {planLoading ? (
//             <LottieSvg
//               className={styles.loadingButton}
//               color="white"
//               autoPlay
//               loop
//               trigger
//               lottieJson={LottieLoadingJson}
//             />
//           ) : (
//             "Subscribe"
//           )}
//         </button>
//         <button
//           className={styles.manage}
//           onClick={() => router.push("/settings/socials")}
//         >
//           Mananage Social Channels
//         </button>
//       </Modal>
//     </div>
//   );
// }

// export default UpgradeModal;
