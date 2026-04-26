"use client";

import { useEffect, useState } from "react";

export function ReadingProgressBar() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const scrollTop = el.scrollTop;
      const height = el.scrollHeight - el.clientHeight;
      setP(height > 0 ? Math.min(1, scrollTop / height) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className="reading-progress"
      style={{ transform: `scaleX(${p})` }}
      aria-hidden
    />
  );
}
