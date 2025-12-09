import { useState } from "react";

interface Chip<T> {
    id: number;
    value: T;
    isRemoving?: boolean;
}

interface UseChipsProps<T> {
    maxChips?: number;
    validate?: (value: T) => boolean;
    onChange: (chips: T[]) => void;
    onBlur?: () => void;
    chipLabelExtractor: (chip: T) => string;
    initialChips?: Chip<T>[];
}

const useChips = <T,>({
    maxChips = Infinity,
    validate,
    onChange, 
    onBlur,
    initialChips = [],
}: UseChipsProps<T>) => {
    const [chips, setChips] = useState<Chip<T>[]>(initialChips);
    const [error, setError] = useState<string>("");

    const addChip = (value: T | string) => {
        if (chips.length >= maxChips) {
            setError(`You can only add up to ${maxChips} items.`);
            return;
        }

        const chipValue = typeof value === "string" ? (value.trim() as any) : value;

        if (!chipValue) return;

     
        const isDuplicate = chips.some((chip) => {
            const existingValue = chip.value;
            if (typeof existingValue === "string" && typeof chipValue === "string") {
                return existingValue.toLowerCase() === chipValue.toLowerCase();
            }
            if (
                typeof existingValue === "object" &&
                typeof chipValue === "object" &&
                existingValue !== null &&
                chipValue !== null &&
                "value" in existingValue &&
                "value" in chipValue
            ) {
                return (existingValue as any).value === (chipValue as any).value;
            }
            return false;
        });

        if (isDuplicate) {
            setError("Duplicate entries are not allowed.");
            return;
        }

       
        if (validate && !validate(chipValue as T)) {
            setError("Invalid format.");
            return;
        }

        const newChip: Chip<T> = {
            id: Date.now() + Math.random(),
            value: chipValue as T,
        };

        const newChips = [...chips, newChip];
        setChips(newChips);
        onChange(newChips.map((chip) => chip.value));
        if (chips.length === 0 && onBlur) {
            onBlur();
          }
        setError("");
    };

    const removeChip = (id: number) => {
        setChips((prevChips) =>
            prevChips.map((chip) =>
                chip.id === id ? { ...chip, isRemoving: true } : chip
            )
        );

         setTimeout(() => {
            setChips((prevChips) => {
                const updatedChips = prevChips.filter((chip) => chip.id !== id);
                onChange(updatedChips.map((chip) => chip.value));
                if (onBlur) {
                    onBlur();
                  }
                return updatedChips;
            });
        }, 300);  
    };

    return { chips, addChip, removeChip, error, setError };
};

export default useChips;
