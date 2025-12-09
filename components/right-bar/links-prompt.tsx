import { useRef, useState } from "react";
import styles from "./right-bar.module.sass";
import Button from "../button/button";
import SendIcon from "@/icons/send.svg";
import CloseIcon from "@/icons/close.svg";
import { Skeleton } from "../ui/skeleton";
import EnterIcon from "@/icons/enter-icon.svg";
import { Loader2 } from "lucide-react";
export type LinkType = {
  link: string;
  favicon: string;
  title: string;
  loading: boolean;
};
type Props = {
  ChatControls: React.ReactNode;
  links: LinkType[];
  handleAddLink: (link: string) => Promise<void>;
  handleRemoveLink: (link: string) => void;
  handleSubmitUrls: () => Promise<void>;
  disableSendBtn?: boolean;
};
const LinksPrompt = ({
  links,
  handleAddLink,
  handleRemoveLink,
  ChatControls,
  handleSubmitUrls,
  disableSendBtn,
}: Props) => {
  const [value, setValue] = useState("");
  return (
    <div className={styles.linksPrompt}>
      <div
        onInput={(e) => setValue(e.currentTarget.innerText)}
        onKeyDown={async (e) => {
          if (e.key === "Enter") {
            setValue("");
            await handleAddLink(value);
          }
        }}
        className={styles.linksContainer}
      >
        {links.map(({ link, favicon, title, loading }) => (
          <div key={link} className={styles.eachLink}>
            {loading ? (
              <>
                <div
                  style={{
                    width: "160px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  className={styles.loadingContainer}
                >
                  <Loader2
                    style={{ stroke: "#9CA3AF", scale: "0.75" }}
                    className="animate-spin"
                  />
                </div>
              </>
            ) : (
              <>
                <img alt="favicon" src={favicon} />
                <p>{title}</p>
                <CloseIcon
                  onClick={() => handleRemoveLink(link)}
                  className={styles.closeIcon}
                />
              </>
            )}
          </div>
        ))}
        <div className={styles.invisibleInputContainer}>
          <input
            className={styles.invisibleInput}
            placeholder="Enter your URLs to create posts"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <Button className={styles.enterBtn} variant="none">
            ENTER
          </Button>
        </div>
      </div>
      <div className={styles.controlsContainer}>
        {ChatControls}
        <div className={styles.rightPart}>
          {value.length > 1 && (
            <EnterIcon
              style={{ cursor: "pointer" }}
              onClick={() => {
                setValue("");
                handleAddLink(value);
              }}
            />
          )}
          <Button
            className={styles.sendBtn}
            variant="none"
            iconCustomSize={[10.18, 10.18]}
            btnCustomSize={[32, 32]}
            icon={SendIcon}
            disabled={
              !links.length ||
              links.some((link) => link.loading) ||
              disableSendBtn
            }
            onClick={handleSubmitUrls}
            // onFocus={() => setIsFocused(true)}
          ></Button>
        </div>
      </div>
    </div>
  );
};

export default LinksPrompt;
