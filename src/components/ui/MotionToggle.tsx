"use client";

import { useEffect, useState } from "react";

export function MotionToggle() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPaused(document.documentElement.getAttribute("data-motion") === "off");
  }, []);

  function toggle() {
    const next = !paused;
    setPaused(next);
    if (next) document.documentElement.setAttribute("data-motion", "off");
    else document.documentElement.removeAttribute("data-motion");
    try {
      if (next) window.localStorage.setItem("trebel-motion", "off");
      else window.localStorage.removeItem("trebel-motion");
    } catch {}
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={paused} className="hover:text-cream transition-colors">
      {paused ? "Animationen starten" : "Animationen pausieren"}
    </button>
  );
}
