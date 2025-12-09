import React, { useState, useRef } from "react";
import styles from "./MultiChipInput.module.scss";
import { MultiChipInputProps } from "./types";
import XMarkIcon from "@/icons/x-mark.svg";

import useChips from "./useChips";
import useSuggestions from "./useSuggestions";
import useClickOutside from "./useClickOutside";
import useOverflow from "./useOverflow";

const MultiChipInput = <T extends unknown>({
  placeholder = "Add a tag and press Enter or Tab",
  name,
  value = [],
  onChange = () => {},
  onBlur,
  validate,
  suggestions = [],
  label,
  maxChips = Infinity,
  chipLabelExtractor = (chip: T) => {
    if (typeof chip === "string") return chip;
    if (typeof chip === "object" && chip !== null && "label" in chip) {
      return (chip as any).label;
    }
    return String(chip);
  },
  renderChip,
  styles: customStyles = {},
  error,
}: MultiChipInputProps<T>) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const initialChips: { id: number; value: T }[] = [...value].map((val) => ({
    id: Date.now() + Math.random(),
    value: val,
  }));

  const {
    chips,
    addChip,
    removeChip,
    error: localError,
    setError,
  } = useChips<T>({
    maxChips,
    validate,
    onChange,
    onBlur,
    chipLabelExtractor,
    initialChips,
  });

  const [input, setInput] = useState("");

  const {
    filteredSuggestions,
    showSuggestions,
    activeSuggestion,
    setActiveSuggestion,
    setShowSuggestions,
  } = useSuggestions<T>({
    input,
    suggestions,
    chips: chips.map((chip) => chip.value),
    chipLabelExtractor,
  });

  useClickOutside(wrapperRef, () => {
    setShowSuggestions(false);
    handleAddChip();
  });

  const isOverflowing = useOverflow(containerRef);

  const handleAddChip = () => {
    if (chips.length >= maxChips) {
      return;
    }
    if (input.trim() !== "") {
      addChip(input.trim());
      setInput("");
      setActiveSuggestion(0);
    }
    if (onBlur) {
      onBlur();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "Tab") {
      if (input.trim() !== "") {
        e.preventDefault();
        if (showSuggestions && filteredSuggestions.length > 0) {
          addChip(filteredSuggestions[activeSuggestion]);
        } else {
          addChip(input.trim());
        }
        setInput("");
        setShowSuggestions(false);
        setActiveSuggestion(0);
      }
    } else if (e.key === "Backspace" && !input) {
      if (chips.length > 0) {
        removeChip(chips[chips.length - 1].id);
      }
    } else if (e.key === "ArrowDown" && showSuggestions) {
      e.preventDefault();
      if (activeSuggestion < filteredSuggestions.length - 1) {
        setActiveSuggestion(activeSuggestion + 1);
      }
    } else if (e.key === "ArrowUp" && showSuggestions) {
      e.preventDefault();
      if (activeSuggestion > 0) {
        setActiveSuggestion(activeSuggestion - 1);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (chips.length >= maxChips) {
      return;
    }
    const value = e.target.value;
    setInput(value);
    setError("");
    if (onChange) {
      onChange(chips.map((chip) => chip.value));
    }
  };

  const handleSuggestionClick = (suggestion: T) => {
    addChip(suggestion);
    setShowSuggestions(false);
    setActiveSuggestion(0);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div
      className={styles.wrapper}
      style={customStyles.wrapper}
      ref={wrapperRef}
    >
      {label && (
        <label className={styles.label} style={customStyles.label}>
          {label}
        </label>
      )}
      <div
        className={`${styles.container} ${
          isOverflowing ? styles.overflowing : ""
        }`}
        style={customStyles.container}
        onClick={() => inputRef.current?.focus()}
        ref={containerRef}
      >
        <div className={styles.chipsContainer}>
          {chips.map((chip) => (
            <div
              className={`${styles.chip} ${
                chip.isRemoving ? styles.removing : ""
              }`}
              key={chip.id}
              style={customStyles.chip}
            >
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => removeChip(chip.id)}
                aria-label={`Remove ${
                  typeof chip.value === "string"
                    ? chip.value
                    : chipLabelExtractor(chip.value)
                }`}
                style={customStyles.closeBtn}
              >
                <XMarkIcon />
              </button>
              {renderChip ? (
                renderChip(chip.value, () => removeChip(chip.id))
              ) : (
                <span>{chipLabelExtractor(chip.value)}</span>
              )}
            </div>
          ))}
          <input
            ref={inputRef}
            type="text"
            value={input}
            name={name}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Multi-chip input"
            aria-autocomplete="list"
            aria-controls={`${name}-suggestions`}
            aria-activedescendant={
              showSuggestions
                ? `${name}-suggestion-${activeSuggestion}`
                : undefined
            }
            aria-haspopup="listbox"
            className={`${styles.input}`}
            style={customStyles.input}
            onBlur={handleAddChip}
          />
          {input && <div className={styles.tabBadge}> TAB</div>}
        </div>
      </div>
      {/* {(error || localError) && (
        <div className={styles.errorMessage} style={customStyles.error}>
          {error || localError}
        </div>
      )} */}
      {showSuggestions && (
        <ul
          id={`${name}-suggestions`}
          className={styles.suggestionsList}
          style={customStyles.suggestionsList}
          role="listbox"
        >
          {filteredSuggestions.map((suggestion, index) => (
            <li
              id={`${name}-suggestion-${index}`}
              key={index}
              className={`${styles.suggestionItem} ${
                index === activeSuggestion ? styles.activeSuggestionItem : ""
              }`}
              onClick={() => handleSuggestionClick(suggestion)}
              style={{
                ...customStyles.suggestionItem,
                ...(index === activeSuggestion
                  ? customStyles.activeSuggestionItem
                  : {}),
              }}
              role="option"
              aria-selected={index === activeSuggestion}
            >
              {chipLabelExtractor(suggestion)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MultiChipInput;
