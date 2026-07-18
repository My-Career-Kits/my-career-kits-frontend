"use client";
import { useEffect, useState } from "react";
import { animate } from "framer-motion";

export function useCountUp(target: number, active: boolean, duration = 1.5) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!active) return;
    const controls = animate(0, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [active, target, duration]);
  return display;
}
