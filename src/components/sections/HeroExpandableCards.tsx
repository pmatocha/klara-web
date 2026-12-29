"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { cardSurface, frameMotion, movingText, SharedText, type MovingText } from "../ui/CardTransition";
import type { HeroLocalization } from "../../lib/types/HeroLocalization";

type Side = "topics" | "location";
type Phase = "opening" | "ready" | "closing";
type LineBox = { x: number; y: number; width: number };
type Movement = {
  title: MovingText;
  line: { from: LineBox; to: LineBox };
  preview: MovingText[];
};

const fullClip = "inset(0px 0px 0px 0px round 1rem)";

function scrollTopFor(element: HTMLElement) {
  const offset = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  return Math.max(0, window.scrollY + element.getBoundingClientRect().top - offset);
}

function lineBox(element: Element, stage: DOMRect): LineBox {
  const box = element.getBoundingClientRect();
  return { x: box.left - stage.left, y: box.top - stage.top, width: box.width };
}

export function HeroExpandableCards({ copy, actions }: {
  copy: HeroLocalization;
  actions: RefObject<HTMLDivElement | null>;
}) {
  const reduce = Boolean(useReducedMotion());
  const [active, setActive] = useState<Side | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [movement, setMovement] = useState<Movement | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const dismissAfterOpening = useRef(false);
  const followView = useRef(false);
  const openingScrollTop = useRef(0);
  const stageHeight = useMotionValue<number | string>("auto");
  const clipPath = useMotionValue(fullClip);
  const showDetails = phase === "ready";
  const isOpen = active !== null;
  const topics = copy.card1Topics;
  const firstTopics = topics.slice(0, 3);

  const cards = {
    topics: { title: copy.card1Title, preview: firstTopics, action: copy.card1Action },
    location: { title: copy.card2Title, preview: [copy.card2Preview], action: copy.card2Action },
  };
  const mapUrl = "https://www.google.com/maps?q=" + encodeURIComponent(copy.whereAddress);

  useLayoutEffect(() => {
    if (!active && opener.current) {
      if (document.activeElement === document.body) opener.current.focus({ preventScroll: true });
      opener.current = null;
    } else if (active && phase === "ready") {
      back.current?.focus({ preventScroll: true });
    }
  }, [active, phase]);

  useLayoutEffect(() => {
    const frame = stage.current;
    if (!frame) return;
    const scrollAnchor = window.matchMedia("(min-width: 48rem)").matches ? actions.current ?? frame : frame;

    function settleView(getTop: () => number) {
      if (!followView.current) return;
      followView.current = false;
      return requestAnimationFrame(() => {
        window.scrollTo({ top: getTop(), behavior: "instant" });
      });
    }

    if (!active) {
      stageHeight.set("auto");
      const scrollFrame = settleView(() => openingScrollTop.current);
      return () => { if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame); };
    }

    const target = panel.current;
    const origin = opener.current;
    const overview = grid.current;
    if (!target || !origin || !overview) return;

    if (phase === "ready") {
      const resize = () => stageHeight.set(target.getBoundingClientRect().height);
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(target);
      const scrollFrame = settleView(() => scrollTopFor(scrollAnchor));
      return () => {
        observer.disconnect();
        if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
      };
    }

    const frameBox = frame.getBoundingClientRect();
    const cardBox = origin.getBoundingClientRect();
    const panelBox = target.getBoundingClientRect();
    const insets = [
      cardBox.top - panelBox.top,
      panelBox.right - cardBox.right,
      panelBox.bottom - cardBox.bottom,
      cardBox.left - panelBox.left,
    ];
    const closing = phase === "closing";
    const source = closing ? target : origin;
    const destination = closing ? origin : target;
    const sourceTitle = source.querySelector("[data-card-title]");
    const destinationTitle = destination.querySelector("[data-card-title]");
    const sourceLine = source.querySelector("[data-card-line]");
    const destinationLine = destination.querySelector("[data-card-line]");
    const sourcePreview = Array.from(source.querySelectorAll("[data-card-preview]"));
    const destinationPreview = Array.from(destination.querySelectorAll("[data-card-preview]"));

    if (sourceTitle && destinationTitle && sourceLine && destinationLine) {
      setMovement({
        title: movingText(sourceTitle, destinationTitle, frameBox, sourceTitle.textContent ?? ""),
        line: { from: lineBox(sourceLine, frameBox), to: lineBox(destinationLine, frameBox) },
        preview: sourcePreview.flatMap((element, index) => {
          const end = destinationPreview[index];
          return end ? [movingText(element, end, frameBox, element.textContent ?? "")] : [];
        }),
      });
    }

    const endHeight = closing ? overview.getBoundingClientRect().height : panelBox.height;
    const fromScrollTop = window.scrollY;

    function stopFollowing() {
      followView.current = false;
    }

    if (followView.current) {
      window.addEventListener("wheel", stopFollowing, { passive: true });
      window.addEventListener("touchmove", stopFollowing, { passive: true });
    }

    const updateFrame = (progress: number) => {
      const remaining = closing ? progress : 1 - progress;
      const edges = insets.map((edge) => `${edge * remaining}px`).join(" ");
      clipPath.set(`inset(${edges} round 1rem)`);
      stageHeight.set(frameBox.height + (endHeight - frameBox.height) * progress);
      if (followView.current) {
        const destinationTop = closing ? openingScrollTop.current : scrollTopFor(scrollAnchor);
        const top = fromScrollTop + (destinationTop - fromScrollTop) * progress;
        window.scrollTo({ top, behavior: "instant" });
      }
    };

    updateFrame(0);
    const animation = animate(0, 1, {
      ...frameMotion,
      onUpdate: updateFrame,
      onComplete: () => {
        setMovement(null);
        if (!closing && dismissAfterOpening.current) {
          dismissAfterOpening.current = false;
          setPhase("closing");
          return;
        }
        if (closing) setActive(null);
        setPhase("ready");
      },
    });

    return () => {
      animation.stop();
      window.removeEventListener("wheel", stopFollowing);
      window.removeEventListener("touchmove", stopFollowing);
    };
  }, [active, phase, stageHeight, clipPath, actions]);

  function open(side: Side, button: HTMLButtonElement) {
    opener.current = button;
    openingScrollTop.current = window.scrollY;
    dismissAfterOpening.current = false;
    followView.current = true;
    setMapReady(false);
    clipPath.set(fullClip);
    setPhase(reduce ? "ready" : "opening");
    setActive(side);
  }

  function close(restoreView = true) {
    if (!active || phase === "closing") return;
    followView.current = restoreView;
    if (phase === "opening") {
      dismissAfterOpening.current = true;
      return;
    }
    if (reduce) setActive(null);
    else setPhase("closing");
  }

  const dismissOnOutsideClick = useEffectEvent((event: MouseEvent) => {
    if (event.target instanceof Node && panel.current && !panel.current.contains(event.target)) {
      const navigating = event.target instanceof Element && Boolean(event.target.closest("a[href]"));
      close(!navigating);
    }
  });

  const dismissOnEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && !event.defaultPrevented) close();
  });

  useEffect(() => {
    if (!isOpen) return;

    const onClick = (event: MouseEvent) => dismissOnOutsideClick(event);
    const onKeyDown = (event: KeyboardEvent) => dismissOnEscape(event);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const hidden = showDetails ? "" : "invisible";
  const reveal = {
    initial: false as const,
    animate: { opacity: showDetails ? 1 : 0 },
    transition: { duration: showDetails && !reduce ? 0.18 : 0 },
  };

  return (
    <motion.div ref={stage} className="hero-card-stage relative isolate scroll-mt-[calc(var(--header-h)+0.75rem)]" style={{ height: stageHeight }}>
      <div ref={grid} className="hero-card-grid grid gap-4" inert={active !== null}>
        {(["topics", "location"] as const).map((side) => {
          const { title, preview, action } = cards[side];
          const hideCardText = active === side && !showDetails ? "invisible" : "";

          return (
            <button
              key={side}
              type="button"
              onClick={(event) => open(side, event.currentTarget)}
              aria-expanded={active === side}
              className={`${cardSurface} group flex min-h-32 cursor-pointer flex-col items-start rounded-2xl border border-black/10 px-6 py-4 text-left text-text transition-colors hover:border-[rgb(var(--primary))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--primary))]`}
            >
              <span data-card-title className={`font-semibold ${hideCardText}`}>{title}</span>
              <span data-card-line aria-hidden="true" className={`mt-2 h-px w-24 shrink-0 bg-black/10 ${hideCardText}`} />
              <span className={`mt-1.5 text-sm font-medium text-text/85 ${hideCardText}`}>
                {preview.map((part, index) => (
                  <span key={part}>
                    {index > 0 && <span aria-hidden="true"> · </span>}
                    <span data-card-preview>{part}</span>
                  </span>
                ))}
              </span>
              <span className="mt-auto inline-flex items-baseline gap-1 self-end pt-2 text-sm font-semibold text-[rgb(var(--primary))] group-hover:underline">
                {action} <span aria-hidden="true">→</span>
              </span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 drop-shadow-[0_8px_14px_rgba(15,23,42,0.12)]">
          <motion.section
            ref={panel}
            aria-label={cards[active].title}
            className={`${cardSurface} pointer-events-auto rounded-2xl border border-black/15 px-6 py-4`}
            style={{ clipPath }}
          >
            <motion.div {...reveal} className={hidden}>
              <button ref={back} type="button" className="experience-action" onClick={() => close()}>
                <span aria-hidden="true">←</span> {copy.cardsBack}
              </button>
            </motion.div>

            <h2 data-card-title className={`mt-2 font-serif text-2xl ${hidden}`}>{cards[active].title}</h2>
            <div data-card-line aria-hidden="true" className={`mt-2 h-px w-24 bg-black/10 ${hidden}`} />

            {active === "topics" ? (
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 pl-4 text-sm leading-relaxed text-text/90 sm:gap-x-8">
                {topics.map((topic, index) => (
                  index < firstTopics.length ? (
                    <li key={topic} className={`list-disc ${hidden}`}>
                      <span data-card-preview>{topic}</span>
                    </li>
                  ) : (
                    <motion.li key={topic} {...reveal} className="list-disc">
                      {topic}
                    </motion.li>
                  )
                ))}
              </ul>
            ) : (
              <>
                <p data-card-preview className={`mt-3 text-sm font-medium ${hidden}`}>{copy.card2Preview}</p>
                <motion.div {...reveal} inert={!showDetails}>
                  <p className="mt-1 text-sm leading-relaxed">{copy.whereAddress}</p>
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-baseline gap-1 text-sm font-semibold text-[rgb(var(--primary))] underline underline-offset-4"
                  >
                    {copy.mapLabel} <span aria-hidden="true">↗</span>
                  </a>
                  <div className="relative mt-3 grid h-[clamp(12rem,32dvh,17rem)] place-items-center overflow-hidden rounded-lg border border-black/10 bg-[rgb(var(--hero))]">
                    {!mapReady && <p role="status" className="px-4 text-sm text-text/75">{copy.mapLoading}</p>}
                    <iframe
                      title={copy.mapLabel}
                      src={mapUrl + "&output=embed"}
                      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200 motion-reduce:transition-none ${mapReady ? "opacity-100" : "opacity-0"}`}
                      loading="eager"
                      tabIndex={-1}
                      aria-hidden="true"
                      referrerPolicy="no-referrer-when-downgrade"
                      onLoad={() => setMapReady(true)}
                    />
                  </div>
                </motion.div>
              </>
            )}
          </motion.section>
        </div>
      )}

      {movement && (
        <div key={phase} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          <SharedText movement={movement.title} closing={phase === "closing"} />
          <motion.span
            className="absolute left-0 top-0 h-px bg-black/10"
            initial={movement.line.from}
            animate={movement.line.to}
            transition={frameMotion}
          />
          {movement.preview.map((item, index) => (
            <SharedText key={index} movement={item} closing={phase === "closing"} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
