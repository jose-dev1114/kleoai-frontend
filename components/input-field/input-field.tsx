import React, { InputHTMLAttributes } from "react";
import styles from "./input-field.module.scss";
import classNames from "classnames";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
}

const InputField: React.FC<InputFieldProps> = ({
  value,
  onChange,
  placeholder = "",
  type = "text",
  name,
  disabled = false,
  className = "",
  style = {},
  ...other
}) => {
  return (
    <input
      className={classNames(styles.inputField, className)}
      style={style}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      name={name}
      disabled={disabled}
      {...other}
    />
  );
};

export default InputField;
