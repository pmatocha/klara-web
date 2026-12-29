import { Header } from "./Header";
import { SplitLayout } from "./SplitLayout";
import { HeroLeftSection } from "../sections/HeroLeftSection";
import { About } from "../sections/About";
import { Services } from "../sections/Services";
import { TherapyProcess } from "../sections/TherapyProcess";
import { Experience } from "../sections/Experience";
import { Contact } from "../sections/Contact";
import { createT, type Lang } from "../../lib/i18n";
import { buildHomeNav, buildLocalization } from "../../lib/localizationHelper";

export function HomeShell({ lang }: { lang: Lang }) {
  const t = createT(lang);
  const nav = buildHomeNav(t);
  const localization = buildLocalization(t);

  return (
    <>
      <Header lang={lang} nav={nav} name={localization.header.name} />
      <main lang={lang} className="bg-[rgb(var(--hero))] pt-[var(--header-h)] text-text">
        <SplitLayout>
          <HeroLeftSection copy={localization.hero} />
          <About title={localization.about.title} body={localization.about.body} />
          <Services copy={localization.services} therapyLink={localization.hero.therapyLink} />
          <TherapyProcess copy={localization.therapy} contactLabel={localization.hero.ctaPrimary} />
          <Experience copy={localization.experience} lang={lang} />
          <Contact copy={localization.contact} />
        </SplitLayout>
      </main>
    </>
  );
}
