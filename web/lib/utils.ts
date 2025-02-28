import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TreeNode = {
  isFile: boolean;
  path: string;
  children?: { [key: string]: TreeNode };
};

export function createTree(paths: string[]): TreeNode {
  const root: TreeNode = { isFile: false, path: "", children: {} };

  paths.forEach((path) => {
    const parts = path.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const accumulatedPath = parts.slice(0, index + 1).join("/");

      if (!current.children) {
        current.children = {};
      }

      if (!current.children[part]) {
        current.children[part] = {
          isFile,
          path: accumulatedPath,
          ...(isFile ? {} : { children: {} }),
        };
      }

      current = current.children[part];
    });
  });

  return root;
}

export function formatFileSize(bytes: number, si = false) {
  let u,
    b = bytes;

  const t = si ? 1000 : 1024;
  ["", si ? "k" : "K", ..."MGTPEZY"].find(
    (x) => ((u = x), (b /= t), b ** 2 < 1),
  );

  return `${u ? (t * b).toFixed(1) : bytes} ${u}${si && u ? "" : ""}B`;
}

export function removeFilenameAndUserId(path: string) {
  const pathArr = path.split("/");
  pathArr.shift();
  pathArr.pop();
  const newPath = pathArr.join("/");

  return newPath + "/";
}

export function isValidJsonString(jsonString: string) {
  if (!(jsonString && typeof jsonString === "string")) {
    return false; // Ensure the input is a string
  }
  try {
    JSON.parse(jsonString);
    return true; // Parsing succeeded, so it's valid JSON
  } catch (error) {
    return false; // Parsing failed, so it's not valid JSON
  }
}

export const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    console.error("Failed to copy text: ", error);
  }
};

export const determineRows = (content: string) => {
  const contentLength = content.length;
  if (contentLength <= 50) return 1;
  if (contentLength <= 100) return 2;
  if (contentLength <= 150) return 3;
  if (contentLength <= 200) return 4;
  if (contentLength <= 250) return 5;
  if (contentLength <= 300) return 6;
  return 7;
};

export function getEmailAbbreviation(email: string): string {
  const localPart = email.split("@")[0];
  const cleanedPart = localPart.replace(/[^a-zA-Z0-9]/g, "");
  return cleanedPart.substring(0, 2);
}
