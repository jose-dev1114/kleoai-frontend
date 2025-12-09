import { toast } from "sonner";

export const toastError = (
  title: string,
  description: string = "Something went wrong",
  buttonText: string = "Dismiss",
  buttonCallback?: () => void
) => {
  toast(title, {
    position:
      localStorage.getItem("chatOpened") === "false"
        ? "bottom-right"
        : "bottom-center",
    description: description,
    actionButtonStyle: {
      borderRadius: "6px",
      background: "#EF4444",
      color: "#fff",
    },
    style: {
      color: "#EF4444",
      fontWeight: "500",
    },
    action: {
      label: buttonText,
      onClick: () => {
        buttonCallback && buttonCallback();
      },
    },
  });
};

export const toastWarning = (
  title: string,
  description: string = "Something went wrong",
  buttonText: string = "OK",
  buttonCallback?: () => void
) => {
  toast(title, {
    position:
      localStorage.getItem("chatOpened") === "false"
        ? "bottom-right"
        : "bottom-center",
    description: description,
    actionButtonStyle: {
      borderRadius: "6px",
      background: "#EAB308",
      color: "#fff",
    },
    style: {
      color: "#EAB308",
      fontWeight: "500",
    },
    action: {
      label: buttonText,
      onClick: () => {
        buttonCallback && buttonCallback();
      },
    },
  });
};

export const toastInfo = (
  title: string,
  description: string = "Something went wrong",
  buttonText: string = "OK",
  buttonCallback?: () => void
) => {
  toast(title, {
    position:
      localStorage.getItem("chatOpened") === "false"
        ? "bottom-right"
        : "bottom-center",
    description: description,
    actionButtonStyle: {
      borderRadius: "6px",
      background: "#000",
      color: "#fff",
    },
    style: {
      // color: "#EAB308",
      fontWeight: "500",
    },
    action: {
      label: buttonText,
      onClick: () => {
        buttonCallback && buttonCallback();
      },
    },
  });
};

export const simpleSuccessToast = (title: string) => {
  toast.success(title);
};

export const toastSuccess = (
  title: string,
  description: string = title,
  buttonText: string = "OK",
  buttonCallback?: () => void,
  id?: string
) => {
  toast(title, {
    id: id || undefined,
    position:
      localStorage.getItem("chatOpened") === "false"
        ? "bottom-right"
        : "bottom-center",
    description: description,
    actionButtonStyle: {
      borderRadius: "6px",
      background: "#22C55E",
      color: "#fff",
    },
    style: {
      color: "#22C55E",
      fontWeight: "500",
    },
    action: {
      label: buttonText,
      onClick: () => {
        buttonCallback && buttonCallback();
      },
    },
  });
};

export const toasters = {
  error: toastError,
  warning: toastWarning,
  info: toastInfo,
  success: toastSuccess,
};
