import type { ReactNode } from "react";
import { HeroRightPanel } from "../sections/HeroRightPanel";

export function SplitLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-x-clip">
      <div className="home-layout">
        <div className="home-copy min-w-0">{children}</div>
        <HeroRightPanel src="/klara-hero.png" alt="Mgr. Klára Milfaitová" />
      </div>
    </div>
  );
}
