import { FC } from "react";
import styles from "./pricing.module.scss";
import classNames from "classnames";

export const Switcher: FC<{
  options: string[];
  onSelect: (index: number) => void;
  selectedIndex: number;
}> = ({ options, onSelect, selectedIndex }) => {
  return (
    <div
      className={styles.switchtoggle}
      style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
    >
      {options.map((option, i) => (
        <div
          className={classNames(
            styles.option,
            i === selectedIndex && styles.active
          )}
          key={i}
          onClick={() => onSelect(i)}
        >
          {option}
        </div>
      ))}
    </div>
  );
};
