"use client";

import { useLayoutEffect } from "react";

const STORAGE_KEY = "posts-sky-mode";

export function SkyPreference() {
  useLayoutEffect(() => {
    const mode = window.localStorage.getItem(STORAGE_KEY) === "night" ? "night" : "day";
    document.documentElement.dataset.sky = mode;
    document.documentElement.style.colorScheme = mode === "night" ? "dark" : "light";
  }, []);

  return null;
}
