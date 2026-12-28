import type { CSSProperties } from "react";

export type ButtonIconName =
  | "arrow-down"
  | "arrow-right"
  | "check"
  | "clock"
  | "close"
  | "expand"
  | "moon"
  | "plus"
  | "sign-in"
  | "sign-out"
  | "sun"
  | "sunrise"
  | "sunset"
  | "trash";

export function ButtonIcon({
  name,
  className = "",
}: {
  name: ButtonIconName;
  className?: string;
}) {
  const style = { "--button-icon": `url("/icons/${name}.svg")` } as CSSProperties;

  return <span aria-hidden="true" className={`button-svg${className ? ` ${className}` : ""}`} style={style} />;
}
