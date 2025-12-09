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

// function ExtraSlotsModal({
//   className,
//   onrequestclose,
//   ...props
// }: LogoutModalProps) {
//   const [slots, setSlots] = useState(1);
//   const { showExtraSlotsModal } = useModalStore((state) => state);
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
//         "ADDEXTRASLOTS",
//         "PAYMENT",
//         slots,
//         0x0,
//         false
//       );

//       setShowModal("showExtraSlotsModal", false);
//       setPlanLoading(false);
//     } catch (e) {
//       setPlanLoading(false);
//       toastError("Payment Error", handleErrorRequest(e));
//     }
//   };

//   const amountPerPacket =
//     (globalDetails?.amountPerChannel ?? 0x0) *
//     (primaryOrg?.commitment === "MONTHLY" ? 1 : 12);

//   const calculateProratedCharge = (
//     pricePerSlotPerMonth: number, // Price per slot per month ($10 for example)
//     billingPeriod: "month" | "year", // "month" or "year"
//     currentSlotCount: number, // How many slots user currently has
//     newSlotCount: number, // How many slots user wants
//     billingCycleEnd: string // Billing cycle end date (ISO format)
//   ): string => {
//     if (newSlotCount <= currentSlotCount) return "0.00"; // No charge if decreasing or same slots

//     // Convert monthly price to yearly if needed
//     const pricePerSlot =
//       billingPeriod === "year"
//         ? pricePerSlotPerMonth * 12
//         : pricePerSlotPerMonth;
//     const totalDays = billingPeriod === "year" ? 365 : 30; // Total days in the billing cycle

//     // Per-day cost for one slot
//     const pricePerDayPerSlot = pricePerSlot / totalDays;

//     // Calculate remaining days
//     const today = new Date();
//     const endDate = new Date(billingCycleEnd);
//     const daysLeft = Math.max(
//       0,
//       Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
//     ); // Avoid negative days

//     // Calculate extra slots
//     const extraSlots = newSlotCount - currentSlotCount;

//     // Calculate prorated cost
//     const proratedAmount = pricePerDayPerSlot * extraSlots * daysLeft;

//     return proratedAmount.toFixed(2); // Format as currency
//   };

//   return (
//     <div {...props}>
//       <Modal
//         isOpen={!!showExtraSlotsModal}
//         onRequestClose={closeModal}
//         contentLabel="Add Extra Slots"
//         className={styles.externalModal}
//         closeTimeoutMS={100}
//         overlayClassName={styles.overlayModal}
//       >
//         <button className={styles.closebutton} onClick={() => closeModal()}>
//           <CrossSvg />
//         </button>
//         <h4>Add a Channel?</h4>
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
//             disabled={slots >= 6 - (primaryOrg?.channelsLinkLimit ?? 0x1)}
//             onClick={() => {
//               setSlots(
//                 Math.min(
//                   slots + 0x1,
//                   6 - (primaryOrg?.channelsLinkLimit ?? 0x1)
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
//               <h4>{(primaryOrg?.channelsLinkLimit ?? 0x0) + slots} Channels</h4>
//             </div>
//             <div className={styles.right}>
//               $
//               {amountPerPacket * (primaryOrg?.channelsLinkLimit ?? 0x0) +
//                 amountPerPacket * slots}{" "}
//               /{primaryOrg?.commitment === "MONTHLY" ? " month" : " year"}
//             </div>
//           </div>
//         </div>

//         <div className={styles.feesinfo}>
//           <span>
//             You will be charged a prorated amount of $
//             {calculateProratedCharge(
//               primaryOrg?.commitment === "MONTHLY"
//                 ? globalDetails?.amountPerChannel ?? 0x0
//                 : (globalDetails?.amountPerChannel ?? 0x0) -
//                     (globalDetails?.discountInChannel ?? 0x0),
//               primaryOrg?.commitment === "MONTHLY" ? "month" : "year",
//               primaryOrg?.channelsLinkLimit ?? 0x0,
//               (primaryOrg?.channelsLinkLimit ?? 0x0) + slots,
//               primaryOrg?.nextBillingDate ?? ""
//             )}{" "}
//             immediately to cover the remainder of your{" "}
//             {primaryOrg?.commitment === "MONTHLY" ? "monthly" : "yearly"}{" "}
//             billing cycle.
//           </span>
//         </div>
//         <button
//           className={styles.submit}
//           onClick={() => onSetupPlan()}
//           disabled={planLoading}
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
//             "Pay now"
//           )}
//         </button>
//         <span>
//           This change will take effect immediately, and you will be chagred
//         </span>
//       </Modal>
//     </div>
//   );
// }

// export default ExtraSlotsModal;
