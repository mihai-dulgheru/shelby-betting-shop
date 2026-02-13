"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import HorseRace from "./components/HorseRace";

type Phase = "intro" | "racing" | "victory";

const HORSES = ["Grace's Secret", "Tommy's Strategy", "The Red Right Hand"];

const HORSE_DESCRIPTIONS: Record<string, string> = {
  "Grace's Secret":
    "A thoroughbred of Irish descent. Elegant, fast, and full of surprises.",
  "Tommy's Strategy":
    "Cold-blooded focus. Calculated pace. Never loses when it matters.",
  "The Red Right Hand":
    "Dark horse. Raw power. The devil's own jockey rides this one.",
};

const HORSE_ODDS: Record<string, string> = {
  "Grace's Secret": "3/1",
  "Tommy's Strategy": "2/1",
  "The Red Right Hand": "5/1",
};

/* ── Gold Confetti Particle System ── */
function spawnConfetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  interface Particle {
    x: number;
    y: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    rotation: number;
    rotationSpeed: number;
    color: string;
    opacity: number;
  }

  const particles: Particle[] = [];
  const goldColors = [
    "#d4a853",
    "#f0d080",
    "#a67c30",
    "#ffd700",
    "#e8c84a",
    "#c5a03f",
    "#b8860b",
    "#daa520",
  ];

  for (let i = 0; i < 200; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height,
      w: 4 + Math.random() * 8,
      h: 6 + Math.random() * 12,
      vx: (Math.random() - 0.5) * 4,
      vy: 2 + Math.random() * 4,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      color: goldColors[Math.floor(Math.random() * goldColors.length)],
      opacity: 0.7 + Math.random() * 0.3,
    });
  }

  let frame: number;
  function animate() {
    ctx!.clearRect(0, 0, canvas.width, canvas.height);

    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.001;

      if (p.y < canvas.height + 50 && p.opacity > 0) {
        alive = true;
        ctx!.save();
        ctx!.translate(p.x, p.y);
        ctx!.rotate(p.rotation);
        ctx!.globalAlpha = p.opacity;
        ctx!.fillStyle = p.color;
        ctx!.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx!.restore();
      }
    }

    if (alive) {
      frame = requestAnimationFrame(animate);
    }
  }

  animate();
  return () => cancelAnimationFrame(frame);
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [selectedHorse, setSelectedHorse] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio("/sounds/peaky-theme.mp3");
    audio.volume = 0.34;
    audio.loop = true;
    audioRef.current = audio;

    audio.play().catch(() => {
      const handleInteraction = () => {
        audio.play().catch(() => {});
        document.removeEventListener("click", handleInteraction);
        document.removeEventListener("mousedown", handleInteraction);
        document.removeEventListener("pointerdown", handleInteraction);
        document.removeEventListener("keydown", handleInteraction);
        document.removeEventListener("keypress", handleInteraction);
        document.removeEventListener("touchstart", handleInteraction);
        document.removeEventListener("touchend", handleInteraction);
      };
      document.addEventListener("click", handleInteraction, { once: true });
      document.addEventListener("mousedown", handleInteraction, {
        once: true,
      });
      document.addEventListener("pointerdown", handleInteraction, {
        once: true,
      });
      document.addEventListener("keydown", handleInteraction, { once: true });
      document.addEventListener("keypress", handleInteraction, {
        once: true,
      });
      document.addEventListener("touchstart", handleInteraction, {
        once: true,
      });
      document.addEventListener("touchend", handleInteraction, {
        once: true,
      });
    });

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  const handleSelectHorse = useCallback((horse: string) => {
    setSelectedHorse(horse);
    setTimeout(() => {
      setPhase("racing");
    }, 800);
  }, []);

  const handleRaceComplete = useCallback(() => {
    setPhase("victory");
  }, []);

  const handleSealTheDeal = useCallback(() => {
    setShowConfetti(true);
    if (canvasRef.current) {
      spawnConfetti(canvasRef.current);
    }
  }, []);

  // Handle window resize for confetti canvas
  useEffect(() => {
    if (!showConfetti || !canvasRef.current) return;
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [showConfetti]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-black/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]" />
      </div>

      {showConfetti && <canvas ref={canvasRef} className="confetti-canvas" />}

      <AnimatePresence mode="wait">
        {phase === "intro" && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 mx-auto w-full max-w-4xl"
          >
            <motion.div
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="mb-10 text-center"
            >
              <h1 className="text-glow font-heading text-4xl leading-tight font-black tracking-widest text-amber-500 uppercase md:text-6xl lg:text-7xl">
                By Order of the
                <br />
                <span className="text-5xl tracking-wide md:text-7xl lg:text-8xl">
                  Peaky Blinders
                </span>
              </h1>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className="ornament my-6"
              >
                <span className="font-ui text-xs tracking-[0.4em] text-amber-500/60 uppercase md:text-sm">
                  The Shelby Betting Shop — Est. 1919
                </span>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className="font-heading mx-auto max-w-lg text-lg text-slate-300 italic md:text-xl"
              >
                &ldquo;Place your wager, love. The races await.&rdquo;
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6, duration: 0.6 }}
              className="mb-6 text-center"
            >
              <p className="font-ui text-sm tracking-[0.3em] text-slate-400 uppercase">
                Choose Your Horse
              </p>
            </motion.div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {HORSES.map((horse, index) => (
                <motion.button
                  key={horse}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 1.8 + index * 0.2,
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                  whileHover={{ scale: 1.03, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectHorse(horse)}
                  disabled={selectedHorse !== null}
                  className={`betting-slip cursor-pointer rounded-lg p-6 text-left disabled:cursor-not-allowed ${
                    selectedHorse === horse ? "selected" : ""
                  }`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-ui text-xs tracking-widest text-amber-500/60 uppercase">
                      Lane {index + 1}
                    </span>
                  </div>

                  <h3 className="text-glow font-heading mb-2 text-xl font-bold text-amber-500 md:text-2xl">
                    {horse}
                  </h3>

                  <p className="font-heading mb-4 text-sm leading-relaxed text-amber-200/70 italic">
                    {HORSE_DESCRIPTIONS[horse]}
                  </p>

                  <div className="flex items-center justify-between border-t border-amber-500/10 pt-3">
                    <div>
                      <span className="font-ui block text-[10px] tracking-wider text-slate-400 uppercase">
                        Odds
                      </span>
                      <span className="font-ui text-lg font-bold text-amber-500">
                        {HORSE_ODDS[horse]}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-ui block text-[10px] tracking-wider text-slate-400 uppercase">
                        Wager
                      </span>
                      <span className="font-ui text-sm text-amber-500/80">
                        Your Heart
                      </span>
                    </div>
                  </div>

                  {selectedHorse === horse && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center rounded-lg bg-slate-950/60"
                    >
                      <span className="font-ui text-xl font-bold tracking-widest text-amber-500 uppercase">
                        WAGER PLACED
                      </span>
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.6, duration: 0.8 }}
              className="font-ui mt-8 text-center text-xs tracking-wider text-slate-500"
            >
              SHELBY COMPANY LTD. — ALL BETS ARE FINAL — MANAGEMENT ACCEPTS NO
              RESPONSIBILITY FOR BROKEN HEARTS
            </motion.p>
          </motion.div>
        )}

        {/* ── Phase 2: The Race ── */}
        {phase === "racing" && selectedHorse && (
          <motion.div
            key="racing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="flex w-full items-center justify-center"
          >
            <HorseRace
              selectedHorse={selectedHorse}
              horses={HORSES}
              onRaceComplete={handleRaceComplete}
            />
          </motion.div>
        )}

        {/* ── Phase 3: The Victory ── */}
        {phase === "victory" && (
          <motion.div
            key="victory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="relative z-10 mx-auto w-full max-w-3xl text-center"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mb-10"
            >
              <h1 className="text-glow font-heading mb-4 text-3xl leading-tight font-black tracking-widest text-amber-500 uppercase md:text-5xl lg:text-6xl">
                WINNER
              </h1>

              <div className="ornament mb-4">
                <span className="font-ui text-sm font-bold tracking-[0.4em] text-amber-500 uppercase md:text-base">
                  By Order of the Peaky Blinders
                </span>
              </div>

              <p className="font-heading text-lg text-slate-300 italic">
                &ldquo;{selectedHorse}&rdquo; crosses the line in first!
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 50, opacity: 0, rotateX: 15 }}
              animate={{ y: 0, opacity: 1, rotateX: 0 }}
              transition={{ delay: 0.6, duration: 1, ease: "easeOut" }}
              className="contract relative mx-auto max-w-xl rounded-lg p-8 shadow-2xl md:p-12"
            >
              <div className="absolute -top-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-red-800 bg-red-900 shadow-lg">
                <span className="font-heading text-xs font-bold text-amber-200">
                  SB
                </span>
              </div>

              <div className="absolute top-3 left-3 h-6 w-6 border-t-2 border-l-2 border-amber-800/40" />
              <div className="absolute top-3 right-3 h-6 w-6 border-t-2 border-r-2 border-amber-800/40" />
              <div className="absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 border-amber-800/40" />
              <div className="absolute right-3 bottom-3 h-6 w-6 border-r-2 border-b-2 border-amber-800/40" />

              <p className="font-ui mb-6 text-[10px] tracking-[0.4em] text-amber-900/80 uppercase md:text-xs">
                Official Contract — Shelby Company Ltd.
              </p>

              <p className="text-ink font-heading mb-6 text-base leading-relaxed md:text-lg">
                It is hereby agreed that{" "}
                <span className="border-b border-amber-800/40 font-bold text-amber-900 italic">
                  Mihai
                </span>{" "}
                belongs to{" "}
                <span className="border-b border-amber-800/40 font-bold text-amber-900 italic">
                  Ana
                </span>{" "}
                this Valentine&apos;s Day.
                <br />
                <br />
                No refunds. No negotiations. No exceptions.
              </p>

              <div className="mt-4 border-t border-amber-800/30 pt-4">
                <p className="font-heading mb-1 text-sm text-amber-800/70 italic">
                  Signed,
                </p>
                <p className="font-heading text-xl font-bold text-amber-950 md:text-2xl">
                  Thomas Shelby
                </p>
                <p className="font-ui mt-1 text-[10px] tracking-[0.3em] text-amber-800/60 uppercase">
                  Director — Shelby Company Ltd.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.6 }}
              className="mt-10"
            >
              {!showConfetti ? (
                <button
                  onClick={handleSealTheDeal}
                  className="btn-gold cursor-pointer rounded-sm px-10 py-4 text-sm md:text-base"
                >
                  SEAL THE DEAL
                </button>
              ) : (
                <motion.p
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-glow font-heading text-xl text-amber-500 italic md:text-2xl"
                >
                  &ldquo;In the bleak midwinter... you are my warmth.&rdquo;
                  <br />
                  <span className="text-sm text-slate-300 not-italic">
                    Happy Valentine&apos;s Day!
                  </span>
                </motion.p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
