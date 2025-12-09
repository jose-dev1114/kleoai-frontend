import React, { TextareaHTMLAttributes, useState, useEffect } from "react";
import styles from "./text-area.module.scss";
import classNames from "classnames";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  name?: string;
  disabled?: boolean;
  minLength?: number;
  showCharCount?: boolean;
}

const TextArea: React.FC<TextAreaProps> = ({
  value,
  onChange,
  placeholder = "",
  name,
  disabled = false,
  className = "",
  style = {},
  minLength,
  showCharCount = false,
  ...other
}) => {
  const [isBelowMinLength, setIsBelowMinLength] = useState(false);

  useEffect(() => {
    if (minLength && value.length < minLength) {
      setIsBelowMinLength(true);
    } else {
      setIsBelowMinLength(false);
    }
  }, [value, minLength]);

  return (
    <div className={styles.textAreaWrapper}>
      <textarea
        className={classNames(
          styles.textArea, 
          className,
          isBelowMinLength && minLength ? styles.belowMinLength : ""
        )}
        style={style}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        name={name}
        disabled={disabled}
        {...other}
      />
      {(minLength || showCharCount) && (
        <div className={styles.charCountWrapper}>
          {minLength && (
            <span className={classNames(
              styles.minLengthIndicator,
              isBelowMinLength ? styles.belowMin : styles.metMin
            )}>
              {value.length < minLength ? 
                `${value.length}/${minLength} characters minimum` : 
                "Minimum length met ✓"}
            </span>
          )}
          {showCharCount && !minLength && (
            <span className={styles.charCount}>{value.length}</span>
          )}
          {other.maxLength && (
            <span className={styles.maxLength}>{value.length}/{other.maxLength}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default TextArea;
