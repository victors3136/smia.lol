"use client";

import { useLayoutEffect } from "react";
import { applySkyMode, getStoredSkyMode } from "@/lib/sky-mode";

export function SkyPreference() {
  useLayoutEffect(() => {
    applySkyMode(getStoredSkyMode());
  }, []);

  return null;
}
