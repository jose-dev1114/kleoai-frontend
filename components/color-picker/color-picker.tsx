// ColorPicker.tsx

import React, { useState, useEffect, useRef } from "react";
import classNames from "classnames";
import styles from "./color-picker.module.scss";

interface ColorPickerProps {
  colors?: string[];

  selectedColor?: string | null;

  onColorSelect?: (color: string) => void;

  className?: string;

  buttonClassName?: string;

  colorsClassName?: string;

  buttonStyle?: React.CSSProperties;

  colorsStyle?: React.CSSProperties;

  defaultIsOpen?: boolean;

  ariaLabel?: string;
}

const defaultAllowedColors: string[] = [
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

const ColorPicker: React.FC<ColorPickerProps> = ({
  colors = defaultAllowedColors,
  selectedColor: controlledSelectedColor = null,
  onColorSelect,
  className,
  buttonClassName,
  colorsClassName,
  buttonStyle,
  colorsStyle,
  defaultIsOpen = false,
  ariaLabel = "Color Picker",
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(defaultIsOpen);
  const [internalSelectedColor, setInternalSelectedColor] = useState<
    string | null
  >(controlledSelectedColor);
  const pickerRef = useRef<HTMLDivElement>(null);

  const isControlled =
    controlledSelectedColor !== null && onColorSelect !== undefined;

  useEffect(() => {
    if (isControlled) {
      setInternalSelectedColor(controlledSelectedColor);
    }
  }, [controlledSelectedColor, isControlled]);

  const togglePicker = () => {
    setIsOpen((prev) => !prev);
  };

  const handleColorSelect = (color: string) => {
    if (isControlled) {
      onColorSelect && onColorSelect(color);
    } else {
      setInternalSelectedColor(color);
    }
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const currentColor = isControlled
    ? controlledSelectedColor
    : internalSelectedColor;

  return (
    <div
      className={classNames(styles.colorPickerContainer, className)}
      ref={pickerRef}
    >
      <button
        type="button"
        className={classNames(styles.pickerButton, buttonClassName)}
        onClick={togglePicker}
        style={{
          background: currentColor
            ? currentColor
            : "var(--Greys-grey-300, #D1D5DB)",
          ...buttonStyle,
        }}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        {currentColor ? (
          <span
            className={styles.selectedColor}
            style={{
              background: currentColor,
            }}
          ></span>
        ) : (
          <span className={styles.placeholder}></span>
        )}
      </button>

      {isOpen && (
        <div
          className={classNames(styles.colors, colorsClassName)}
          style={colorsStyle}
          role="listbox"
          aria-label="Color options"
        >
          {colors.map((color: string, index: number) => (
            <button
              key={index}
              type="button"
              className={classNames(
                styles.color,
                color === currentColor && styles.active
              )}
              onClick={() => handleColorSelect(color)}
              style={{ background: color }}
              role="option"
              aria-selected={color === currentColor}
            >
              <span className="sr-only">{color}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ColorPicker;
