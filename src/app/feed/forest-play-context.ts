"use client";

import { createContext, useContext } from "react";

export type Point = { x: number; y: number };
export type PlayPhase = "idle" | "dragging" | "cooldown";
export type PlayState = {
  phase: PlayPhase;
  fish: Point | null;
  cat: Point | null;
};
export type ForestPlayContextValue = PlayState & {
  startDrag: (fish: Point, cat: Point) => void;
  moveDrag: (fish: Point, cat: Point) => void;
  finishDrag: () => void;
};

export const initialPlayState: PlayState = { phase: "idle", fish: null, cat: null };
export const ForestPlayContext = createContext<ForestPlayContextValue | null>(null);

export function useForestPlay() {
  const context = useContext(ForestPlayContext);
  if (!context) throw new Error("Forest play components must be inside ForestPlayProvider.");
  return context;
}
