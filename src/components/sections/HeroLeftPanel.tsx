"use client";

import { motion, useReducedMotion, Variants } from "framer-motion";
import { ButtonLink } from "../ui/Button";
import { useEffect, useRef } from "react";
import { HeroExpandableCards } from "./HeroExpandableCards";  
import type { HeroLocalization } from "../../lib/types/HeroLocalization";


type Props = {
  start: boolean;
  copy: HeroLocalization;
  onDone?: () => void;
};

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.10, delayChildren: 0.05 },
  },
};

const row: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function HeroLeftPanel({ start, copy, onDone }: Props) {
  const reduce = useReducedMotion();
  const didCall = useRef(false);
  const actions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!start) didCall.current = false;
  }, [start]);

  return (
    <div className="flex items-center">
      <motion.div
        className="w-full"
        variants={reduce ? undefined : container}
        initial={reduce ? false : "hidden"}
        animate={reduce ? false : start ? "show" : "hidden"}
        onAnimationComplete={(def) => {
          if (def === "show" && start && !didCall.current) {
            didCall.current = true;
            onDone?.();
          }
        }}
      >
        <motion.div variants={reduce ? undefined : row} className="hero-title-frame">
          <h1
            id="hero-title"
            className="hero-title font-serif leading-[1.05] text-text"
          >
            {copy.name}
          </h1>
        </motion.div>

        <motion.div variants={reduce ? undefined : row} className="hero-kicker-frame mt-4 sm:mt-6">
          <ul className="hero-kicker flex flex-wrap gap-x-2 gap-y-1 font-serif text-lg font-semibold leading-snug text-[rgb(var(--primary))]">
            {copy.kicker.split(" • ").map((label, index) => (
              <li key={label} className="flex items-baseline gap-2">
                {index > 0 && <span aria-hidden="true">•</span>}
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          variants={reduce ? undefined : row}
          className="mt-4 text-base leading-relaxed text-text/90 sm:mt-5 sm:text-lg"
        >
          {copy.lead1}
          <br />
          {copy.lead2}
        </motion.div>

        <motion.div
          ref={actions}
          variants={reduce ? undefined : row}
          className="hero-actions mt-5 flex scroll-mt-[calc(var(--header-h)+0.75rem)] flex-col gap-x-4 gap-y-3 sm:mt-7"
        >
          <ButtonLink variant="primary" href="#kontakt">{copy.ctaPrimary}</ButtonLink>
          <ButtonLink variant="outline" href={copy.therapyLink.href}>{copy.therapyLink.label}</ButtonLink>
        </motion.div>

        <motion.div variants={reduce ? undefined : row} className="mt-6 sm:mt-10">
          <HeroExpandableCards copy={copy} actions={actions} />
        </motion.div>

      </motion.div>
    </div>
  );
}
