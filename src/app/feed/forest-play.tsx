"use client";

import Image from "next/image";
import {
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ForestPlayContext,
  initialPlayState,
  type Point,
  useForestPlay,
} from "@/app/feed/forest-play-context";

const COOLDOWN_DURATION_MS = 2_800;
const BASKET_IMAGE_SIZE = 64;
const BASKET_ART_SCALE = 1.25;
const BASKET_ART_BOUNDS = { left: 15, top: 36, right: 39, bottom: 58 };
const BASKET_DRAG_HITBOX = {
  left: BASKET_IMAGE_SIZE - BASKET_ART_SCALE * (BASKET_ART_BOUNDS.right - BASKET_ART_BOUNDS.left),
  top: BASKET_IMAGE_SIZE - BASKET_ART_SCALE * (BASKET_ART_BOUNDS.bottom - BASKET_ART_BOUNDS.top),
  right: BASKET_IMAGE_SIZE,
  bottom: BASKET_IMAGE_SIZE,
};
const BASKET_KEYBOARD_START = {
  x: (BASKET_DRAG_HITBOX.left + BASKET_DRAG_HITBOX.right) / (2 * BASKET_IMAGE_SIZE),
  y: (BASKET_DRAG_HITBOX.top + BASKET_DRAG_HITBOX.bottom) / (2 * BASKET_IMAGE_SIZE),
};
const CAT_CHASE_DISTANCE = 38;
const CAT_EDGE_PADDING = 28;
const MIN_POINTER_DELTA = 1;
const KEYBOARD_MOVE_STEP = 12;
const KEYBOARD_POINTER_ID = -1;
const FISH_IMAGE_SIZE = 48;
const FISH_HALF_SIZE = FISH_IMAGE_SIZE / 2;
const TREE_RUSTLE_DURATION_MS = 650;
const TREE_RUSTLE_KEYFRAMES: Keyframe[] = [
  { transform: "rotate(0deg)" },
  { transform: "rotate(-1.4deg)", offset: 0.3 },
  { transform: "rotate(1deg)", offset: 0.65 },
  { transform: "rotate(0deg)" },
];
const ARROW_KEY_OFFSETS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getChasePoint(fish: Point, direction: Point): Point {
  return {
    x: clamp(fish.x - direction.x * CAT_CHASE_DISTANCE, CAT_EDGE_PADDING, window.innerWidth - CAT_EDGE_PADDING),
    y: clamp(fish.y - direction.y * CAT_CHASE_DISTANCE, CAT_EDGE_PADDING, window.innerHeight - CAT_EDGE_PADDING),
  };
}

function isWithinBasketHitbox(x: number, y: number, width: number, height: number) {
  const horizontal = x / width * BASKET_IMAGE_SIZE;
  const vertical = y / height * BASKET_IMAGE_SIZE;

  return horizontal >= BASKET_DRAG_HITBOX.left && horizontal < BASKET_DRAG_HITBOX.right &&
    vertical >= BASKET_DRAG_HITBOX.top && vertical < BASKET_DRAG_HITBOX.bottom;
}

function getBasketKeyboardStart(rect: DOMRect): Point {
  return {
    x: rect.left + rect.width * BASKET_KEYBOARD_START.x,
    y: rect.top + rect.height * BASKET_KEYBOARD_START.y,
  };
}

function segmentIntersectsRect(from: Point, to: Point, bounds: DOMRect) {
  const left = bounds.left - FISH_HALF_SIZE;
  const right = bounds.right + FISH_HALF_SIZE;
  const top = bounds.top - FISH_HALF_SIZE;
  const bottom = bounds.bottom + FISH_HALF_SIZE;
  const deltaX = to.x - from.x;
  const deltaY = to.y - from.y;
  let firstIntersection = 0;
  let lastIntersection = 1;

  for (const [direction, distance] of [
    [-deltaX, from.x - left],
    [deltaX, right - from.x],
    [-deltaY, from.y - top],
    [deltaY, bottom - from.y],
  ]) {
    if (direction === 0) {
      if (distance < 0) return false;
      continue;
    }

    const intersection = distance / direction;
    if (direction < 0) firstIntersection = Math.max(firstIntersection, intersection);
    else lastIntersection = Math.min(lastIntersection, intersection);
    if (firstIntersection > lastIntersection) return false;
  }

  return true;
}

function rustleTreesAlongPath(from: Point, to: Point) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll<HTMLElement>(".pine-tree").forEach((tree) => {
    const bounds = tree.getBoundingClientRect();
    const isVisible = getComputedStyle(tree).display !== "none" && bounds.width > 0 && bounds.height > 0;
    const overlapsPath = segmentIntersectsRect(from, to, bounds);
    const isAlreadyRustling = tree.getAnimations().some((animation) => animation.playState === "running");

    if (isVisible && overlapsPath && !isAlreadyRustling) {
      tree.animate(TREE_RUSTLE_KEYFRAMES, {
        duration: TREE_RUSTLE_DURATION_MS,
        easing: "ease-in-out",
      });
    }
  });
}

export function ForestPlayProvider({ children }: { children: ReactNode }) {
  const [play, setPlay] = useState(initialPlayState);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startDrag = useCallback(() => {
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    setPlay({ phase: "dragging" });
  }, []);

  const finishDrag = useCallback(() => {
    setPlay((current) => current.phase === "dragging" ? { phase: "cooldown" } : current);
    cooldownTimer.current = setTimeout(() => {
      setPlay(initialPlayState);
      cooldownTimer.current = null;
    }, COOLDOWN_DURATION_MS);
  }, []);

  useEffect(() => () => {
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
  }, []);

  const value = useMemo(() => ({ ...play, startDrag, finishDrag }), [play, startDrag, finishDrag]);

  return <ForestPlayContext.Provider value={value}>{children}</ForestPlayContext.Provider>;
}

export function SprotToy() {
  const { phase, startDrag, finishDrag } = useForestPlay();
  const basketRef = useRef<HTMLButtonElement>(null);
  const fishImageRef = useRef<HTMLImageElement>(null);
  const catImageRef = useRef<HTMLImageElement>(null);
  const fishPosition = useRef<Point | null>(null);
  const catPosition = useRef<Point | null>(null);
  const previousPoint = useRef<Point | null>(null);
  const direction = useRef<Point>({ x: -1, y: 0 });
  const activePointer = useRef<number | null>(null);

  function moveSprite(image: HTMLImageElement | null, point: Point) {
    if (!image) return;
    image.style.left = `${point.x}px`;
    image.style.top = `${point.y}px`;
  }

  function startAt(point: Point, pointerId: number) {
    activePointer.current = pointerId;
    previousPoint.current = point;
    direction.current = { x: -1, y: 0 };
    fishPosition.current = point;
    catPosition.current = getChasePoint(point, direction.current);
    rustleTreesAlongPath(point, point);
    moveSprite(fishImageRef.current, point);
    moveSprite(catImageRef.current, catPosition.current);
    startDrag();
  }

  function updateAt(point: Point) {
    const previous = previousPoint.current;
    rustleTreesAlongPath(previous ?? point, point);
    if (previous) {
      const dx = point.x - previous.x;
      const dy = point.y - previous.y;
      const magnitude = Math.hypot(dx, dy);
      if (magnitude > MIN_POINTER_DELTA) direction.current = { x: dx / magnitude, y: dy / magnitude };
    }
    previousPoint.current = point;
    fishPosition.current = point;
    catPosition.current = getChasePoint(point, direction.current);
    moveSprite(fishImageRef.current, point);
    moveSprite(catImageRef.current, catPosition.current);
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    const basket = event.currentTarget.getBoundingClientRect();
    if (!isWithinBasketHitbox(event.clientX - basket.left, event.clientY - basket.top, basket.width, basket.height)) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    startAt({ x: event.clientX, y: event.clientY }, event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (activePointer.current !== event.pointerId) return;
    updateAt({ x: event.clientX, y: event.clientY });
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (activePointer.current !== event.pointerId) return;
    updateAt({ x: event.clientX, y: event.clientY });
    activePointer.current = null;
    previousPoint.current = null;
    finishDrag();
  }

  function handlePointerCancel(event: PointerEvent<HTMLButtonElement>) {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    previousPoint.current = null;
    finishDrag();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (phase === "idle") {
        const rect = basketRef.current?.getBoundingClientRect();
        if (rect) {
          startAt(getBasketKeyboardStart(rect), KEYBOARD_POINTER_ID);
        }
      } else if (phase === "dragging") {
        activePointer.current = null;
        finishDrag();
      }
      return;
    }

    const fish = fishPosition.current;
    if (phase !== "dragging" || !fish) return;
    const offset = ARROW_KEY_OFFSETS[event.key];
    if (!offset) return;

    event.preventDefault();
    updateAt({
      x: clamp(fish.x + offset.x * KEYBOARD_MOVE_STEP, 0, window.innerWidth),
      y: clamp(fish.y + offset.y * KEYBOARD_MOVE_STEP, 0, window.innerHeight),
    });
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLButtonElement>) {
    if ((event.key === " " || event.key === "Enter") && phase === "dragging" && activePointer.current === KEYBOARD_POINTER_ID) {
      event.preventDefault();
      activePointer.current = null;
      finishDrag();
    }
  }

  return (
    <>
      <button
        aria-label="Drag the sprot fish to make the cat chase it"
        className="sprot-basket-button"
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        ref={basketRef}
        title="Drag the fish to play with the cat"
        type="button"
      >
        <Image alt="" aria-hidden="true" className="sprot-basket-image" draggable={false} height={64} src="/sprot-basket.png" width={64} />
      </button>

      <div aria-hidden="true" className={`sprot-chase-layer sprot-chase-layer--${phase}`}>
        <Image
          alt=""
          className="sprot-dragged-fish"
          draggable={false}
          height={32}
          ref={fishImageRef}
          src="/sprot.svg"
          width={32}
        />
        <Image
          alt=""
          className="sprot-chasing-cat"
          draggable={false}
          height={32}
          ref={catImageRef}
          src={phase === "dragging" ? "/cat-smile.svg" : "/cat-eating.svg"}
          width={32}
        />
      </div>
    </>
  );
}
