import React, { ChangeEvent } from "react";
import classNames from "classnames";
import styles from "./input.module.sass";

interface InputWithErrorProps {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean;
  className?: string;
  checkValidity?: (s: string) => void;
}

const InputWithError: React.FC<InputWithErrorProps> = ({
  value,
  onChange,
  placeholder = "Enter text here",
  errorMessage = "",
  disabled = false,
  className = "",
  checkValidity = (s: string) => {},
}) => {
  return (
    <div className={classNames(styles.inputContainer, className)}>
      <input
        value={value}
        onChange={onChange}
        disabled={disabled}
        onBlur={() => checkValidity(value)}
        placeholder={placeholder}
        className={classNames(styles.simpleInput, {
          [styles.inputError]: !!errorMessage,
        })}
      />
      {errorMessage && (
        <span className={styles.errorMessage}>{errorMessage}</span>
      )}
    </div>
  );
};

export default InputWithError;
