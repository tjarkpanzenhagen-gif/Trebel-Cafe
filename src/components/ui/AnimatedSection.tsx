"use client";

import type { ReactNode } from "react";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** For content visible on load: fades in through CSS alone, without waiting for JavaScript. */
  immediate?: boolean;
}

let observer: IntersectionObserver | undefined;

function revealOnScroll(node: HTMLDivElement) {
  const shared = (observer ??= new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-revealed", "");
        shared.unobserve(target);
      }
    },
    { rootMargin: "-80px" }
  ));
  shared.observe(node);
  return () => shared.unobserve(node);
}

export default function AnimatedSection({
  children,
  className = "",
  delay = 0,
  immediate = false,
}: AnimatedSectionProps) {
  if (immediate) return <div className={`animate-fade-in-up ${className}`}>{children}</div>;
  return (
    <div
      ref={revealOnScroll}
      data-reveal=""
      className={className}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
