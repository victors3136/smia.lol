"use client";

import Image from "next/image";
import {
  type AnimationEvent as ReactAnimationEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useForestPlay } from "@/app/feed/forest-play-context";
import { collectVisibleMotionTargets, rustleTargetsAlongPath, type MotionPoint } from "@/app/feed/forest-motion";

const CAT_MIN_X_PERCENT = 7;
const CAT_MAX_X_PERCENT = 93;
const CAT_MIN_Y_PERCENT = 4;
const CAT_MAX_Y_PERCENT = 88;
const MIN_POSITION_CHANGE_PERCENT = 24;
const MAX_POSITION_ATTEMPTS = 8;
const CAT_BUSH_RUSTLE = { padding: 28, duration: 700, angle: 1.1 };

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function getCenter(element: HTMLElement): MotionPoint {
  const bounds = element.getBoundingClientRect();
  return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
}

function randomizeCatPosition(cat: HTMLButtonElement) {
  const previousPosition = getCenter(cat);
  const previousX = Number.parseFloat(cat.style.getPropertyValue("--cat-x"));
  const previousY = Number.parseFloat(cat.style.getPropertyValue("--cat-y"));
  let x = previousX;
  let y = previousY;
  let attempts = 0;

  do {
    x = randomBetween(CAT_MIN_X_PERCENT, CAT_MAX_X_PERCENT);
    y = randomBetween(CAT_MIN_Y_PERCENT, CAT_MAX_Y_PERCENT);
    attempts += 1;
  } while (
    Number.isFinite(previousX) &&
    Number.isFinite(previousY) &&
    Math.hypot(x - previousX, y - previousY) < MIN_POSITION_CHANGE_PERCENT &&
    attempts < MAX_POSITION_ATTEMPTS
  );

  cat.style.setProperty("--cat-x", `${x}%`);
  cat.style.setProperty("--cat-y", `${y}%`);

  return { from: previousPosition, to: getCenter(cat) };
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

    randomizeCatPosition(cat);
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

  function handleAnimationIteration(event: ReactAnimationEvent<HTMLButtonElement>) {
    if (event.target === event.currentTarget && event.animationName === "cat-appearance") {
      const { from, to } = randomizeCatPosition(event.currentTarget);
      rustleTargetsAlongPath(from, to, collectVisibleMotionTargets(".forest-bush"), CAT_BUSH_RUSTLE);
    }
  }

  return (
    <button
      aria-label={isShowingHappy ? "Happy cat. Release to hide the smile." : "Grumpy cat. Press and hold to make it smile."}
      aria-pressed={isShowingHappy}
      className={`forest-cat${isShowingHappy ? " forest-cat--happy" : ""}${isSuppressed ? " forest-cat--suppressed" : ""}`}
      onBlur={showFrown}
      onAnimationIteration={handleAnimationIteration}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onPointerCancel={showFrown}
      onPointerDown={handlePointerDown}
      onPointerUp={showFrown}
      onLostPointerCapture={showFrown}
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
