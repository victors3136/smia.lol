import Image from "next/image";

type TreeVariant = "main" | "second" | "third";
type TreeScale = "large" | "medium" | "small";
type TreeSide = "left" | "right";
type TreeSlot = "a" | "b" | "c" | "d" | "e" | "f";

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
      src={`/trees/pine-${variant}.svg`}
      width={128}
    />
  );
}

function ForestSide({ side }: { side: TreeSide }) {
  return (
    <div className={`forest forest--${side}`}>
      <PineTree side={side} slot="a" variant="main" scale="large" />
      <PineTree side={side} slot="b" variant="second" scale="medium" />
      <PineTree side={side} slot="c" variant="third" scale="small" />
      <PineTree side={side} slot="d" variant="main" scale="medium" />
      <PineTree side={side} slot="e" variant="second" scale="small" />
      <PineTree side={side} slot="f" variant="third" scale="medium" />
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
    </>
  );
}
