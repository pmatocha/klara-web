"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../lib/i18n";

type NavItem = { href: string; label: string };

export function Header({ lang, nav, name }: {
  lang: Lang;
  nav: NavItem[];
  name: string;
}) {
  const header = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const [showName, setShowName] = useState(false);

  useEffect(() => {
    const heroTitle = document.getElementById("hero-title");
    const sections = nav.flatMap(({ href }) => {
      const section = document.getElementById(href.slice(1));
      return section ? [{ href, section }] : [];
    });

    const update = () => {
      setScrolled(window.scrollY > 24);
      const headerBottom = header.current?.getBoundingClientRect().bottom ?? 64;
      setShowName(!heroTitle || heroTitle.getBoundingClientRect().top <= headerBottom);
      const readingLine = headerBottom + 32;
      const active = sections.findLast(({ section }) =>
        section.getBoundingClientRect().top <= readingLine
      );
      const atBottom = window.scrollY > 24 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActiveHash((atBottom ? sections.at(-1) : active)?.href ?? "");
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [nav]);

  return (
    <header
      ref={header}
      className="home-header"
      data-scrolled={scrolled}
    >
      <div className="home-header-inner">
        <a
          href="#uvod"
          data-visible={showName}
          className="home-header-name text-sm font-semibold tracking-tight hover:text-[rgb(var(--primary))]"
        >
          {name}
        </a>
        <nav className="hidden items-center gap-4 whitespace-nowrap md:flex lg:gap-6" aria-label={lang === "cs" ? "Hlavní navigace" : "Main navigation"}>
          {nav.map(({ href, label }) => (
            <a key={href} href={href} aria-current={activeHash === href ? "location" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center justify-self-end gap-2 text-xs">
          <Link href="/" lang="cs" aria-current={lang === "cs" ? "page" : undefined}>CZ</Link>
          <span aria-hidden="true" className="text-black/20">|</span>
          <Link href="/en" lang="en" aria-current={lang === "en" ? "page" : undefined}>EN</Link>
        </div>
      </div>
    </header>
  );
}
