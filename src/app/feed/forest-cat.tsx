"use client";

import Image from "next/image";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { useForestPlay } from "@/app/feed/forest-play-context";

const CAT_MIN_X_PERCENT = 7;
const CAT_MAX_X_PERCENT = 93;
const CAT_MIN_Y_PERCENT = 4;
const CAT_MAX_Y_PERCENT = 88;

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function isActivationKey(key: string) {
  return key === "Enter" || key === " ";
}

export function ForestCat() {
  const catRef = useRef<HTMLButtonElement>(null);
  const [isHappy, setIsHappy] = useState(false);
  const { phase } = useForestPlay();
  const isSuppressed = phase !== "idle";
  const isShowingHappy = isHappy && !isSuppressed;

  useEffect(() => {
    const cat = catRef.current;
    if (!cat) return;

    cat.style.setProperty("--cat-x", `${randomBetween(CAT_MIN_X_PERCENT, CAT_MAX_X_PERCENT)}%`);
    cat.style.setProperty("--cat-y", `${randomBetween(CAT_MIN_Y_PERCENT, CAT_MAX_Y_PERCENT)}%`);
  }, []);

  function showSmile() {
    setIsHappy(true);
  }

  function showFrown() {
    setIsHappy(false);
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    showSmile();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (isActivationKey(event.key)) {
      showSmile();
    }
  }

  function handleKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (isActivationKey(event.key)) {
      showFrown();
    }
  }

  return (
    <button
      aria-label={isShowingHappy ? "Happy cat. Release to hide the smile." : "Grumpy cat. Press and hold to make it smile."}
      aria-pressed={isShowingHappy}
      className={`forest-cat${isShowingHappy ? " forest-cat--happy" : ""}${isSuppressed ? " forest-cat--suppressed" : ""}`}
      onBlur={showFrown}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onPointerCancel={showFrown}
      onPointerDown={handlePointerDown}
      onPointerUp={showFrown}
      ref={catRef}
      type="button"
      tabIndex={0}
    >
      <Image
        alt=""
        aria-hidden="true"
        className="forest-cat__sprite forest-cat__sprite--frown"
        draggable={false}
        height={32}
        src="/cat-frown.svg"
        width={32}
      />
      <Image
        alt=""
        aria-hidden="true"
        className="forest-cat__sprite forest-cat__sprite--smile"
        draggable={false}
        height={32}
        src="/cat-smile.svg"
        width={32}
      />
    </button>
  );
}
