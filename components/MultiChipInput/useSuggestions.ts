 

import { useState, useEffect, useRef } from "react";

interface UseSuggestionsProps<T> {
  input: string;
  suggestions: T[];
  chips: T[];
  chipLabelExtractor: (chip: T) => string;
}

const useSuggestions = <T,>({
  input,
  suggestions,
  chips,
  chipLabelExtractor,
}: UseSuggestionsProps<T>) => {
  const [filteredSuggestions, setFilteredSuggestions] = useState<T[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(0);

  const debounceTimeout = useRef<number | undefined>(undefined);

  useEffect(() => {
    // Clear the previous timeout if input changes before debounce delay
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Set a new timeout to handle the debounce
    debounceTimeout.current = window.setTimeout(() => {
      if (input && suggestions.length > 0) {
        const lowerCaseInput = input.toLowerCase();
        const filtered = suggestions.filter((suggestion) => {
          const label = chipLabelExtractor(suggestion).toLowerCase();
          const isNotAlreadyChip = !chips.some(
            (chip) => chipLabelExtractor(chip).toLowerCase() === label
          );
          return label.includes(lowerCaseInput) && isNotAlreadyChip;
        });

        setFilteredSuggestions(filtered);
        setShowSuggestions(filtered.length > 0);
        setActiveSuggestion(0);
      } else {
        setShowSuggestions(false);
      }
    }, 300); // 300ms debounce delay

    // Cleanup function to clear the timeout when the component unmounts or before the next effect runs
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [input, suggestions, chips, chipLabelExtractor]);

  return {
    filteredSuggestions,
    showSuggestions,
    activeSuggestion,
    setActiveSuggestion,
    setShowSuggestions,
  };
};

export default useSuggestions;
