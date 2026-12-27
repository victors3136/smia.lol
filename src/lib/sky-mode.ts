export type SkyMode = "day" | "night";

export const SKY_MODE_STORAGE_KEY = "posts-sky-mode";
const SKY_MODE_CHANGE_EVENT = "sky-mode-change";

export function getStoredSkyMode(): SkyMode {
  return window.localStorage.getItem(SKY_MODE_STORAGE_KEY) === "night" ? "night" : "day";
}

export function getDefaultSkyMode(): SkyMode {
  return "day";
}

export function applySkyMode(mode: SkyMode) {
  document.documentElement.dataset.sky = mode;
  document.documentElement.style.colorScheme = mode === "night" ? "dark" : "light";
}

export function subscribeToSkyMode(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SKY_MODE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SKY_MODE_CHANGE_EVENT, callback);
  };
}

export function saveSkyMode(mode: SkyMode) {
  window.localStorage.setItem(SKY_MODE_STORAGE_KEY, mode);
  window.dispatchEvent(new Event(SKY_MODE_CHANGE_EVENT));
}
