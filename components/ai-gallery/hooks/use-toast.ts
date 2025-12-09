
// This file is kept for compatibility but now just re-exports sonner toast
import { toast } from "sonner";

export const useToast = () => {
  return {
    toast,
    // For backward compatibility
    toasts: [],
    dismiss: () => {}
  };
};

export { toast };
