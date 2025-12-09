import { FC, useEffect, useState, KeyboardEventHandler } from "react";
import classNames from "classnames";
import styles from "@/components/routes/tags/tags.module.scss";
import CrossSvg from "@/icons/cross.svg";
import { LottieSvg } from "@/components/lottie/lottie";
import LottieLoadingJson from "@/lottie/loading-lottie.json";

interface TagModalProps {
  mode: "create" | "edit";
  visible: boolean;
  onClose: () => void;
  onSubmit: (name: string, color: string) => void;
  defaultName?: string;
  defaultColor?: string;
  loading: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
}
export const allowedColors = [
  "#7C3AED",
  "#C026D3",
  "#DB2777",
  "#F43F5E",
  "#EA580C",
  "#F59E0B",
  "#EAB308",
  "#22C55E",
  "#06B6D4",
  "#374151",
  "#C4B5FD",
  "#F0ABFC",
  "#F9A8D4",
  "#FDA4AF",
  "#FDBA74",
  "#FDE68A",
  "#FEF08A",
  "#BBF7D0",
  "#A5F3FC",
  "#D1D5DB",
];
const TagModal: FC<TagModalProps> = ({
  mode,
  visible,
  onClose,
  onSubmit,
  defaultName = "",
  defaultColor = "#7C3AED",
  loading,
  onKeyDown,
}) => {
  const [name, setName] = useState(defaultName);
  const [color, setColor] = useState(defaultColor);

  useEffect(() => {
    if (visible) {
      setName(defaultName);
      setColor(defaultColor);
    }
  }, [visible, defaultName, defaultColor]);

  if (!visible) return null;

  return (
    <div
      className={styles.overlayModal}
      style={{ zIndex: 99999, position: "fixed" }}
    >
      <div className={styles.tagmodal}>
        <div className={styles.divider}>
          <h5>{mode === "create" ? "New Tag" : "Edit Tag"}</h5>
          <button className={styles.closebutton} onClick={onClose}>
            <CrossSvg />
          </button>
        </div>
        <input
          type="text"
          placeholder="Tag name"
          autoFocus
          maxLength={38}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className={styles.colors}>
          {allowedColors.map((c, i) => (
            <div
              key={i}
              className={classNames(styles.color, c === color && styles.active)}
              style={{ background: c }}
              onClick={() => !loading && setColor(c)}
            />
          ))}
        </div>
        <button
          className={styles.submit}
          disabled={
            loading ||
            !name.length ||
            name.length > 38 ||
            (mode === "edit" && name === defaultName && color === defaultColor)
          }
          onClick={() => onSubmit(name, color)}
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
          ) : mode === "create" ? (
            "Create Tag"
          ) : (
            "Update Tag"
          )}
        </button>
      </div>
    </div>
  );
};

export default TagModal;
