import styles from "./button.module.sass";
import React, { ButtonHTMLAttributes } from "react";
import cx from "classnames";

type ButtonTypes = {
  variant: "purple" | "grey" | "default" | "none";
  icon?: any;
  children?: React.ReactNode;
  className?: string;
  btnCustomSize?: (string | number)[];
  style?: any;
  noScale?: boolean;
  iconClassName?: string;
  iconCustomSize?: number[];
} & ButtonHTMLAttributes<HTMLButtonElement>;

const Button = ({
  variant,
  children,
  icon: Icon,
  btnCustomSize,
  iconCustomSize,
  style,
  className,
  noScale,
  iconClassName,
  ...props
}: ButtonTypes) => {
  return (
    <button
      style={
        btnCustomSize
          ? {
              height: btnCustomSize[0],
              width: btnCustomSize[1],
              padding: "0",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "7px",
              ...style,
            }
          : style ?? {}
      }
      className={cx(
        styles.theButton,
        styles[variant],
        noScale && styles.noScale,
        className
      )}
      {...props}
    >
      {Icon && (
        <Icon
          className={cx(iconClassName && iconClassName)}
          style={iconCustomSize ? { height: iconCustomSize[0] + "px" } : {}}
        />
      )}
      {children}
    </button>
  );
};

export default Button;
