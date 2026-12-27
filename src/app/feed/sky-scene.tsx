import Image from "next/image";
import { ForestCat } from "@/app/feed/forest-cat";
import { ForestPlayProvider, SprotToy } from "@/app/feed/forest-play";

type TreeVariant = "main" | "second" | "third";
type TreeScale = "large" | "medium" | "small";
type TreeSide = "left" | "right";
type TreeSlot = "a" | "b" | "c" | "d" | "e" | "f";
type BushScale = "large" | "medium" | "small";
type BushSlot = "a" | "b" | "c" | "d";

const TREE_LAYOUT = [
  { slot: "a", variant: "main", scale: "large" },
  { slot: "b", variant: "second", scale: "medium" },
  { slot: "c", variant: "third", scale: "small" },
  { slot: "d", variant: "main", scale: "medium" },
  { slot: "e", variant: "second", scale: "small" },
  { slot: "f", variant: "third", scale: "medium" },
] satisfies Array<{ slot: TreeSlot; variant: TreeVariant; scale: TreeScale }>;

const BUSH_LAYOUT = [
  { slot: "a", scale: "medium" },
  { slot: "b", scale: "small" },
  { slot: "c", scale: "large" },
  { slot: "d", scale: "small" },
] satisfies Array<{ slot: BushSlot; scale: BushScale }>;

const FOREGROUND_BUSH_LAYOUT = [
  { side: "left", slot: "a", scale: "medium" },
  { side: "left", slot: "b", scale: "small" },
  { side: "left", slot: "c", scale: "large" },
  { side: "right", slot: "a", scale: "medium" },
  { side: "right", slot: "b", scale: "small" },
  { side: "right", slot: "c", scale: "large" },
] satisfies Array<{ side: TreeSide; slot: BushSlot; scale: BushScale }>;

function PineTree({
  variant,
  scale,
  side,
  slot,
}: {
  variant: TreeVariant;
  scale: TreeScale;
  side: TreeSide;
  slot: TreeSlot;
}) {
  return (
    <Image
      alt=""
      aria-hidden="true"
      className={`pine-tree pine-tree--${variant} pine-tree--${scale} pine-tree--${side} pine-tree--slot-${slot}`}
      height={128}
      loading={variant === "main" && slot === "a" ? "eager" : "lazy"}
      src={`/trees/pine-${variant}.svg`}
      width={128}
    />
  );
}

function Bush({
  side,
  scale,
  slot,
  foreground = false,
}: {
  side: TreeSide;
  scale: BushScale;
  slot: BushSlot;
  foreground?: boolean;
}) {
  return (
    <Image
      alt=""
      aria-hidden="true"
      className={`forest-bush forest-bush--${side} forest-bush--${scale} forest-bush--slot-${slot}${foreground ? " forest-bush--foreground" : ""}`}
      height={128}
      src="/bush.svg"
      width={128}
    />
  );
}

function ForestSide({ side }: { side: TreeSide }) {
  return (
    <div className={`forest forest--${side}`}>
      {TREE_LAYOUT.map((tree) => <PineTree key={tree.slot} {...tree} side={side} />)}
      {BUSH_LAYOUT.map((bush) => <Bush key={bush.slot} {...bush} side={side} />)}
    </div>
  );
}

function ForegroundBushes() {
  return (
    <div aria-hidden="true" className="forest-bush-front-frame">
      {FOREGROUND_BUSH_LAYOUT.map((bush) => (
        <Bush foreground key={`${bush.side}-${bush.slot}`} {...bush} />
      ))}
    </div>
  );
}

export function SkyScene() {
  return (
    <>
      <div aria-hidden="true" className="sky-glow" />
      <div aria-hidden="true" className="sky-stars" />
      <div aria-hidden="true" className="forest-frame">
        <ForestSide side="left" />
        <ForestSide side="right" />
      </div>
      <ForegroundBushes />
      <ForestPlayProvider>
        <div className="forest-cat-frame">
          <ForestCat />
        </div>
        <SprotToy />
      </ForestPlayProvider>
    </>
  );
}
