"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

type Props = {
  src: string;
  alt: string;
  onDone?: () => void;
};

export function HeroRightPanel({ src, alt, onDone }: Props) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 480], [1, 0.88]);
  const x = useTransform(scrollY, [0, 480], [0, 24]);

  return (
    <div className="home-portrait">
      <div className="home-portrait-sticky">
        <motion.div
          className="home-portrait-image"
          style={reduce ? undefined : { scale, x }}
        >
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.4 }}
            onAnimationComplete={onDone}
          >
            <div className="pointer-events-none absolute -bottom-4 left-1/2 h-20 w-[80%] -translate-x-1/2 rounded-full bg-black/25 opacity-25 blur-2xl" />
            <Image
              src={src}
              alt={alt}
              fill
              priority
              sizes="(70rem <= width < 90rem) and (orientation: landscape) and (pointer: coarse) min(52vw, 90dvh, 42rem), (min-width: 70rem) or ((min-width: 56rem) and (orientation: landscape)) min(max(46vw, 18vw + 312px), 90dvh, 42rem), 1px"
              className="select-none object-contain object-bottom [filter:drop-shadow(0_18px_30px_rgba(0,0,0,0.14))] [transform:translateZ(0)]"
            />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
