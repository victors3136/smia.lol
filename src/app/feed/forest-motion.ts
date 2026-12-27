export type MotionPoint = { x: number; y: number };
export type MotionTarget = { element: HTMLElement; bounds: DOMRect };

type RustleOptions = {
  padding: number;
  duration: number;
  angle: number;
};

export function collectVisibleMotionTargets(selector: string): MotionTarget[] {
  return [...document.querySelectorAll<HTMLElement>(selector)]
    .filter((element) => getComputedStyle(element).display !== "none")
    .map((element) => ({ element, bounds: element.getBoundingClientRect() }))
    .filter(({ bounds }) => bounds.width > 0 && bounds.height > 0);
}

function segmentIntersectsRect(from: MotionPoint, to: MotionPoint, bounds: DOMRect, padding: number) {
  const left = bounds.left - padding;
  const right = bounds.right + padding;
  const top = bounds.top - padding;
  const bottom = bounds.bottom + padding;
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

export function rustleTargetsAlongPath(
  from: MotionPoint,
  to: MotionPoint,
  targets: MotionTarget[],
  { padding, duration, angle }: RustleOptions,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const keyframes: Keyframe[] = [
    { transform: "rotate(0deg)" },
    { transform: `rotate(-${angle}deg)`, offset: 0.3 },
    { transform: `rotate(${angle * 0.72}deg)`, offset: 0.65 },
    { transform: "rotate(0deg)" },
  ];

  targets.forEach(({ element, bounds }) => {
    if (!segmentIntersectsRect(from, to, bounds, padding)) return;
    if (element.getAnimations().some((animation) => animation.playState === "running")) return;

    element.animate(keyframes, { duration, easing: "ease-in-out" });
  });
}
