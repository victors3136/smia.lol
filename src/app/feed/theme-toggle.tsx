"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ButtonIcon, type ButtonIconName } from "@/lib/button-icon";
import {
  applySkyMode,
  getDefaultSkyMode,
  getNextSkyMode,
  getStoredSkyMode,
  saveSkyMode,
  type SkyMode,
  subscribeToSkyMode,
} from "@/lib/sky-mode";

const SKY_MODE_ICONS: Record<SkyMode, ButtonIconName> = {
  day: "sun",
  night: "moon",
  sunrise: "sunrise",
  sunset: "sunset",
};

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribeToSkyMode, getStoredSkyMode, getDefaultSkyMode);

  useEffect(() => {
    applySkyMode(mode);
  }, [mode]);

  const nextMode = getNextSkyMode(mode);

  return (
    <button
      aria-label={`Switch to ${nextMode} sky`}
      className="icon-button"
      onClick={() => saveSkyMode(nextMode)}
      title={`Current sky: ${mode}. Switch to ${nextMode}.`}
      type="button"
    >
      <ButtonIcon className="icon-button__icon" name={SKY_MODE_ICONS[mode]} />
    </button>
  );
}
