 
import React from "react";

export interface MultiChipInputProps<T> {
  placeholder?: string;
  name: string;
  value?: T[];
  onChange?: (value: T[]) => void;
  onBlur?: () => void;
  validate?: (value: T) => boolean;
  suggestions?: T[];
  label?: string;
  maxChips?: number;
  chipLabelExtractor?: (chip: T) => string;
  renderChip?: (value: T, remove: () => void) => React.ReactNode;
  styles?: {
    wrapper?: React.CSSProperties;
    label?: React.CSSProperties;
    container?: React.CSSProperties;
    chip?: React.CSSProperties;
    closeBtn?: React.CSSProperties;
    input?: React.CSSProperties;
    error?: React.CSSProperties;
    suggestionsList?: React.CSSProperties;
    suggestionItem?: React.CSSProperties;
    activeSuggestionItem?: React.CSSProperties;
  };
  error?: string;
}
