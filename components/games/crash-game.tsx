"use client";

import { useEffect, useRef, useState } from "react";
import { Rocket } from "lucide-react";
import type { RoomInfo } from "@/lib/casino-data";
import { crashPoint } from "@/lib/rng";
import { useWallet } from "@/lib/wallet";
import { BetControls, GamePanel, ResultBanner, formatChips, primaryButton } from "./bet-controls";

type Phase = "idle" | "flying" | "crashed";

const GROWTH = 0.00006;

function multiplierAt(ms: number) {
  return Math.floor(Math.exp(GROWTH * ms) * 100) / 100;
}

export function CrashGame({ room }: { room: RoomInfo }) {
  const wallet = useWallet();
  const [bet, setBet] = useState(room.minBet);
  const [autoCashout, setAutoCashout] = useState(2);
  const [phase, setPhase] = useState<Phase>("idle");
  const [multiplier, setMultiplier] = useState(1);
  const [points, setPoints] = useState<[number, number][]>([]);
  const [cashedAt, setCashedAt] = useState<number | null>(null);
  const [result, setResult] = useState<{ win: boolean; text: string } | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const raf = useRef<number | null>(null);
  const round = useRef({ crashAt: 1, start: 0, bet: 0, cashed: false });

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  function cashOut(at: number) {
    const r = round.current;
    if (r.cashed) return;
    r.cashed = true;
    const win = Math.floor(r.bet * at);
    wallet.payout("Rocket Crash", win);
    setCashedAt(at);
    setResult({ win: true, text: `Cashed out at ${at.toFixed(2)}x — won ${formatChips(win)} chips` });
  }

  function start() {
    if (!wallet.placeBet("Rocket Crash", bet)) {
      setResult({ win: false, text: "Not enough chips for this bet" });
      return;
    }
    round.current = { crashAt: crashPoint(), start: performance.now(), bet, cashed: false };
    setPhase("flying");
    setCashedAt(null);
    setResult(null);
    setPoints([[0, 1]]);
    const tick = () => {
      const elapsed = performance.now() - round.current.start;
      const m = multiplierAt(elapsed);
      if (m >= round.current.crashAt) {
        const final = round.current.crashAt;
        setMultiplier(final);
        setPhase("crashed");
        setHistory((h) => [final, ...h].slice(0, 12));
        if (!round.current.cashed) {
          setResult({ win: false, text: `Crashed at ${final.toFixed(2)}x — lost ${formatChips(round.current.bet)} chips` });
        }
        return;
      }
      setMultiplier(m);
      setPoints((p) => (elapsed - (p.at(-1)?.[0] ?? 0) >= 40 ? [...p, [elapsed, m]] : p));
      if (!round.current.cashed && autoCashout >= 1.01 && m >= autoCashout) cashOut(autoCashout);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  const flying = phase === "flying";
  const maxT = Math.max(8000, points.at(-1)?.[0] ?? 0);
  const maxM = Math.max(2, multiplier * 1.15);
  const path = points.map(([t, m]) => `${(t / maxT) * 400},${200 - ((m - 1) / (maxM - 1)) * 190}`).join(" ");
  const last = points.at(-1);

  return (
    <GamePanel
      controls={
        <>
          <BetControls room={room} bet={bet} onChange={setBet} disabled={flying} />
          <label className="flex flex-col gap-2 text-sm font-semibold text-muted">
            Auto cash out at (x)
            <input
              type="number"
              step="0.1"
              min={1.01}
              value={autoCashout}
              disabled={flying}
              onChange={(e) => setAutoCashout(Number(e.target.value))}
              className="rounded-lg border border-border bg-background px-3 py-2 text-center font-semibold text-foreground tabular-nums"
            />
          </label>
          {flying && cashedAt === null ? (
            <button type="button" onClick={() => cashOut(multiplier)} className={primaryButton}>
              Cash out {formatChips(bet * multiplier)}
            </button>
          ) : (
            <button type="button" onClick={start} disabled={flying} className={primaryButton}>
              {flying ? "Waiting for crash…" : `Place bet · ${formatChips(bet)}`}
            </button>
          )}
          <ResultBanner result={result} />
        </>
      }
    >
      <div className="flex w-full flex-wrap gap-2" aria-label="Recent crash points">
        {history.map((h, i) => (
          <span
            key={i}
            className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
              h >= 2 ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
            }`}
          >
            {h.toFixed(2)}x
          </span>
        ))}
      </div>
      <div className="relative w-full">
        <svg viewBox="0 0 400 210" className="h-64 w-full md:h-80" role="img" aria-label={`Multiplier ${multiplier.toFixed(2)}x`}>
          {[0.25, 0.5, 0.75].map((y) => (
            <line key={y} x1="0" x2="400" y1={y * 200} y2={y * 200} stroke="var(--border)" strokeDasharray="4 6" />
          ))}
          {points.length > 1 && (
            <polyline
              points={path}
              fill="none"
              stroke={phase === "crashed" ? "var(--accent)" : "var(--primary)"}
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
          {last && flying && (
            <circle
              cx={(last[0] / maxT) * 400}
              cy={200 - ((last[1] - 1) / (maxM - 1)) * 190}
              r="6"
              fill="var(--primary)"
            />
          )}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
          {phase === "idle" ? (
            <>
              <Rocket className="size-10 text-primary" aria-hidden="true" />
              <p className="text-muted">Place a bet to launch</p>
            </>
          ) : (
            <>
              <p
                className={`font-serif text-6xl font-bold tabular-nums md:text-7xl ${
                  phase === "crashed" ? "text-accent" : "text-foreground"
                }`}
              >
                {multiplier.toFixed(2)}x
              </p>
              {phase === "crashed" && <p className="font-semibold uppercase tracking-widest text-accent">Crashed</p>}
              {cashedAt && <p className="font-semibold text-primary">You cashed out at {cashedAt.toFixed(2)}x</p>}
            </>
          )}
        </div>
      </div>
    </GamePanel>
  );
}
