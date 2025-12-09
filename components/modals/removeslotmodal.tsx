// import cx from "classnames";
// import { useRouter } from "next/router";
// import { useEffect, useMemo, useState } from "react";
// import toast from "react-hot-toast";
// import Modal from "react-modal";
// import { useModalStore, useUserStore } from "../../store";
// import styles from "./styles/extramodals.module.scss";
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

// Modal.setAppElement("#__next");

// type LogoutModalProps = {
//   onrequestclose?: () => void;
// } & React.HTMLAttributes<HTMLElement>;

// function RemoveExtraSlotsModal({
//   className,
//   onrequestclose,
//   ...props
// }: LogoutModalProps) {
//   const [slots, setSlots] = useState(1);
//   const { showRemoveExtraSlotsModal } = useModalStore((state) => state);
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

//   const onSetupPlan = async () => {
//     try {
//       setPlanLoading(true);

//       await createCheckoutSession(
//         "DECREASESLOTS",
//         "PAYMENT",
//         slots,
//         0x0,
//         false
//       );

//       setShowModal("showRemoveExtraSlotsModal", false);
//       setPlanLoading(false);
//     } catch (e) {
//       setPlanLoading(false);
//       toastError("Payment Error", handleErrorRequest(e));
//     }
//   };

//   const amountPerPacket =
//     (globalDetails?.amountPerChannel ?? 0x0) *
//     (primaryOrg?.commitment === "MONTHLY" ? 1 : 12);

//   return (
//     <div {...props}>
//       <Modal
//         isOpen={!!showRemoveExtraSlotsModal}
//         onRequestClose={closeModal}
//         contentLabel="Remove Extra Slots"
//         className={styles.externalModal}
//         closeTimeoutMS={100}
//         overlayClassName={styles.overlayModal}
//       >
//         <button className={styles.closebutton} onClick={() => closeModal()}>
//           <CrossSvg />
//         </button>
//         <h4>Remove a Channel</h4>
//         {/* <p>
//           Hey you need to add this channel to your plan in order to connect your
//           account.
//         </p> */}

//         <div className={styles.slots}>
//           <button
//             className={styles.remove}
//             disabled={slots <= 1}
//             onClick={() => {
//               setSlots(Math.max(0x1, slots - 0x1));
//             }}
//           >
//             <MinusIcon />
//           </button>
//           <span>
//             {slots} Channel{slots > 1 ? "s" : ""}
//           </span>
//           <button
//             className={styles.addmember}
//             disabled={
//               slots >=
//               (primaryOrg?.channelsLinkLimit ?? 1) -
//                 Math.max(
//                   0x1,
//                   primaryOrg?.profile[0]?.linkedaccounts.length ?? 0
//                 )
//             }
//             onClick={() => {
//               setSlots(
//                 Math.min(
//                   slots + 1,
//                   (primaryOrg?.channelsLinkLimit ?? 1) -
//                     Math.max(
//                       0x1,
//                       primaryOrg?.profile[0]?.linkedaccounts.length ?? 0
//                     )
//                 )
//               );
//             }}
//           >
//             <PlusIcon />
//           </button>
//         </div>

//         <div className={styles.details}>
//           <div className={styles.devider}>
//             <div className={styles.left}>
//               <p>Current Plan</p>
//               <h4>{primaryOrg?.channelsLinkLimit ?? 0x0} Channels</h4>
//             </div>
//             <div className={styles.right}>
//               ${amountPerPacket * (primaryOrg?.channelsLinkLimit ?? 0x0)} /
//               {primaryOrg?.commitment === "MONTHLY" ? " month" : " year"}
//             </div>
//           </div>
//           <div className={styles.hr}></div>
//           <div className={styles.arrow}>
//             <ArrowDown />
//           </div>
//           <div className={styles.devider}>
//             <div className={styles.left}>
//               <p>New Plan</p>
//               <h4>{(primaryOrg?.channelsLinkLimit ?? 0x0) - slots} Channels</h4>
//             </div>
//             <div className={styles.right}>
//               $
//               {amountPerPacket * (primaryOrg?.channelsLinkLimit ?? 0x0) -
//                 amountPerPacket * slots}{" "}
//               /{primaryOrg?.commitment === "MONTHLY" ? " month" : " year"}
//             </div>
//           </div>
//         </div>

//         <button
//           className={styles.submit}
//           onClick={() => onSetupPlan()}
//           disabled={planLoading || slots === primaryOrg?.channelsLinkLimit}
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
//             "Downgrade"
//           )}
//         </button>
//         {/* <span>
//           This change will take effect immediately, and you will be chagred
//         </span> */}
//       </Modal>
//     </div>
//   );
// }

// export default RemoveExtraSlotsModal;
