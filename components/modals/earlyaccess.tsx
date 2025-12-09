import cx from "classnames";
import { useRouter } from "next/router";
import { useMemo, useRef } from "react";
import toast from "react-hot-toast";
import Modal from "react-modal";
import { useModalStore, useUserStore } from "../../store";
import styles from "./modals.module.sass";
import stylesm from "../../components/routes/landing/landing.module.scss";
import Button from "../button/button";
import { getGapWidth } from "@/utils/gap-width";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import classNames from "classnames";
import { LandingButton } from "../routes/landing/button";

Modal.setAppElement("#__next");
type LogoutModalProps = {
  classNameP?: string;
  classNamePA?: string;
} & React.HTMLAttributes<HTMLElement>;

const industryOptions = [
  { label: "🛍️ Retail & eCommerce", value: "retail_ecommerce" },
  { label: "💻 Software", value: "software" },
  { label: "📈 Agency", value: "agency" },
  { label: "🎓 Education & Nonprofit", value: "education_nonprofit" },
  { label: "🏬 Local Small Business", value: "local_small_business" },
  { label: "🌀 Other", value: "other" },
];

function EarlyAccessModal({
  classNameP,
  className,
  classNamePA,
}: LogoutModalProps) {
  const showEarlyAccessModal = useModalStore(
    (state) => state.showEarlyAccessModal
  );
  const setShowModal = useModalStore((state) => state.setShowModal);
  const gap = useMemo(() => getGapWidth("margin"), ["margin"]);
  const emailref = useRef<HTMLInputElement>(null);

  function closeModal() {
    setShowModal("showEarlyAccessModal", false);
    document.body.style.overflow = "initial";
    document.body.style.paddingRight = "0px";
  }
  return (
    <Modal
      isOpen={!!showEarlyAccessModal}
      onRequestClose={closeModal}
      portalClassName={classNames(
        classNameP,
        !!showEarlyAccessModal && classNamePA
      )}
      contentLabel="CreateOrg modal"
      className={cx(styles.defaultM, styles.noSizes, className)}
      closeTimeoutMS={50}
    >
      <img src="/imgs/logo-only.png" alt="" />
      <h3>Kleo is in closed beta</h3>
      <p>
        Request access to.. Request access to.. Request access to.. Request
        access to.. Request access to..{" "}
      </p>

      <div className={stylesm.inputForm}>
        <h5>Enter your email address</h5>
        <Input
          type="email"
          placeholder="john@doe.com"
          maxLength={64}
          ref={emailref}
          onChange={(e) => {
            emailref.current && (emailref.current.value = e.target.value);
          }}
          onBlur={(e) => {
            if (emailref.current) {
              if (e.target.value.length) {
                emailref.current.style.border = "1px solid #3a3a3a";
              }
            }
          }}
        />
      </div>

      <div className={stylesm.inputForm}>
        <h5>Specify your industry</h5>
        <Select
          //   value={workspaceDetails.industry ?? ""}
          onValueChange={(vl) => {
            // setWorkspaceDetails({
            //   ...workspaceDetails,
            //   industry: vl,
            // })
          }}
        >
          <SelectTrigger
            className={classNames("w-[180px]", stylesm.selectText)}
          >
            <SelectValue placeholder="Select option" />
          </SelectTrigger>
          <SelectContent className={stylesm.selectItems}>
            {industryOptions.map((size, i) => (
              <SelectItem
                value={size.value}
                className={stylesm.selectItem}
                key={i}
              >
                {size.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={stylesm.inputForm}>
        <h5>Which social channels do you plan to connect?</h5>
        <Select
          //   value={workspaceDetails.industry ?? ""}
          onValueChange={(vl) => {
            // setWorkspaceDetails({
            //   ...workspaceDetails,
            //   industry: vl,
            // })
          }}
        >
          <SelectTrigger
            className={classNames("w-[180px]", stylesm.selectText)}
          >
            <SelectValue placeholder="Select option" />
          </SelectTrigger>
          <SelectContent className={stylesm.selectItems}>
            {industryOptions.map((size, i) => (
              <SelectItem
                value={size.value}
                className={stylesm.selectItem}
                key={i}
              >
                {size.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={stylesm.inputForm}>
        <h5>How many will be a part of your organization?</h5>
        <Select
          //   value={workspaceDetails.industry ?? ""}
          onValueChange={(vl) => {
            // setWorkspaceDetails({
            //   ...workspaceDetails,
            //   industry: vl,
            // })
          }}
        >
          <SelectTrigger
            className={classNames("w-[180px]", stylesm.selectText)}
          >
            <SelectValue placeholder="Select option" />
          </SelectTrigger>
          <SelectContent className={stylesm.selectItems}>
            {industryOptions.map((size, i) => (
              <SelectItem
                value={size.value}
                className={stylesm.selectItem}
                key={i}
              >
                {size.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <LandingButton className={stylesm.submit}>
        Request early access
      </LandingButton>
    </Modal>
  );
}

export default EarlyAccessModal;
