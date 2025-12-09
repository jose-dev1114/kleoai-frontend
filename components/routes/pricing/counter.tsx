import { FC } from "react";
import styles from "./pricing.module.scss";
import classNames from "classnames";
import PlusIcon from "@/icons/plus.svg";
import MinusIcon from "@/icons/minus.svg";

export const Counter: FC<{
  onChange: (index: number) => void;
  max: number;
  min: number;
  range: number;
}> = ({ onChange, range, max, min }) => {
  return (
    <div className={styles.counter}>
      <button
        className={styles.control}
        onClick={() => onChange(Math.max(min, range - 0x1))}
        disabled={range <= min}
      >
        <MinusIcon />
      </button>
      <span>{range}</span>
      <button
        className={styles.control}
        onClick={() => onChange(range + 0x1)}
        disabled={max === range}
      >
        <PlusIcon />
      </button>
    </div>
  );
};
