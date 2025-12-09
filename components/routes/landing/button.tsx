import { FC, HTMLAttributes } from "react";
import styles from "./landing.module.scss";
import classNames from "classnames";

export const LandingButton: FC<HTMLAttributes<HTMLButtonElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <button
      {...props}
      className={classNames(styles.gradientbutton, className ?? null)}
    >
      {children}
    </button>
  );
};
