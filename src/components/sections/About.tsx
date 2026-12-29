import { Reveal } from "../ui/Reveal";
export function About({ title, body }: { title: string; body: string }) {
  return (
    <section id="o-mne" className="home-section">
      <Reveal>
        <h2 className="font-serif text-5xl text-text lg:text-6xl">{title}</h2>
        <div className="mt-6 h-px w-56 max-w-full bg-text/10" />
      </Reveal>

      <Reveal delay={0.1}>
        <div className="home-about-copy mt-8 max-w-[76ch] space-y-4 hyphens-auto text-base leading-relaxed text-text/85 sm:text-justify">
          {body.trim().split("\n\n").map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Reveal>

    </section>
  );
}
