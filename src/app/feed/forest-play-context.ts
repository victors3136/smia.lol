"use client";

import { createContext, useContext } from "react";

export type Point = { x: number; y: number };
export type PlayPhase = "idle" | "dragging" | "cooldown";
export type PlayState = { phase: PlayPhase };
export type ForestPlayContextValue = PlayState & {
  startDrag: () => void;
  finishDrag: () => void;
};

export const initialPlayState: PlayState = { phase: "idle" };
export const ForestPlayContext = createContext<ForestPlayContextValue | null>(null);

export function useForestPlay() {
  const context = useContext(ForestPlayContext);
  if (!context) throw new Error("Forest play components must be inside ForestPlayProvider.");
  return context;
}
