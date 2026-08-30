import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "quantum-theme";

/**
 * Document theme.
 *
 * Light is the default and is NOT derived from prefers-color-scheme. The light
 * experience is the brand — white canvas, vivid accents, the 3D world lifted
 * into high key — and a visitor whose OS happens to be in dark mode should
 * still meet that first. Dark is an explicit choice, remembered afterwards.
 *
 * The attribute lives on <html> so section-level data-theme="dark" can override
 * it locally without fighting a body-level rule.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "light";
    return window.localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    /*
     * Keep the browser chrome with the page.
     *
     * index.html declares theme-color as the light background, because that is
     * what the document boots as. Without this it stays light forever — so a
     * visitor who switches to dark gets a near-black page under a white status
     * bar on iOS and a white title bar on desktop Chrome. The seam is only
     * visible on the platforms that paint chrome from this tag, which is
     * exactly why it is easy to ship and never notice.
     *
     * The values are the two --color-background tokens; read from the computed
     * style rather than repeated here, so re-tuning the palette cannot leave
     * this behind.
     */
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (meta) {
      const bg = getComputedStyle(document.documentElement)
        .getPropertyValue("--color-background")
        .trim();
      if (bg) meta.content = bg;
    }

    try {
      window.localStorage.setItem(KEY, theme);
    } catch {
      // Private mode or blocked storage: the theme still applies for this
      // session, it just will not be remembered. Not worth failing over.
    }
  }, [theme]);

  const toggle = useCallback(
    () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    [],
  );

  return { theme, toggle };
}
