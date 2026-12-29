"use client";

import { Reveal } from "../ui/Reveal";
import { useId, useState } from "react";
import type { ServicesLocalization } from "../../lib/types/ServicesLocalization";

const disclosureMotion = "duration-300 ease-in-out motion-reduce:transition-none";

export function Services({ copy, therapyLink }: {
  copy: ServicesLocalization;
  therapyLink: { href: string; label: string };
}) {
  const { priceCard, cancelCard } = copy;
  const [cancellationOpen, setCancellationOpen] = useState(false);
  const cancellationId = useId();

  return (
    <section id="sluzby" className="home-section">
      <Reveal>
        <h2 className="font-serif text-5xl text-text lg:text-6xl">{copy.title}</h2>
        <div className="mt-6 h-px w-56 max-w-full bg-text/10" />
      </Reveal>

      <Reveal delay={0.1}>
        <ul className="mt-8 list-disc space-y-3 pl-5 text-base leading-relaxed">
          <li>{copy.bullets.individual}</li>
          <li>{copy.bullets.teens}</li>
        </ul>

        <div className="mt-7 rounded-2xl border border-black/10 bg-white/55 p-5">
          <h3 className="font-serif text-2xl">{priceCard.title}</h3>
          <p className="mt-2 text-lg font-semibold">
            {priceCard.expanded.duration} <span aria-hidden="true">·</span> {priceCard.expanded.price}
          </p>
          <p className="mt-1 text-sm">{priceCard.expanded.mode}</p>
          <p className="mt-3 text-sm">
            <span className="font-semibold">{copy.paymentLabel}</span> {copy.paymentText}
          </p>
          <div className="mt-4 border-t border-black/10 pt-3">
            <button
              type="button"
              aria-expanded={cancellationOpen}
              aria-controls={cancellationId}
              onClick={() => setCancellationOpen((open) => !open)}
              className="flex cursor-pointer items-center gap-1.5 rounded-sm text-left text-sm font-semibold text-[rgb(var(--primary))] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgb(var(--primary))]"
            >
              <span
                aria-hidden="true"
                className={`${disclosureMotion} size-0 shrink-0 border-y-[4px] border-y-transparent border-s-[6px] border-s-current transition-transform ${cancellationOpen ? "rotate-90" : ""}`}
              />
              {cancelCard.title}
            </button>
            <div
              id={cancellationId}
              inert={!cancellationOpen}
              className={`${disclosureMotion} grid transition-[grid-template-rows] ${cancellationOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="whitespace-pre-line pt-3 text-sm leading-relaxed">{cancelCard.expanded}</p>
              </div>
            </div>
          </div>
        </div>
        <a href={therapyLink.href} className="mt-5 inline-block font-semibold text-[rgb(var(--primary))] underline underline-offset-4">
          {therapyLink.label} <span aria-hidden="true">→</span>
        </a>
      </Reveal>

    </section>
  );
}
