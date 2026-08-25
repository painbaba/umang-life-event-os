"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/store/useApp";

export default function useRevealScroll<T extends HTMLElement = HTMLDivElement>(
  trigger: unknown,
  block: ScrollLogicalPosition = "center"
) {
  const ref = useRef<T | null>(null);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  useEffect(() => {
    if (trigger === null || trigger === undefined || trigger === false) return;
    const t = setTimeout(() => {
      ref.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block,
      });
    }, 150);
    return () => clearTimeout(t);
  }, [trigger, block, reduceMotion]);

  return ref;
}
