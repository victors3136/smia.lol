function PineTree({ variant }: { variant: "tall" | "wide" | "young" }) {
  // The standalone SVGs are pixel-art scenery, not content images.
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt="" aria-hidden="true" className={`pine-tree pine-tree--${variant}`} src={`/trees/pine-${variant}.svg`} />;
}

export function SkyScene() {
  return (
    <>
      <div aria-hidden="true" className="sky-glow" />
      <div aria-hidden="true" className="sky-stars" />
      <div aria-hidden="true" className="forest-frame">
        <div className="forest forest--left">
          <PineTree variant="tall" />
          <PineTree variant="wide" />
          <PineTree variant="young" />
        </div>
        <div className="forest forest--right">
          <PineTree variant="tall" />
          <PineTree variant="wide" />
          <PineTree variant="young" />
        </div>
      </div>
    </>
  );
}
