import styles from "@/components/routes/settings/settings.module.scss";
import CopyIcon from "@/icons/copy.svg";
import { FC, ReactNode } from "react";
import { toast } from "sonner";
import TitleShortcutIcon from "@/icons/title-shortcut.svg";

export const Shortcuts: FC<{
  path?: { label: string; path: string; Icon: ReactNode };
}> = ({ path }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className={styles.shortcuts}>
      <TitleShortcutIcon />
      <span className={styles.before}>Settings</span>
      {(path && (
        <span className={styles.current}>/ {path?.label ?? ""}</span>
      )) ||
        null}
    </div>
  );
};
