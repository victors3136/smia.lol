"use client";

import { createContext, useContext } from "react";

export type PlayPhase = "idle" | "dragging" | "cooldown";
type ForestPlayContextValue = {
  phase: PlayPhase;
  startDrag: () => void;
  finishDrag: () => void;
};

export const ForestPlayContext = createContext<ForestPlayContextValue | null>(null);

export function useForestPlay() {
  const context = useContext(ForestPlayContext);
  if (!context) throw new Error("Forest play components must be inside ForestPlayProvider.");
  return context;
}
