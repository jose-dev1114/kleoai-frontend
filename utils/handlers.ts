import { v4 as uuidv4 } from "uuid";

export const imageUrlToFile = async (imageUrl: string): Promise<File> => {
  const response = await fetch(imageUrl, {
    headers: {
      "ngrok-skip-browser-warning": "true"
    }
  });
  const blob = await response.blob();
  const fileType = blob.type.split("/").pop();
  const fileName = `${uuidv4()}.${fileType}`;
  const file = new File([blob], fileName, { type: blob.type });
  return file;
};
export const capitalizeString = (s?: string) =>
  (s && String(s[0]).toUpperCase() + String(s).slice(1).toLocaleLowerCase()) ||
  s;

export function formatNumber(
  num: number | string,
  addZeros: boolean = false
): string {
  let price = Number(String(num)).toLocaleString("en-US");
  if (addZeros) {
    price = price.includes(".") || Number(price) !== 0 ? price : `${price}.00`;
  }
  return price;
}
export const shortString = (str: string, length: number): string => {
  return str && str.length > length ? str.slice(0, length) + "..." : str;
};

export const parseJwt = (token: string): { exp: number } | null => {
  try {
    var base64Url = token.split(".")[1];
    var base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    var jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );

    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};
export function getFileType(file?: File | string): string {
  if (!file) return "--";
  const mimeType = file instanceof File ? file.type : file;
  if (mimeType === "NONE" || typeof mimeType !== "string") return "--";
  console.log(mimeType);
  const extension = mimeType.split("/")[1].toUpperCase();

  return extension;
}

export function formatFileSize(sizeInBytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = sizeInBytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  // Ensure minimum representation in MB
  if (unitIndex < 2) {
    // less than MB
    size = sizeInBytes / (1024 * 1024); // convert to MB
    unitIndex = 2; // set unit to MB
  }

  // If file size round shows 0.00 MBs, show ~0.01 MB instead
  if (unitIndex === 2 && size < 0.01) {
    size = 0.01;
  }

  return `${size === 0.01 ? "~" : ""}${size.toFixed(2)} ${units[unitIndex]}`;
}

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
