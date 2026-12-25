"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useCallback, useEffect, useId, useState } from "react";

// Finalized D-1a (stroke 52px, sharp corners, optically centered at 256, 256)
const LOGO_D =
  "M 65,70 L 449.77,70 L 263.77,256 L 449.77,442 L 232.23,442 L 62.23,272 L 164.62,169.62 L 238.15,169.62 L 135.77,272 L 253.77,390 L 324.23,390 L 190.23,256 L 324.23,122 L 117,122 Z";

// Exact continuous centerline spine for ribbon-flow mask reveal (strokeWidth=60, butt caps)
const CENTERLINE_D =
  "M 60,96 L 387,96 L 227,256 L 387,416 L 243,416 L 99,272 L 222,149";

const EASE_FLOW: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_ECHO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_TRACE: [number, number, number, number] = [0.65, 0, 0.35, 1];

function SoloIconStage({
  reducedMotion,
  onReplay,
}: {
  reducedMotion: boolean;
  onReplay: () => void;
}) {
  const uid = useId().replace(/:/g, "");
  const crimsonGradId = `kh94-crimson-${uid}`;
  const flowMaskId = `kh94-flow-${uid}`;
  const shapeClipId = `kh94-shape-${uid}`;
  const sheenGradId = `kh94-sheen-${uid}`;

  const [isSettled, setIsSettled] = useState(reducedMotion);
  const [sheenKey, setSheenKey] = useState(0);

  // Pointer-driven ambient glow & tactile 3D tilt (zero re-renders on move)
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);

  const tiltX = useSpring(rawTiltX, { stiffness: 150, damping: 22, mass: 0.6 });
  const tiltY = useSpring(rawTiltY, { stiffness: 150, damping: 22, mass: 0.6 });

  const ambientGlow = useMotionTemplate`radial-gradient(680px circle at ${pointerX}% ${pointerY}%, var(--spotlight), transparent 68%)`;

  useEffect(() => {
    if (reducedMotion) {
      setIsSettled(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsSettled(true);
    }, 2050);

    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      pointerX.set(nx * 100);
      pointerY.set(ny * 100);

      if (isSettled) {
        rawTiltY.set((nx - 0.5) * 14);
        rawTiltX.set((0.5 - ny) * 14);
      }
    },
    [isSettled, pointerX, pointerY, rawTiltX, rawTiltY, reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  }, [rawTiltX, rawTiltY]);

  const handleIconHover = useCallback(() => {
    if (isSettled && !reducedMotion) {
      setSheenKey((prev) => prev + 1);
    }
  }, [isSettled, reducedMotion]);

  return (
    <main
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden select-none p-6"
    >
      {/* Whisper-subtle cursor-reactive radial ambient light */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{ background: ambientGlow }}
        />
      )}

      {/* Soft crimson aura: peaks briefly on lock-in, then breathes gently */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute h-[clamp(180px,42vmin,360px)] w-[clamp(180px,42vmin,360px)] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, var(--aura) 0%, transparent 70%)",
        }}
        initial={
          reducedMotion ? { opacity: 0.7, scale: 1 } : { opacity: 0, scale: 0.68 }
        }
        animate={
          reducedMotion
            ? { opacity: 0.7, scale: 1 }
            : isSettled
              ? { opacity: [0.6, 0.9, 0.6], scale: [0.96, 1.05, 0.96] }
              : { opacity: [0, 0.4, 1, 0.72], scale: [0.68, 0.92, 1.24, 1] }
        }
        transition={
          isSettled && !reducedMotion
            ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
            : {
                duration: 1.9,
                times: [0, 0.56, 0.68, 1],
                ease: EASE_OUT_EXPO,
              }
        }
      />

      {/* Centered Sculptural Emblem Stage */}
      <motion.div
        style={{
          transformPerspective: 1000,
          rotateX: reducedMotion ? 0 : tiltX,
          rotateY: reducedMotion ? 0 : tiltY,
        }}
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.92, opacity: 1 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.05, ease: EASE_OUT_EXPO }}
        className="relative z-10 flex items-center justify-center"
      >
        <motion.button
          type="button"
          onClick={isSettled ? onReplay : undefined}
          onMouseEnter={handleIconHover}
          aria-label="KH94 Icon — replay animation"
          whileHover={isSettled && !reducedMotion ? { scale: 1.04 } : undefined}
          whileTap={isSettled && !reducedMotion ? { scale: 0.965 } : undefined}
          transition={{ type: "spring", stiffness: 280, damping: 22 }}
          className={`relative flex h-[clamp(128px,28vmin,236px)] w-[clamp(128px,28vmin,236px)] items-center justify-center rounded-2xl bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/40 ${
            isSettled ? "cursor-pointer" : "cursor-default"
          }`}
        >
          {/* Beat 1: Architectural calibration brackets */}
          {!reducedMotion && (
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 512 512"
              className="pointer-events-none absolute -inset-[10%] h-[120%] w-[120%]"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{
                opacity: [0, 0.7, 0.7, 0],
                scale: [1.08, 1, 1, 0.97],
              }}
              transition={{
                duration: 1.25,
                times: [0, 0.2, 0.72, 1],
                ease: EASE_OUT_EXPO,
              }}
            >
              <g
                fill="none"
                stroke="var(--hairline)"
                strokeWidth="2.4"
                strokeLinecap="square"
              >
                <path d="M 28 74 L 28 28 L 74 28" />
                <path d="M 438 28 L 484 28 L 484 74" />
                <path d="M 28 438 L 28 484 L 74 484" />
                <path d="M 438 484 L 484 484 L 484 438" />
              </g>
            </motion.svg>
          )}

          {/* Beat 3a: Dual expanding D-1a silhouette echo waves on fill lock-in */}
          {!reducedMotion && (
            <>
              <motion.svg
                aria-hidden="true"
                viewBox="36 36 440 440"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                initial={{ scale: 1, opacity: 0 }}
                animate={{ scale: 1.3, opacity: [0, 0.78, 0] }}
                transition={{
                  delay: 1.17,
                  duration: 0.78,
                  times: [0, 0.14, 1],
                  ease: EASE_ECHO,
                }}
              >
                <path
                  d={LOGO_D}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={3.2}
                  strokeLinejoin="miter"
                  strokeMiterlimit={10}
                />
              </motion.svg>

              <motion.svg
                aria-hidden="true"
                viewBox="36 36 440 440"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                initial={{ scale: 1, opacity: 0 }}
                animate={{ scale: 1.48, opacity: [0, 0.35, 0] }}
                transition={{
                  delay: 1.28,
                  duration: 0.88,
                  times: [0, 0.16, 1],
                  ease: EASE_ECHO,
                }}
              >
                <path
                  d={LOGO_D}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1.8}
                  strokeLinejoin="miter"
                  strokeMiterlimit={10}
                />
              </motion.svg>
            </>
          )}

          {/* Beat 3b: Mechanical lock-in snap wrapper around primary emblem */}
          <motion.div
            className="h-full w-full"
            initial={{ scale: 1 }}
            animate={reducedMotion ? { scale: 1 } : { scale: [1, 1.06, 1] }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    delay: 1.16,
                    duration: 0.54,
                    times: [0, 0.28, 1],
                    ease: EASE_OUT_EXPO,
                  }
            }
          >
            {/* Primary R-3 Crimson D-1a Emblem */}
            <svg
              viewBox="36 36 440 440"
              className="h-full w-full overflow-visible drop-shadow-[0_14px_34px_rgba(225,29,72,0.18)]"
              role="img"
              aria-label="KH94 Emblem"
            >
              <defs>
                {/* Signature R-3 Crimson Gradient */}
                <linearGradient
                  id={crimsonGradId}
                  x1="12%"
                  y1="10%"
                  x2="88%"
                  y2="90%"
                >
                  <stop offset="0%" stopColor="#FB3B64" />
                  <stop offset="55%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#9F1239" />
                </linearGradient>

                {/* Continuous ribbon-flow mask following the exact D-1a centerline */}
                <mask id={flowMaskId} maskUnits="userSpaceOnUse">
                  <rect x="0" y="0" width="512" height="512" fill="black" />
                  <motion.path
                    d={CENTERLINE_D}
                    fill="none"
                    stroke="white"
                    strokeWidth={60}
                    strokeLinejoin="miter"
                    strokeMiterlimit={10}
                    strokeLinecap="butt"
                    initial={{ pathLength: reducedMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.76,
                            delay: 0.42,
                            ease: EASE_FLOW,
                          }
                    }
                  />
                </mask>

                {/* Exact emblem silhouette clip for specular sheen */}
                <clipPath id={shapeClipId}>
                  <path d={LOGO_D} />
                </clipPath>

                <linearGradient
                  id={sheenGradId}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="var(--sheen)" stopOpacity="0" />
                  <stop offset="50%" stopColor="var(--sheen)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--sheen)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Beat 1: Precision crimson contour trace */}
              {!reducedMotion && (
                <motion.path
                  d={LOGO_D}
                  fill="none"
                  stroke={`url(#${crimsonGradId})`}
                  strokeWidth={5.5}
                  strokeLinejoin="miter"
                  strokeMiterlimit={10}
                  initial={{ pathLength: 0, strokeOpacity: 0.9 }}
                  animate={{
                    pathLength: 1,
                    strokeOpacity: [0.9, 0.9, 0],
                  }}
                  transition={{
                    pathLength: {
                      duration: 0.66,
                      delay: 0.04,
                      ease: EASE_TRACE,
                    },
                    strokeOpacity: {
                      duration: 1.2,
                      times: [0, 0.72, 1],
                      ease: "easeOut",
                    },
                  }}
                />
              )}

              {/* Beat 2: Continuous crimson ink flowing along the exact ribbon path */}
              <path
                d={LOGO_D}
                fill={`url(#${crimsonGradId})`}
                mask={`url(#${flowMaskId})`}
              />

              {/* Beat 3c: 45-degree specular sheen sweep (on lock-in + on hover) */}
              {!reducedMotion && (
                <g clipPath={`url(#${shapeClipId})`}>
                  <g transform="translate(256 256) rotate(45)">
                    <motion.rect
                      key={sheenKey}
                      y={-460}
                      width={185}
                      height={920}
                      fill={`url(#${sheenGradId})`}
                      initial={{ x: -560 }}
                      animate={{ x: 560 }}
                      transition={{
                        duration: 0.68,
                        delay: sheenKey === 0 ? 1.18 : 0,
                        ease: EASE_OUT_EXPO,
                      }}
                    />
                  </g>
                </g>
              )}
            </svg>
          </motion.div>
        </motion.button>
      </motion.div>

      {/* Ultra-minimal replay control (appears quietly after settling) */}
      <motion.button
        type="button"
        onClick={onReplay}
        aria-label="Replay animation"
        title="Replay (R)"
        initial={{ opacity: 0, y: 6 }}
        animate={isSettled ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        className={`group fixed bottom-7 z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] tracking-[0.18em] uppercase text-[var(--muted)] transition-colors duration-300 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent/40 ${
          isSettled ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
        }`}
      >
        <svg
          width="11"
          height="11"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-500 ease-out group-hover:-rotate-180"
        >
          <path
            d="M2.5 8a5.5 5.5 0 1 1 1.4 3.68M2.5 12V8.5H6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Replay</span>
      </motion.button>
    </main>
  );
}

export default function Kh94Showcase() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [replayCount, setReplayCount] = useState(0);

  const handleReplay = useCallback(() => {
    setReplayCount((count) => count + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "r" || e.key === "R" || e.key === " ") {
        e.preventDefault();
        handleReplay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleReplay]);

  return (
    <SoloIconStage
      key={replayCount}
      reducedMotion={prefersReducedMotion}
      onReplay={handleReplay}
    />
  );
}
