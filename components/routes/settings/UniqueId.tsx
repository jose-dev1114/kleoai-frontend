import styles from "@/components/routes/settings/settings.module.scss";
import CopyIcon from "@/icons/copy.svg";
import { FC } from "react";
import { toast } from "sonner";
import { useUserStore } from "../../../store";

export const UniqueIdWrap: FC<{ label: string; id?: string }> = ({
  label,
  id,
}) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className={styles.wrapper}>
      <h3>Unique {label} ID</h3>
      <p>Your Kleo unique {label.toLocaleLowerCase()} ID</p>

      <div className={styles.inputForm}>
        <input
          type="text"
          placeholder={`Unique ${label.toLocaleLowerCase()} ID`}
          readOnly
          defaultValue={id ?? "--"}
        />
        <CopyIcon onClick={() => copyToClipboard(id ?? "")} />
      </div>

      <div className={styles.bottomBar}>
        <span>
          Unique ID of your{" "}
          {label === "User" ? "profile" : label.toLocaleLowerCase()} on Kleo.
        </span>
      </div>
    </div>
  );
};
