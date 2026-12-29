"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Lang } from "../../lib/i18n";

type NavItem = { href: string; label: string };
const wideNavigation = "(min-width: 40rem)";

export function Header({ lang, nav, name }: {
  lang: Lang;
  nav: NavItem[];
  name: string;
}) {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const [showName, setShowName] = useState(false);
  const navLabel = lang === "cs" ? "Hlavní navigace" : "Main navigation";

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

  useLayoutEffect(() => {
    if (!menuOpen) return;
    menu.current?.scrollTo({ top: 0, behavior: "instant" });
    menu.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const breakpoint = window.matchMedia(wideNavigation);
    const onBreakpoint = () => {
      if (!breakpoint.matches) return;
      const focused = document.activeElement;
      const focusWasInMenu = focused === document.body || header.current?.contains(focused);
      setMenuOpen(false);
      if (focusWasInMenu) header.current?.querySelector<HTMLAnchorElement>(".home-desktop-nav a")?.focus({ preventScroll: true });
    };

    const onOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setMenuOpen(false);
        menuToggle.current?.focus({ preventScroll: true });
        return;
      }

      if (event.key !== "Tab") return;
      const homeLink = header.current?.querySelector<HTMLAnchorElement>(
        '.home-header-avatar:not([inert]), .home-header-name[data-visible="true"]',
      );
      const toggle = menuToggle.current;
      const links = Array.from(menu.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);
      if (!toggle || !links.length) return;
      const items = homeLink ? [homeLink, toggle, ...links] : [toggle, ...links];
      const index = items.findIndex((item) => item === document.activeElement);
      if (index < 0 || (event.shiftKey ? index === 0 : index === items.length - 1)) {
        event.preventDefault();
        (event.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    };

    breakpoint.addEventListener("change", onBreakpoint);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      breakpoint.removeEventListener("change", onBreakpoint);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [menuOpen]);

  function selectSection() {
    setMenuOpen(false);
    menuToggle.current?.focus({ preventScroll: true });
  }

  const languages = (
    <>
      <Link href="/" lang="cs" onClick={() => setMenuOpen(false)} aria-current={lang === "cs" ? "page" : undefined}>CZ</Link>
      <span aria-hidden="true" className="text-black/20">|</span>
      <Link href="/en" lang="en" onClick={() => setMenuOpen(false)} aria-current={lang === "en" ? "page" : undefined}>EN</Link>
    </>
  );

  return (
    <header ref={header} className="home-header" data-scrolled={scrolled} data-menu-open={menuOpen}>
      <div className="home-header-inner">
        <a
          href="#uvod"
          aria-label={lang === "cs" ? "Na úvod" : "Back to top"}
          inert={showName}
          className="home-header-avatar focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={menuOpen ? selectSection : undefined}
        >
          <Image src="/klara-hero.png" alt="" fill sizes="(width < 56rem) or ((width < 70rem) and (orientation: portrait)) 140px, 1px" />
        </a>
        <a
          href="#uvod"
          data-visible={showName}
          inert={!showName}
          className="home-header-name text-sm font-semibold tracking-tight hover:text-[rgb(var(--primary))]"
          onClick={menuOpen ? selectSection : undefined}
        >
          {name}
        </a>
        <nav className="home-desktop-nav items-center whitespace-nowrap" aria-label={navLabel}>
          {nav.map(({ href, label }) => (
            <a key={href} href={href} aria-current={activeHash === href ? "location" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="home-desktop-languages items-center justify-self-end gap-2 text-xs">
          {languages}
        </div>

        <button
          ref={menuToggle}
          type="button"
          className="home-menu-toggle min-h-11 items-center gap-2 justify-self-end rounded-md px-2 text-sm font-semibold text-[rgb(var(--primary))] focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-expanded={menuOpen}
          aria-controls="home-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (lang === "cs" ? "Zavřít" : "Close") : "Menu"}
          <span aria-hidden="true" className="text-lg leading-none">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>

      <nav ref={menu} id="home-mobile-menu" className="home-mobile-menu" aria-label={navLabel} inert={!menuOpen}>
        <div className="home-mobile-menu-content">
          <div className="home-mobile-menu-links">
            {nav.map(({ href, label }) => (
              <a key={href} href={href} aria-current={activeHash === href ? "location" : undefined} onClick={selectSection}>
                {label}
              </a>
            ))}
          </div>
          <div className="home-mobile-languages" role="group" aria-label={lang === "cs" ? "Jazyk" : "Language"}>
            {languages}
          </div>
        </div>
      </nav>
    </header>
  );
}
