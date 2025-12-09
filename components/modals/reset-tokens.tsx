// import cx from "classnames";
// import { useRouter } from "next/router";
// import { useEffect, useMemo, useState } from "react";
// import toast from "react-hot-toast";
// import Modal from "react-modal";
// import { useModalStore, useUserStore } from "../../store";
// import styles from "./styles/resettokens.module.scss";
// import Button from "../button/button";
// import { getGapWidth } from "@/utils/gap-width";
// import { CreateOrganization, useClerk } from "@clerk/nextjs";
// import MinusIcon from "@/icons/minus.svg";
// import PlusIcon from "@/icons/plus.svg";
// import ArrowDown from "@/icons/arrow-down.svg";
// import CrossSvg from "@/icons/cross.svg";
// import { createCheckoutSession, resetTokens, createStripeCreditsCheckout } from "@/utils/api.service";
// import { handleErrorRequest } from "@/utils/error-handler";
// import { orgById } from "../routes/settings/Organization";
// import { LottieSvg } from "@/components/lottie/lottie";
// import LottieLoadingJson from "@/lottie/loading-lottie.json";
// import { toastError } from "@/utils/toasters";
// import moment from "moment";
// import { Commitment } from "@/utils/api.types";

// Modal.setAppElement("#__next");

// type LogoutModalProps = {
//   onrequestclose?: () => void;
// } & React.HTMLAttributes<HTMLElement>;

// function ResetTokensModal({
//   className,
//   onrequestclose,
//   ...props
// }: LogoutModalProps) {
//   const [slots, setSlots] = useState(3);
//   const { showTokensReset } = useModalStore((state) => state);
//   const { globalUser, globalDetails } = useUserStore((state) => state);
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
//   const isMemberAdmin = useMemo(
//     () =>
//       primaryOrg?.members?.find((member) => member.userId === globalUser?.id)
//         ?.role === "org:admin",
//     [primaryOrg, globalUser]
//   );

//   const handleResetTokens = async () => {
//     try {
//       if (primaryOrg?.tokensUsed === 0x0) {
//         return toastError(
//           "Reset Tokens",
//           "It looks like you have not used your tokens yet"
//         );
//       }
//       setPlanLoading(true);
      
//       // Get current URL for success/cancel redirects
//       const currentUrl = window.location.origin + window.location.pathname;
      
//       const result = await createStripeCreditsCheckout({
//         successUrl: currentUrl + "?payment=success",
//         cancelUrl: currentUrl + "?payment=cancelled",
//         packId: ""
//       });

//       if (result && result?.url) {
//         window.location.href = result.url;
//       } else {
//         setPlanLoading(false);
//       }
//     } catch (e) {
//       setPlanLoading(false);
//       toastError("Reset Tokens", handleErrorRequest(e));
//     }
//   };

//   const parseIso = (
//     date?: string | null,
//     format: string = "MMMM DD, YYYY"
//   ): string | null => {
//     if (!date) return null;
//     if (
//       primaryOrg?.commitment &&
//       primaryOrg?.commitment === Commitment.MONTHLY
//     ) {
//       return moment(date).format(format);
//     } else {
//       return `${moment().add(1, "month").format("MMMM")} 1`;
//     }
//   };

//   return (
//     <div {...props}>
//       <Modal
//         isOpen={!!showTokensReset}
//         onRequestClose={closeModal}
//         contentLabel="Reset Tokens"
//         className={styles.tokensModal}
//         closeTimeoutMS={100}
//         overlayClassName={styles.overlayModal}
//       >
//         <button className={styles.closebutton} onClick={() => closeModal()}>
//           <CrossSvg />
//         </button>
//         <h4>
//           Reset Tokens <span>${globalDetails?.rechargeTokenAmount ?? 5}</span>
//         </h4>
//         <p>
//           Resetting your tokens now will instantly provide you with{" "}
//           <strong>100,000</strong> tokens to use until{" "}
//           <strong>{parseIso(primaryOrg?.nextBillingDate ?? "--")}</strong>. On
//           this date, your tokens will reset again according to your plan.
//         </p>
//         <span>
//           Please note that any unused tokens from this reset will not carry
//           over. A one-time ${globalDetails?.rechargeTokenAmount ?? 5} fee will
//           apply for each token reset, but this will not affect your monthly plan
//           cost.
//         </span>

//         <button
//           className={styles.submit}
//           onClick={() => handleResetTokens()}
//           disabled={planLoading || !isMemberAdmin}
//         >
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
//             `${
//               isMemberAdmin ? "Pay & Reset" : "Contact your Organization Admin"
//             }`
//           )}
//         </button>

//         <div
//           className={styles.smallUnderButton}
//           onClick={() =>
//             window.open(
//               "https://support.mykleo.ai/en/articles/11072267-understanding-token-consumption"
//             )
//           }
//         >
//           Learn how Token consumption work
//         </div>
//       </Modal>
//     </div>
//   );
// }

// export default ResetTokensModal;
