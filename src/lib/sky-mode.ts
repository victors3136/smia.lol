export const SKY_MODES = ["day", "night", "sunrise", "sunset"] as const;
export type SkyMode = typeof SKY_MODES[number];

export const SKY_MODE_STORAGE_KEY = "posts-sky-mode";
const SKY_MODE_CHANGE_EVENT = "sky-mode-change";
const DEFAULT_SKY_MODE: SkyMode = "day";

export function getStoredSkyMode(): SkyMode {
  const storedMode = window.localStorage.getItem(SKY_MODE_STORAGE_KEY);
  return SKY_MODES.find((mode) => mode === storedMode) ?? DEFAULT_SKY_MODE;
}

export function getDefaultSkyMode(): SkyMode {
  return DEFAULT_SKY_MODE;
}

export function getNextSkyMode(mode: SkyMode): SkyMode {
  const currentIndex = SKY_MODES.indexOf(mode);
  return SKY_MODES[(currentIndex + 1) % SKY_MODES.length];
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
