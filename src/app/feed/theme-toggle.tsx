"use client";

import { useEffect, useSyncExternalStore } from "react";

type SkyMode = "day" | "night";
const STORAGE_KEY = "posts-sky-mode";

function getSnapshot(): SkyMode {
  return window.localStorage.getItem(STORAGE_KEY) === "night" ? "night" : "day";
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("sky-mode-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("sky-mode-change", callback);
  };
}

function applyMode(mode: SkyMode) {
  document.documentElement.dataset.sky = mode;
  document.documentElement.style.colorScheme = mode === "night" ? "dark" : "light";
}

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribe, getSnapshot, (): SkyMode => "day");

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  function toggleMode() {
    const nextMode = mode === "day" ? "night" : "day";
    window.localStorage.setItem(STORAGE_KEY, nextMode);
    window.dispatchEvent(new Event("sky-mode-change"));
  }

  return (
    <button
      aria-label={`Switch to ${mode === "day" ? "night" : "day"} sky`}
      aria-pressed={mode === "night"}
      className="icon-button"
      onClick={toggleMode}
      type="button"
    >
      <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
        {mode === "day" ? (
          <>
            <circle cx="12" cy="12" r="3.8" fill="currentColor" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
          </>
        ) : (
          <path d="M20.2 15.1A8.8 8.8 0 0 1 8.9 3.8 8.9 8.9 0 1 0 20.2 15.1Z" fill="currentColor" />
        )}
      </svg>
    </button>
  );
}
