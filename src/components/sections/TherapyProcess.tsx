import { Reveal } from "../ui/Reveal";
import { therapySectionId } from "../../lib/constants";
import { ButtonLink } from "../ui/Button";

export function TherapyProcess({ copy, contactLabel }: {
  copy: {
    title: string;
    intro: string;
    steps: { title: string; body: string }[];
  };
  contactLabel: string;
}) {
  return (
    <section id={therapySectionId} className="home-section home-therapy">
      <Reveal>
        <h2 className="font-serif text-5xl text-text lg:text-6xl">{copy.title}</h2>
        <div className="mt-4 h-px w-56 max-w-full bg-text/10" />
      </Reveal>

      <Reveal delay={0.1} className="home-therapy-content">
        <p className="mt-5 max-w-[64ch] text-lg leading-relaxed">{copy.intro}</p>

        <ol className="mt-5 list-decimal space-y-4 pl-7 marker:font-semibold marker:text-[rgb(var(--primary))]">
          {copy.steps.map((step) => (
            <li key={step.title} className="pl-2">
              <h3 className="font-serif text-2xl">{step.title}</h3>
              <p className="mt-1 max-w-[64ch] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>

        <ButtonLink variant="primary" href="#kontakt" className="mt-6">
          {contactLabel}
        </ButtonLink>
      </Reveal>

    </section>
  );
}
