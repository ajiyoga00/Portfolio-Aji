"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const BUBBLES = [
  {
    id: 1,
    left: "8%",
    size: 14,
    duration: 15,
    delay: 0,
    drift: 14,
    opacity: 0.45,
  },
  {
    id: 2,
    left: "18%",
    size: 22,
    duration: 19,
    delay: 3,
    drift: -18,
    opacity: 0.36,
  },
  {
    id: 3,
    left: "29%",
    size: 10,
    duration: 13,
    delay: 6,
    drift: 12,
    opacity: 0.5,
  },
  {
    id: 4,
    left: "41%",
    size: 18,
    duration: 17,
    delay: 1.5,
    drift: -14,
    opacity: 0.34,
  },
  {
    id: 5,
    left: "53%",
    size: 12,
    duration: 14,
    delay: 5,
    drift: 16,
    opacity: 0.46,
  },
  {
    id: 6,
    left: "64%",
    size: 26,
    duration: 22,
    delay: 2,
    drift: -20,
    opacity: 0.28,
  },
  {
    id: 7,
    left: "73%",
    size: 14,
    duration: 16,
    delay: 7.5,
    drift: 14,
    opacity: 0.42,
  },
  {
    id: 8,
    left: "82%",
    size: 20,
    duration: 18,
    delay: 4,
    drift: -16,
    opacity: 0.35,
  },
  {
    id: 9,
    left: "91%",
    size: 11,
    duration: 13.5,
    delay: 8.5,
    drift: 10,
    opacity: 0.48,
  },
  {
    id: 10,
    left: "36%",
    size: 24,
    duration: 21,
    delay: 9,
    drift: 18,
    opacity: 0.25,
  },
];

const RIPPLES = [
  {
    id: 1,
    left: "22%",
    top: "24%",
    size: 150,
    duration: 7.5,
    delay: 0,
    repeatDelay: 2.5,
    opacity: 0.52,
  },
  {
    id: 2,
    left: "78%",
    top: "48%",
    size: 190,
    duration: 9,
    delay: 3.2,
    repeatDelay: 3,
    opacity: 0.42,
  },
  {
    id: 3,
    left: "46%",
    top: "78%",
    size: 165,
    duration: 8,
    delay: 5.8,
    repeatDelay: 2.8,
    opacity: 0.46,
  },
];

export default function WaterBackdrop() {
  const [mounted, setMounted] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  const showMotion = mounted && !prefersReduced;

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Lapis 1: Gradasi + /water.jpg bergerak pelan 30 detik (-inset-[6%] agar foto tidak gepeng di layar HP) */}
      <div className="water-bg-layer absolute -inset-[6%]" />

      {/* Lapis 3a: Riak membesar seperti tetesan jatuh ke air */}
      {showMotion &&
        RIPPLES.map((r) => (
          <motion.span
            key={r.id}
            className="absolute rounded-full border border-white/60 dark:border-sky-200/30 shadow-[0_0_12px_rgba(255,255,255,0.25)]"
            style={{
              left: r.left,
              top: r.top,
              width: r.size,
              height: r.size,
              marginLeft: -r.size / 2,
              marginTop: -r.size / 2,
            }}
            initial={{ scale: 0.25, opacity: 0 }}
            animate={{
              scale: [0.25, 1.15, 2.1],
              opacity: [0, r.opacity, 0],
            }}
            transition={{
              duration: r.duration,
              repeat: Infinity,
              repeatDelay: r.repeatDelay,
              delay: r.delay,
              ease: "easeOut",
              times: [0, 0.22, 1],
            }}
          />
        ))}

      {/* Lapis 3b: Gelembung transparan naik pelan sambil bergoyang */}
      {showMotion &&
        BUBBLES.map((b) => (
          <motion.span
            key={b.id}
            className="absolute -bottom-10 rounded-full border border-white/60 dark:border-sky-200/25 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.68),rgba(186,230,253,0.14)_65%,rgba(255,255,255,0.04))]"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
            }}
            initial={{ y: 0, x: 0, opacity: 0, scale: 0.7 }}
            animate={{
              y: "-118vh",
              x: [0, b.drift, -b.drift * 0.6, b.drift * 0.35, 0],
              opacity: [0, b.opacity, b.opacity, b.opacity * 0.75, 0],
              scale: [0.7, 1, 1.04, 0.96, 0.85],
            }}
            transition={{
              y: {
                duration: b.duration,
                repeat: Infinity,
                delay: b.delay,
                ease: "linear",
              },
              x: {
                duration: b.duration,
                repeat: Infinity,
                delay: b.delay,
                ease: "easeInOut",
              },
              opacity: {
                duration: b.duration,
                repeat: Infinity,
                delay: b.delay,
                ease: "easeInOut",
                times: [0, 0.12, 0.55, 0.85, 1],
              },
              scale: {
                duration: b.duration,
                repeat: Infinity,
                delay: b.delay,
                ease: "easeInOut",
              },
            }}
          />
        ))}
    </div>
  );
}
