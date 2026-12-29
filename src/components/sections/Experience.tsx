"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from "framer-motion";
import { cardSurface, frameMotion, movingText, SharedText, type MovingText } from "../ui/CardTransition";
import type { Lang } from "../../lib/i18n";
import type { ExperienceLocalization } from "../../lib/types/ExperienceLocalization";

const labels = {
  cs: {
    details: ["Více o pracovní praxi", "Více o vzdělání", "Více o výcviku", "Více o kurzech"],
    back: "Zpět na přehled",
    previous: "Předchozí",
    next: "Další",
    position: (current: number, total: number) => `${current} ze ${total}`,
  },
  en: {
    details: ["More about work experience", "More about education", "More about training", "More about courses"],
    back: "Back to overview",
    previous: "Previous",
    next: "Next",
    position: (current: number, total: number) => `${current} of ${total}`,
  },
};

type Direction = 1 | -1;
type Phase = "opening" | "ready" | "closing";
type Detail = { index: number; direction: Direction };
type Card = ExperienceLocalization["cards"][keyof ExperienceLocalization["cards"]];
type TextMovement = { title: MovingText; preview: MovingText };

const fullFrame = "inset(0px 0px 0px 0px round 1rem)";
const frameVariants: Variants = {
  card: (clipPath: string) => ({ clipPath }),
  open: { clipPath: fullFrame },
};
const slideVariants: Variants = {
  enter: (direction: Direction) => ({ x: direction === 1 ? "-100%" : "100%" }),
  current: { x: "0%" },
  leave: (direction: Direction) => ({ x: direction === 1 ? "100%" : "-100%" }),
};

function ExperienceSlide({ card, index, direction, reduce, showText }: {
  card: Card;
  index: number;
  direction: Direction;
  reduce: boolean;
  showText: boolean;
}) {
  const present = useIsPresent();
  const [first, ...remaining] = card.items;
  const reveal = (order: number) => ({
    initial: false as const,
    animate: { opacity: showText ? 1 : 0 },
    transition: { duration: showText && !reduce ? 0.17 : 0, delay: showText && !reduce ? order * 0.07 : 0 },
    "aria-hidden": !showText,
  });

  return (
    <motion.div
      className="absolute inset-0 overflow-y-auto overscroll-contain px-5 pb-5 pt-4 sm:px-7"
      data-experience-slide={index}
      custom={direction}
      variants={slideVariants}
      initial={reduce ? false : "enter"}
      animate="current"
      exit={reduce ? undefined : "leave"}
      transition={{ duration: reduce ? 0 : 0.25, ease: "easeInOut" }}
      inert={!present}
      role="region"
      aria-label={card.title}
      tabIndex={0}
    >
      <h3 data-detail-title className={`font-serif text-3xl ${showText ? "" : "invisible"}`}>{card.title}</h3>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-base leading-relaxed text-text/90">
        <li className={showText ? undefined : "invisible"}>
          <span data-detail-preview className="block">{first?.title ?? card.preview}</span>
          {first?.meta && <motion.div className="text-sm text-text/65" {...reveal(0)}>{first.meta}</motion.div>}
        </li>
        {remaining.map((item, index) => (
          <motion.li key={item.title} {...reveal(index)}>
            {item.title}
            {item.meta && <div className="text-sm text-text/65">{item.meta}</div>}
          </motion.li>
        ))}
      </ul>
      {"tooltip" in card && (
        <motion.p className="mt-3 text-sm leading-relaxed text-text/75" {...reveal(remaining.length)}>
          {card.tooltip}
        </motion.p>
      )}
    </motion.div>
  );
}

export function Experience({ copy, lang }: { copy: ExperienceLocalization; lang: Lang }) {
  const cards = [copy.cards.work, copy.cards.education, copy.cards.training, copy.cards.courses];
  const text = labels[lang];
  const reduce = Boolean(useReducedMotion());
  const [detail, setDetail] = useState<Detail | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [cardClip, setCardClip] = useState(fullFrame);
  const [movement, setMovement] = useState<TextMovement | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dismissAfterOpening = useRef(false);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const isOpen = detail !== null;

  useLayoutEffect(() => {
    if (isOpen && phase === "ready") {
      back.current?.focus({ preventScroll: true });
    } else if (!isOpen && returnFocus.current) {
      if (document.activeElement === document.body) returnFocus.current.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [isOpen, phase]);

  useLayoutEffect(() => {
    if (!detail || phase === "ready") return;

    const frame = stage.current;
    const card = frame?.querySelector(`[data-experience-card="${detail.index}"]`);
    const slide = frame?.querySelector<HTMLElement>(`[data-experience-slide="${detail.index}"]:not([inert])`);
    const cardTitle = card?.querySelector("[data-card-title]");
    const cardPreview = card?.querySelector("[data-card-preview]");
    const detailTitle = slide?.querySelector("[data-detail-title]");
    const detailPreview = slide?.querySelector("[data-detail-preview]");

    if (!frame || !slide || !cardTitle || !cardPreview || !detailTitle || !detailPreview) return;

    const closing = phase === "closing";
    if (closing) slide.scrollTop = 0;
    const box = frame.getBoundingClientRect();
    const preview = cardPreview.textContent ?? "";
    const fullPreview = detailPreview.textContent ?? preview;
    // Keep an existing ellipsis attached to the preview during the handoff.
    const suffix = fullPreview && preview.startsWith(fullPreview) ? preview.slice(fullPreview.length) : "";

    setMovement({
      title: movingText(
        closing ? detailTitle : cardTitle,
        closing ? cardTitle : detailTitle,
        box,
        cardTitle.textContent ?? "",
      ),
      preview: movingText(
        closing ? detailPreview : cardPreview,
        closing ? cardPreview : detailPreview,
        box,
        closing || suffix ? fullPreview : preview,
        suffix,
      ),
    });
  }, [detail, phase]);

  function measureCard(card: Element | null) {
    const box = card?.getBoundingClientRect();
    const frame = stage.current?.getBoundingClientRect();
    if (!box || !frame) return fullFrame;

    return `inset(${box.top - frame.top}px ${frame.right - box.right}px ${frame.bottom - box.bottom}px ${box.left - frame.left}px round 1rem)`;
  }

  function open(index: number, button: HTMLButtonElement) {
    dismissAfterOpening.current = false;
    returnFocus.current = button;
    setCardClip(measureCard(button.closest("article")));
    setPhase(reduce ? "ready" : "opening");
    setDetail({ index, direction: 1 });
  }

  function close() {
    if (!detail || phase === "closing") return;
    if (phase === "opening") {
      dismissAfterOpening.current = true;
      return;
    }
    collapse(detail.index);
  }

  function collapse(index: number) {
    const card = stage.current?.querySelector(`[data-experience-card="${index}"]`) ?? null;
    returnFocus.current = card?.querySelector("button") ?? returnFocus.current;

    if (reduce) {
      setDetail(null);
    } else {
      setCardClip(measureCard(card));
      setPhase("closing");
    }
  }

  function finishMovement() {
    setMovement(null);
    if (phase === "closing") {
      setDetail(null);
    } else if (dismissAfterOpening.current && detail) {
      dismissAfterOpening.current = false;
      collapse(detail.index);
      return;
    }
    setPhase("ready");
  }

  function move(direction: Direction) {
    if (phase !== "ready") return;
    setDetail((current) => current && ({
      index: (current.index + direction + cards.length) % cards.length,
      direction,
    }));
  }

  function handlePanelKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (phase !== "ready" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    if (event.target instanceof Element && event.target.closest("[data-experience-slide]")) {
      const control = direction === 1 ? next.current : previous.current;
      control?.focus({ preventScroll: true });
    }
    move(direction);
  }

  const dismissOnOutsideClick = useEffectEvent((event: MouseEvent) => {
    if (event.target instanceof Node && panel.current && !panel.current.contains(event.target)) {
      close();
    }
  });

  useEffect(() => {
    if (!isOpen) return;
    const onClick = (event: MouseEvent) => dismissOnOutsideClick(event);
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [isOpen]);

  return (
    <section id="vzdelani" className="home-section" aria-labelledby="experience-title">
      <h2 id="experience-title" className="font-serif text-5xl text-text lg:text-6xl">
        {copy.title}
      </h2>
      <div className="mt-6 h-px w-56 max-w-full bg-text/10" />

      <div ref={stage} className="relative mt-8">
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2" inert={isOpen}>
          {cards.map((card, index) => {
            const hideText = detail?.index === index && phase !== "ready";

            return (
              <article
                key={card.title}
                data-experience-card={index}
                className={`${cardSurface} flex flex-col items-start rounded-2xl border border-black/10 p-5`}
              >
                <h3 data-card-title className={`font-serif text-2xl leading-tight ${hideText ? "invisible" : ""}`}>{card.title}</h3>
                <span aria-hidden="true" className="mt-2 h-px w-20 shrink-0 bg-black/10" />
                <p data-card-preview className={`mt-2 mb-4 text-sm leading-relaxed text-text/80 ${hideText ? "invisible" : ""}`}>{card.preview}</p>
                <button
                  type="button"
                  className="experience-action mt-auto inline-flex items-baseline gap-1 self-end scroll-mt-24 text-right"
                  onClick={(event) => open(index, event.currentTarget)}
                >
                  {text.details[index]} <span aria-hidden="true">→</span>
                </button>
              </article>
            );
          })}
        </div>

        {detail && (
          <div className="pointer-events-none absolute inset-0 z-10 drop-shadow-[0_8px_14px_rgba(15,23,42,0.12)]">
            <motion.div
              ref={panel}
              className={`${cardSurface} pointer-events-auto absolute inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-2xl border border-black/15`}
              variants={frameVariants}
              custom={cardClip}
              initial={reduce ? false : "card"}
              animate={phase === "closing" ? "card" : "open"}
              transition={reduce ? { duration: 0 } : frameMotion}
              onAnimationComplete={(variant) => {
                if ((phase === "opening" && variant === "open") || (phase === "closing" && variant === "card")) {
                  finishMovement();
                }
              }}
              onKeyDown={handlePanelKeyDown}
            >
              <motion.div
                className="flex items-center justify-between gap-3 px-5 pt-4 sm:px-7"
                style={{ visibility: phase === "ready" ? "visible" : "hidden" }}
                initial={false}
                animate={{ opacity: phase === "ready" ? 1 : 0 }}
                transition={{ duration: phase === "ready" && !reduce ? 0.14 : 0 }}
              >
                <button ref={back} type="button" className="experience-action" onClick={close}>
                  <span aria-hidden="true">←</span> {text.back}
                </button>
                <span role="status" className="shrink-0 text-sm text-text/65">
                  <span className="sr-only">{cards[detail.index].title}, </span>
                  {text.position(detail.index + 1, cards.length)}
                </span>
              </motion.div>

              <div className="relative min-h-0 overflow-hidden">
                <AnimatePresence initial={false} custom={detail.direction}>
                  <ExperienceSlide
                    key={detail.index}
                    card={cards[detail.index]}
                    index={detail.index}
                    direction={detail.direction}
                    reduce={reduce}
                    showText={phase === "ready"}
                  />
                </AnimatePresence>
              </div>

              <div className="flex justify-between gap-4 border-t border-black/10 px-5 py-3 sm:px-7">
                <button ref={previous} type="button" className="experience-action" onClick={() => move(-1)}>
                  <span aria-hidden="true">←</span> {text.previous}
                </button>
                <button ref={next} type="button" className="experience-action" onClick={() => move(1)}>
                  {text.next} <span aria-hidden="true">→</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {movement && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
            <SharedText movement={movement.title} closing={phase === "closing"} />
            <SharedText movement={movement.preview} closing={phase === "closing"} />
          </div>
        )}
      </div>
    </section>
  );
}
