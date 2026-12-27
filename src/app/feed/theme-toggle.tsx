"use client";

import { useEffect, useSyncExternalStore } from "react";
import { DayIcon, NightIcon, SunriseIcon, SunsetIcon } from "@/app/feed/theme-icons";
import {
  applySkyMode,
  getDefaultSkyMode,
  getNextSkyMode,
  getStoredSkyMode,
  saveSkyMode,
  subscribeToSkyMode,
} from "@/lib/sky-mode";

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribeToSkyMode, getStoredSkyMode, getDefaultSkyMode);

  useEffect(() => {
    applySkyMode(mode);
  }, [mode]);

  function cycleMode() {
    saveSkyMode(getNextSkyMode(mode));
  }

  const nextMode = getNextSkyMode(mode);

  return (
    <button
      aria-label={`Switch to ${nextMode} sky`}
      className="icon-button"
      onClick={cycleMode}
      title={`Current sky: ${mode}. Switch to ${nextMode}.`}
      type="button"
    >
      {mode === "day" && <DayIcon />}
      {mode === "night" && <NightIcon />}
      {mode === "sunrise" && <SunriseIcon />}
      {mode === "sunset" && <SunsetIcon />}
    </button>
  );
}
