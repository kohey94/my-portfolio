"use client";

import {
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useCallback, useEffect, useId, useState } from "react";

const LOGO_D =
  "M 0,0 L 128,128 L 0,256 L 256,512 H 512 L 256,256 L 512,0 H 256 Z";

const BRAND_LETTERS = ["K", "H", "9", "4"] as const;

const EASE_SHARP: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_TRACE: [number, number, number, number] = [0.65, 0, 0.35, 1];

type Phase = "mark" | "lockup" | "settled";

function LogoMark({
  reducedMotion,
  sheenKey,
}: {
  reducedMotion: boolean;
  sheenKey: number;
}) {
  const uid = useId().replace(/:/g, "");
  const wipeClipId = `kh94-wipe-${uid}`;
  const shapeClipId = `kh94-shape-${uid}`;
  const sheenGradId = `kh94-sheen-${uid}`;

  return (
    <div className="relative h-[clamp(52px,10.5vmin,92px)] w-[clamp(52px,10.5vmin,92px)] shrink-0">
      {/* Subtle architectural corner registration marks that vanish once solidified */}
      {!reducedMotion && (
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute -inset-[18%] h-[136%] w-[136%]"
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{
            opacity: [0, 0.42, 0.42, 0],
            scale: [1.1, 1, 1, 0.96],
          }}
          transition={{
            duration: 0.95,
            times: [0, 0.24, 0.72, 1],
            ease: EASE_OUT_EXPO,
          }}
        >
          <g
            fill="none"
            stroke="var(--hairline)"
            strokeWidth="0.9"
            strokeLinecap="square"
          >
            <path d="M 4 14 L 4 4 L 14 4" />
            <path d="M 86 4 L 96 4 L 96 14" />
            <path d="M 4 86 L 4 96 L 14 96" />
            <path d="M 86 96 L 96 96 L 96 86" />
          </g>
        </motion.svg>
      )}

      {/* Primary KH94 Geometric Emblem */}
      <motion.svg
        viewBox="-16 -16 544 544"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="KH94 Logo"
        initial={reducedMotion ? { opacity: 1 } : { scale: 0.93 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
      >
        <defs>
          {/* 45-degree diagonal ink wipe matching the emblem's exact geometry */}
          <clipPath id={wipeClipId} transform="translate(256 256) rotate(45)">
            <motion.rect
              x={-410}
              y={-410}
              height={820}
              initial={{ width: reducedMotion ? 820 : 0 }}
              animate={{ width: 820 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.52,
                      delay: 0.44,
                      ease: EASE_SHARP,
                    }
              }
            />
          </clipPath>

          {/* Exact emblem silhouette clip for specular sheen */}
          <clipPath id={shapeClipId}>
            <path d={LOGO_D} />
          </clipPath>

          <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--sheen)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--sheen)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--sheen)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Beat 1: Precision wireframe trace */}
        {!reducedMotion && (
          <motion.path
            d={LOGO_D}
            fill="none"
            stroke="currentColor"
            strokeWidth={12}
            strokeLinejoin="miter"
            strokeMiterlimit={10}
            initial={{ pathLength: 0, strokeOpacity: 0.9 }}
            animate={{
              pathLength: 1,
              strokeOpacity: [0.9, 0.9, 0],
            }}
            transition={{
              pathLength: {
                duration: 0.64,
                delay: 0.04,
                ease: EASE_TRACE,
              },
              strokeOpacity: {
                duration: 0.94,
                times: [0, 0.72, 1],
                ease: "easeOut",
              },
            }}
          />
        )}

        {/* Beat 2: 45-degree solid ink sweep */}
        <g clipPath={`url(#${wipeClipId})`}>
          <path d={LOGO_D} fill="currentColor" />
        </g>

        {/* Specular 45-degree sheen glint (intro finish + on hover) */}
        {!reducedMotion && (
          <g clipPath={`url(#${shapeClipId})`}>
            <g transform="translate(256 256) rotate(45)">
              <motion.rect
                key={sheenKey}
                y={-460}
                width={190}
                height={920}
                fill={`url(#${sheenGradId})`}
                initial={{ x: -560 }}
                animate={{ x: 560 }}
                transition={{
                  duration: 0.68,
                  delay: sheenKey === 0 ? 0.84 : 0,
                  ease: EASE_OUT_EXPO,
                }}
              />
            </g>
          </g>
        )}
      </motion.svg>
    </div>
  );
}

function Kh94Stage({
  reducedMotion,
  onReplay,
}: {
  reducedMotion: boolean;
  onReplay: () => void;
}) {
  const [phase, setPhase] = useState<Phase>(reducedMotion ? "settled" : "mark");
  const [sheenKey, setSheenKey] = useState(0);

  // Pointer-driven ambient light & subtle 3D tilt (zero re-renders on move)
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);

  const tiltX = useSpring(rawTiltX, { stiffness: 150, damping: 24, mass: 0.6 });
  const tiltY = useSpring(rawTiltY, { stiffness: 150, damping: 24, mass: 0.6 });

  const ambientGlow = useMotionTemplate`radial-gradient(640px circle at ${pointerX}% ${pointerY}%, var(--spotlight), transparent 68%)`;

  useEffect(() => {
    if (reducedMotion) {
      setPhase("settled");
      return;
    }

    const lockupTimer = window.setTimeout(() => {
      setPhase("lockup");
    }, 920);

    const settledTimer = window.setTimeout(() => {
      setPhase("settled");
    }, 1820);

    return () => {
      window.clearTimeout(lockupTimer);
      window.clearTimeout(settledTimer);
    };
  }, [reducedMotion]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      pointerX.set(nx * 100);
      pointerY.set(ny * 100);

      if (phase === "settled") {
        rawTiltY.set((nx - 0.5) * 8);
        rawTiltX.set((0.5 - ny) * 8);
      }
    },
    [phase, pointerX, pointerY, rawTiltX, rawTiltY, reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  }, [rawTiltX, rawTiltY]);

  const handleLockupHover = useCallback(() => {
    if (phase === "settled" && !reducedMotion) {
      setSheenKey((prev) => prev + 1);
    }
  }, [phase, reducedMotion]);

  const showLockup = phase === "lockup" || phase === "settled";
  const isSettled = phase === "settled";

  return (
    <main
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden select-none px-6"
    >
      {/* Whisper-subtle cursor-reactive radial ambient light */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{ background: ambientGlow }}
        />
      )}

      {/* Center Stage with subtle 3D perspective after settling */}
      <motion.div
        style={{
          transformPerspective: 1100,
          rotateX: reducedMotion ? 0 : tiltX,
          rotateY: reducedMotion ? 0 : tiltY,
        }}
        initial={reducedMotion ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 flex items-center justify-center"
      >
        <LayoutGroup>
          <motion.button
            type="button"
            onClick={isSettled ? onReplay : undefined}
            onMouseEnter={handleLockupHover}
            aria-label="KH94 — replay animation"
            whileHover={isSettled && !reducedMotion ? { scale: 1.02 } : undefined}
            whileTap={isSettled && !reducedMotion ? { scale: 0.985 } : undefined}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`group flex items-center justify-center bg-transparent p-2 text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30 rounded-sm ${
              isSettled ? "cursor-pointer" : "cursor-default"
            }`}
          >
            {/* Logo smoothly glides from dead center to left lockup position */}
            <motion.div
              layout="position"
              transition={{
                layout: {
                  duration: 0.72,
                  ease: EASE_SHARP,
                },
              }}
            >
              <LogoMark reducedMotion={reducedMotion} sheenKey={sheenKey} />
            </motion.div>

            {/* Beat 3: Hairline seam + Masked character reveal */}
            {showLockup && (
              <div className="flex items-center">
                {/* Temporary architectural hairline divider that opens and retracts */}
                <div className="relative mx-[clamp(14px,3vmin,26px)] flex h-[clamp(38px,8.5vmin,74px)] w-px items-center justify-center">
                  {!reducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      className="block h-full w-px bg-[var(--hairline)]"
                      initial={{ scaleY: 0, opacity: 0 }}
                      animate={{
                        scaleY: [0, 1, 1, 0],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 0.82,
                        delay: 0.1,
                        times: [0, 0.24, 0.68, 1],
                        ease: EASE_SHARP,
                      }}
                    />
                  )}
                </div>

                {/* Masked kinetic wordmark */}
                <h1
                  aria-label="KH94"
                  className="m-0 flex items-baseline overflow-hidden py-1 font-display text-[clamp(36px,8.2vmin,82px)] font-semibold leading-none tracking-[0.12em] tabular-nums"
                  style={{ marginRight: "-0.12em" }}
                >
                  {BRAND_LETTERS.map((char, index) => (
                    <motion.span
                      key={char}
                      aria-hidden="true"
                      className="inline-block will-change-transform"
                      initial={
                        reducedMotion
                          ? { y: "0%", opacity: 1, filter: "blur(0px)" }
                          : { y: "115%", opacity: 0, filter: "blur(5px)" }
                      }
                      animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.64,
                              delay: 0.18 + index * 0.055,
                              ease: EASE_OUT_EXPO,
                            }
                      }
                    >
                      {char}
                    </motion.span>
                  ))}
                </h1>
              </div>
            )}
          </motion.button>
        </LayoutGroup>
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
        className={`group fixed bottom-7 z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] tracking-[0.18em] uppercase text-[var(--muted)] transition-colors duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30 ${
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
    <Kh94Stage
      key={replayCount}
      reducedMotion={prefersReducedMotion}
      onReplay={handleReplay}
    />
  );
}
