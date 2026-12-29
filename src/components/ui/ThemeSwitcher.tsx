"use client";

import { useEffect, useSyncExternalStore } from "react";

type Theme = "theme-a" | "theme-b" | "theme-c";

const THEMES: { id: Theme; label: string }[] = [
  { id: "theme-a", label: "A" },
  { id: "theme-b", label: "B" },
  { id: "theme-c", label: "C" },
];

const defaultTheme: Theme = "theme-a";
const themeChangeEvent = "theme-change";

function readTheme() {
    const saved = window.localStorage.getItem("theme");
    return THEMES.find(({ id }) => id === saved)?.id ?? defaultTheme;
}

function subscribeToTheme(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(themeChangeEvent, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(themeChangeEvent, onChange);
    };
}

function saveTheme(theme: Theme) {
    window.localStorage.setItem("theme", theme);
    window.dispatchEvent(new Event(themeChangeEvent));
}

export function ThemeSwitcher() {
    const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => defaultTheme);

    // apply theme to <html>
    useEffect(() => {
        const root = document.documentElement;

        // remove previous
        root.classList.remove("theme-a", "theme-b", "theme-c");
        root.classList.add(theme);
    }, [theme]);

    return (
        <div className="flex items-center gap-1 rounded-full border border-border bg-surface p-1 text-xs shadow-soft">
            {THEMES.map((t) => (
                <button
                    key={t.id}
                    onClick={() => saveTheme(t.id)}
                    className={`rounded-full px-2 py-1 ${theme === t.id ? "bg-primary text-primaryContrast" : "text-muted hover:bg-bg"
                        }`}
                    aria-label={`Theme ${t.label}`}
                    title={`Theme ${t.label}`}
                >
                    {t.label}
                </button>
            ))}
            <span className="pl-1 pr-2 text-muted">Theme</span>
        </div>
    );
}
