"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cardSurface } from "../ui/CardTransition";

export function ExperienceHeading({ title, description, infoLabel, visible, interactive, reduce, variant = "detail" }: {
  title: string;
  description?: string;
  infoLabel: string;
  visible: boolean;
  interactive: boolean;
  reduce: boolean;
  variant?: "preview" | "detail";
}) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 0, arrow: 0 });
  const pinned = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const showTooltip = Boolean(description) && interactive && open;

  useLayoutEffect(() => {
    if (!showTooltip) return;
    const container = row.current;
    const button = trigger.current;
    const tooltip = bubble.current;
    if (!container || !button || !tooltip) return;

    const updatePosition = () => {
      const area = container.getBoundingClientRect();
      const icon = button.getBoundingClientRect();
      const width = tooltip.getBoundingClientRect().width;
      const center = icon.left + icon.width / 2 - area.left;
      const left = Math.max(0, Math.min(center - width / 2, area.width - width));
      setPosition({ left, arrow: center - left });
    };

    updatePosition();
    const observer = new ResizeObserver(updatePosition);
    observer.observe(container);
    observer.observe(button);
    observer.observe(tooltip);
    return () => observer.disconnect();
  }, [showTooltip]);

  function closeTooltip() {
    pinned.current = false;
    setOpen(false);
  }

  return (
    <div
      ref={row}
      className="relative flex w-full items-center gap-2"
      onPointerLeave={() => {
        if (!pinned.current && !trigger.current?.matches(":focus-visible")) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && showTooltip) {
          event.stopPropagation();
          closeTooltip();
        }
      }}
    >
      <h3
        data-detail-title={variant === "detail" ? true : undefined}
        data-card-title={variant === "preview" ? true : undefined}
        className={`min-w-0 font-serif ${variant === "detail" ? "text-2xl sm:text-3xl" : "text-2xl leading-tight"} ${visible ? "" : "invisible"}`}
      >
        {title}
      </h3>
      {description && (
        <button
          ref={trigger}
          type="button"
          className={`inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[rgb(var(--primary))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--primary))] ${interactive ? "" : "invisible"}`}
          aria-label={infoLabel}
          aria-describedby={showTooltip ? tooltipId : undefined}
          tabIndex={interactive ? 0 : -1}
          onPointerEnter={(event) => {
            if (interactive && event.pointerType === "mouse") setOpen(true);
          }}
          onFocus={(event) => {
            if (interactive && event.currentTarget.matches(":focus-visible")) setOpen(true);
          }}
          onBlur={closeTooltip}
          onClick={() => {
            pinned.current = !pinned.current;
            setOpen(pinned.current);
          }}
        >
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5m0-8h.01" />
          </svg>
        </button>
      )}

      <AnimatePresence onExitComplete={() => { if (!interactive && open) closeTooltip(); }}>
        {showTooltip && (
          <motion.div
            ref={bubble}
            id={tooltipId}
            role="tooltip"
            className="absolute top-full z-20 w-full max-w-[19rem] pt-2"
            style={{ left: position.left }}
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
          >
            <div className={`${cardSurface} relative rounded-xl border border-black/15 px-3 py-2 text-sm leading-relaxed text-text shadow-[0_6px_18px_rgba(15,23,42,0.12)]`}>
              <span
                aria-hidden="true"
                className={`${cardSurface} absolute -top-[5px] size-2.5 -translate-x-1/2 rotate-45 border-s border-t border-black/15`}
                style={{ left: position.arrow }}
              />
              {description}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
