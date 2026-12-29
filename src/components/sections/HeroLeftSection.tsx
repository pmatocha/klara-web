import { HeroLeftPanel } from "./HeroLeftPanel";
import type { HeroLocalization } from "../../lib/types/HeroLocalization";

export function HeroLeftSection({ copy }: { copy: HeroLocalization }) {
  return (
    <section id="uvod" className="home-section home-intro">
      <HeroLeftPanel start copy={copy} />
    </section>
  );
}
