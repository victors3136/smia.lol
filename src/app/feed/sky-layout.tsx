import type { ReactNode } from "react";
import { BrandLink } from "@/app/feed/brand-link";
import { SkyScene } from "@/app/feed/sky-scene";

type SkyLayoutProps = {
  children: ReactNode;
  headerActions: ReactNode;
  containerClassName: string;
  headerClassName?: string;
  headerActionsClassName?: string;
};

export function SkyLayout({
  children,
  headerActions,
  containerClassName,
  headerClassName = "",
  headerActionsClassName = "gap-2 sm:gap-3",
}: SkyLayoutProps) {
  return (
    <main className="sky-page relative isolate min-h-screen overflow-hidden">
      <SkyScene />
      <div className={`relative z-10 mx-auto ${containerClassName}`}>
        <header className={`sky-header flex items-center justify-between ${headerClassName}`}>
          <BrandLink />
          <div className={`flex shrink-0 items-center ${headerActionsClassName}`}>{headerActions}</div>
        </header>
        {children}
      </div>
    </main>
  );
}
