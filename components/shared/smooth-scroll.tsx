"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * Inertial scrolling for the whole document.
 *
 * Lenis drives `window.scrollTo` on its own rAF loop and emits real scroll
 * events, so Framer's `useScroll` keeps working untouched — the parallax reads
 * from the same eased position the user sees, which is what makes scroll-linked
 * motion feel expensive rather than twitchy.
 *
 * Held on `window.__lenis` so imperative callers (back-to-top) can reach it
 * without threading a context through the tree for a single consumer.
 */
declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export default function SmoothScroll() {
  const pathname = usePathname();

  // Every visit starts at the top. Browsers restore scroll on back/forward and
  // Lenis keeps its own position, so both have to be told.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    // Hijacking the scroller is exactly what someone with vestibular issues
    // has asked us not to do. Leave the native scroller alone for them.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 0.9,
      // One wheel notch should cover real ground — the page is long by design
      // and 1.0 made it a chore to get through.
      wheelMultiplier: 1.7,
      // Gentle exponential settle — long tail, no bounce.
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.6,
      // Native inertia on touch already feels right; smoothing it fights the OS.
      syncTouch: false,
      anchors: { offset: -80 },
    });

    window.__lenis = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}

/** Scroll to top through Lenis when it is running, natively when it isn't. */
export function scrollToTop() {
  const lenis = typeof window !== "undefined" ? window.__lenis : undefined;
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.4 });
    return;
  }
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}
