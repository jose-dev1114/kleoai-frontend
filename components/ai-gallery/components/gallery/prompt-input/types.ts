
export interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onExpandChange?: (expanded: boolean) => void;
  disabled?: boolean;
}

export type AnimationState = "idle" | "expanding" | "collapsing";
