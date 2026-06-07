import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIndianTime(dateInput: string | Date | number) {
  if (!dateInput) return "";
  let date: Date;
  if (typeof dateInput === "string") {
    // Check if it's stored in SQLite standard format: YYYY-MM-DD HH:MM:SS
    // which has no T or Z, so JS engines parse it as local time.
    if (!dateInput.includes("T") && !dateInput.includes("Z") && dateInput.includes(" ")) {
      // Convert "YYYY-MM-DD HH:MM:SS" to "YYYY-MM-DDTHH:MM:SSZ" (which is UTC)
      date = new Date(dateInput.replace(" ", "T") + "Z");
    } else if (!dateInput.includes("T") && !dateInput.includes("Z")) {
      // Just append Z to be treated as UTC
      date = new Date(dateInput + "Z");
    } else {
      date = new Date(dateInput);
    }
  } else {
    date = new Date(dateInput);
  }

  if (isNaN(date.getTime())) {
    date = new Date(dateInput);
  }
  if (isNaN(date.getTime())) {
    return String(dateInput);
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: true,
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

import { BACKEND_URL } from "../config";

export function getApiBaseUrl() {
  // 1. Check if BACKEND_URL is set in src/config.ts
  if (BACKEND_URL && BACKEND_URL.trim() !== "") {
    return BACKEND_URL;
  }
  // 2. Check if VITE_API_URL environment variable is set
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && envUrl.trim() !== "") {
    return envUrl;
  }
  // 3. Fallback to local network hostname
  return `http://${window.location.hostname}:5000`;
}
