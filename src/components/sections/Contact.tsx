"use client";

import { Reveal } from "../ui/Reveal";
import { useState } from "react";
import Image from "next/image";
import type { ContactLocalization } from "../../lib/types/ContactLocalization";
import { Button } from "../ui/Button";

const fieldClass = "w-full rounded-lg border border-black/15 bg-white/70 px-4 py-2 text-base placeholder:text-slate-600 focus-visible:outline-2 focus-visible:outline-[rgb(var(--primary))]";
const contactCardClass = "contact-card flex items-center gap-2.5 rounded-xl border border-black/10 bg-white/60 px-3 py-4";
const contactCardContentClass = "contact-card-copy relative flex min-w-0 flex-1 flex-col items-start self-stretch ps-3";
const contactLinkClass = "mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-[rgb(var(--primary))] underline underline-offset-4";

export function Contact({ copy }: { copy: ContactLocalization }) {
  const [showPreviewNotice, setShowPreviewNotice] = useState(false);
  const { address, office } = copy.cards;
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(address.text.replace(/\u00a0/g, " "))}`;

  return (
    <section id="kontakt" className="home-section home-contact">
      <Reveal>
        <h2 className="font-serif text-5xl text-text lg:text-6xl">{copy.title}</h2>
        <h3 id="contact-form-heading" className="mt-3 font-serif text-2xl text-[rgb(var(--primary))] sm:text-3xl">
          {copy.subtitle}
        </h3>
        <p className="mt-2 text-base leading-relaxed">{copy.intro}</p>
      </Reveal>

      <Reveal delay={0.08}>
        <form
          className="mt-4"
          aria-labelledby="contact-form-heading"
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            setShowPreviewNotice(true);
          }}
        >
          <div className="grid gap-2.5">
            <label>
              <span className="sr-only">{copy.form.email}</span>
              <input name="email" type="email" autoComplete="email" placeholder={copy.form.email} required className={fieldClass} />
            </label>
            <label>
              <span className="sr-only">{copy.form.phone}</span>
              <input name="phone" type="tel" autoComplete="tel" placeholder={copy.form.phone} className={fieldClass} />
            </label>
            <label>
              <span className="sr-only">{copy.form.message}</span>
              <textarea name="message" rows={3} placeholder={copy.form.message} required className={`${fieldClass} block resize-y`} />
            </label>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" variant="primary">{copy.form.send}</Button>
            <p role="status" className={showPreviewNotice ? "text-sm" : "sr-only"}>
              {showPreviewNotice ? copy.form.previewNotice : ""}
            </p>
          </div>
        </form>
      </Reveal>

      <Reveal delay={0.08} className="contact-card-container mt-5">
        <div className="contact-card-grid grid gap-3">
          <div className={contactCardClass}>
            <div className="grid w-6 shrink-0 place-items-center" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgb(var(--primary))"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 9c0 4.7-5.3 10.1-7 12-1.7-1.9-7-7.3-7-12a7 7 0 1 1 14 0Z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
            </div>
            <div className={contactCardContentClass}>
              <h3 className="font-serif text-xl">{address.title}</h3>
              <p className="mt-1 text-sm leading-snug text-pretty">{address.text}</p>
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={contactLinkClass}>
                {address.mapTitle} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className={contactCardClass}>
            <div className="contact-office-photo relative aspect-[4/3] shrink-0 overflow-hidden rounded-lg">
              <Image src={office.imageSrc} alt={office.imageAlt} fill sizes="96px" className="object-cover" />
            </div>
            <div className={contactCardContentClass}>
              <h3 className="font-serif text-xl">{office.title}</h3>
              <p className="mt-1 text-sm leading-snug">{office.description}</p>
              <a href={office.imageSrc} target="_blank" rel="noopener noreferrer" className={contactLinkClass}>
                {office.photoLabel} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </Reveal>

    </section>
  );
}
