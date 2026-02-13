"use client";

import { animate, motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface HorseRaceProps {
  selectedHorse: string;
  horses: string[];
  onRaceComplete: () => void;
}

const HORSE_GLOWS: Record<number, string> = {
  0: "drop-shadow(0 0 8px #d4a853) drop-shadow(0 0 18px rgba(212,168,83,0.5)) drop-shadow(0 0 3px rgba(212,168,83,0.8))",
  1: "drop-shadow(0 0 8px #c0c0c0) drop-shadow(0 0 18px rgba(192,192,192,0.5)) drop-shadow(0 0 3px rgba(192,192,192,0.8))",
  2: "drop-shadow(0 0 8px #cd7f32) drop-shadow(0 0 18px rgba(205,127,50,0.5)) drop-shadow(0 0 3px rgba(205,127,50,0.8))",
};

const RACE_DURATION = 9;

const commentaryLines = [
  "And they're off!",
  "Neck and neck down the straight...",
  "Coming to the final stretch!",
  "LOOK AT THAT BURST OF SPEED!",
];

export default function HorseRace({
  selectedHorse,
  horses,
  onRaceComplete,
}: HorseRaceProps) {
  const [commentary, setCommentary] = useState(
    "The horses are at the gates...",
  );
  const [raceFinished, setRaceFinished] = useState(false);
  const horseRefs = useRef<(HTMLDivElement | null)[]>([]);
  const selectedIndex = horses.indexOf(selectedHorse);
  const hasStarted = useRef(false);

  const setHorseRef = useCallback(
    (index: number) => (el: HTMLDivElement | null) => {
      horseRefs.current[index] = el;
    },
    [],
  );

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const commentaryTimers: ReturnType<typeof setTimeout>[] = [];
    const cleanups: (() => void)[] = [];

    const timer = setTimeout(() => {
      commentaryLines.forEach((line, i) => {
        commentaryTimers.push(
          setTimeout(
            () => {
              setCommentary(line);
            },
            (i * RACE_DURATION * 1000) / commentaryLines.length,
          ),
        );
      });

      horses.forEach((_, index) => {
        const el = horseRefs.current[index];
        if (!el) return;

        const isWinner = index === selectedIndex;

        if (isWinner) {
          const ctrl = animate(0, 100, {
            duration: RACE_DURATION,
            ease: [0.45, 0.0, 0.15, 1.0],
            onUpdate: (v) => {
              let mapped: number;
              const t = v / 100;
              if (t < 0.8) {
                mapped = (t / 0.8) * 38;
              } else {
                mapped = 38 + ((t - 0.8) / 0.2) * 62;
              }
              el.style.transform = `translateX(${mapped}cqw)`;
            },
            onComplete: () => {
              setRaceFinished(true);
              setTimeout(() => onRaceComplete(), 1500);
            },
          });
          cleanups.push(() => ctrl.stop());
        } else {
          const finalPercent = 58 + Math.random() * 12;
          const ctrl = animate(0, 100, {
            duration: RACE_DURATION,
            ease: [0.25, 0.46, 0.45, 0.94],
            onUpdate: (v) => {
              const t = v / 100;
              let mapped: number;
              if (t < 0.65) {
                mapped = (t / 0.65) * finalPercent * 0.75;
              } else {
                mapped =
                  finalPercent * 0.75 +
                  ((t - 0.65) / 0.35) * finalPercent * 0.25;
              }
              el.style.transform = `translateX(${mapped}cqw)`;
            },
          });
          cleanups.push(() => ctrl.stop());
        }
      });
    }, 1200);

    return () => {
      clearTimeout(timer);
      commentaryTimers.forEach(clearTimeout);
      cleanups.forEach((fn) => fn());
      hasStarted.current = false;
    };
  }, [horses, selectedIndex, onRaceComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="relative z-10 mx-auto w-full max-w-5xl px-4"
    >
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="mb-8 text-center"
      >
        <h2 className="text-glow font-heading text-2xl font-bold tracking-widest text-amber-500 uppercase md:text-4xl">
          The Shelby Stakes
        </h2>
        <div className="ornament my-3">
          <span className="font-ui text-sm tracking-[0.3em] text-amber-500/60 uppercase">
            Birmingham Hippodrome
          </span>
        </div>
      </motion.div>

      <div className="mb-6 h-8 text-center">
        <motion.p
          key={commentary}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="font-heading text-lg text-amber-500/80 italic"
        >
          {raceFinished ? `${selectedHorse} WINS IT!` : `"${commentary}"`}
        </motion.p>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-amber-500/20 bg-slate-950/80 backdrop-blur-sm">
        <div>
          {horses.map((horse, index) => (
            <div
              key={horse}
              className="race-lane relative flex h-24 items-center md:h-28"
              style={{ containerType: "inline-size" }}
            >
              <div className="absolute top-0 bottom-0 left-0 z-10 flex w-12 items-center justify-center border-r border-amber-500/20 bg-slate-950/70 md:w-16">
                <span className="font-ui text-lg font-bold text-amber-500/70 md:text-xl">
                  {index + 1}
                </span>
              </div>

              <div className="absolute top-2 left-14 z-10 md:left-20">
                <span
                  className={`font-ui text-xs tracking-wider uppercase md:text-sm ${
                    index === selectedIndex
                      ? "font-bold text-amber-500"
                      : "text-slate-400"
                  }`}
                >
                  {horse}
                  {index === selectedIndex && " ★"}
                </span>
              </div>

              <div className="absolute inset-0 flex">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 border-r border-dashed border-amber-500/10"
                  />
                ))}
              </div>

              <div
                ref={setHorseRef(index)}
                className="absolute left-12 z-20 flex items-center md:left-16"
                style={{ transform: "translateX(0)" }}
              >
                <div
                  className={`transform ${
                    index === selectedIndex ? "scale-110" : "scale-100"
                  }`}
                >
                  <Image
                    src="/racer-silhouette.png"
                    alt={horse}
                    width={80}
                    height={50}
                    className="object-contain"
                    style={{ filter: HORSE_GLOWS[index] ?? HORSE_GLOWS[0] }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="finish-line absolute top-0 right-6 bottom-0 z-20 md:right-10" />
        <div className="absolute top-0 right-0 z-20 bg-slate-950/80 px-2 py-1 md:right-1">
          <span className="font-ui text-[10px] tracking-widest text-amber-400 uppercase">
            Finish
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 text-center"
      >
        <span className="font-ui text-sm tracking-wider text-slate-500 uppercase">
          Your wager:{" "}
          <span className="font-semibold text-amber-500">{selectedHorse}</span>
        </span>
      </motion.div>
    </motion.div>
  );
}
