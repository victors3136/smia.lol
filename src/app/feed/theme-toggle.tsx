"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  applySkyMode,
  getDefaultSkyMode,
  getStoredSkyMode,
  saveSkyMode,
  subscribeToSkyMode,
} from "@/lib/sky-mode";

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribeToSkyMode, getStoredSkyMode, getDefaultSkyMode);

  useEffect(() => {
    applySkyMode(mode);
  }, [mode]);

  function toggleMode() {
    saveSkyMode(mode === "day" ? "night" : "day");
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
