"use client";

import { useEffect, useRef, useState } from "react";
import type { RoomInfo } from "@/lib/casino-data";
import { randomInt } from "@/lib/rng";
import { useWallet } from "@/lib/wallet";
import { GamePanel, ResultBanner, formatChips, primaryButton, secondaryButton } from "./bet-controls";

const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const SECTOR = 360 / WHEEL.length;

type BetKey = string;

function colorOf(n: number) {
  if (n === 0) return "green";
  return REDS.has(n) ? "red" : "black";
}

function payoutFor(key: BetKey, n: number): number {
  if (key.startsWith("n:")) return Number(key.slice(2)) === n ? 36 : 0;
  if (n === 0) return 0;
  switch (key) {
    case "red": return REDS.has(n) ? 2 : 0;
    case "black": return !REDS.has(n) ? 2 : 0;
    case "odd": return n % 2 === 1 ? 2 : 0;
    case "even": return n % 2 === 0 ? 2 : 0;
    case "low": return n <= 18 ? 2 : 0;
    case "high": return n >= 19 ? 2 : 0;
    case "d1": return n <= 12 ? 3 : 0;
    case "d2": return n >= 13 && n <= 24 ? 3 : 0;
    case "d3": return n >= 25 ? 3 : 0;
    case "c1": return n % 3 === 1 ? 3 : 0;
    case "c2": return n % 3 === 2 ? 3 : 0;
    case "c3": return n % 3 === 0 ? 3 : 0;
    default: return 0;
  }
}

function polar(angleDeg: number, r: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
}

function Wheel({ rotation }: { rotation: number }) {
  return (
    <div className="relative size-64 md:size-80">
      <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 border-x-8 border-t-[14px] border-x-transparent border-t-primary" aria-hidden="true" />
      <svg
        viewBox="0 0 200 200"
        className="size-full transition-transform duration-[4500ms] ease-[cubic-bezier(0.15,0.85,0.25,1)] motion-reduce:duration-0"
        style={{ transform: `rotate(${rotation}deg)` }}
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="99" fill="var(--primary)" />
        {WHEEL.map((n, i) => {
          const start = i * SECTOR - SECTOR / 2;
          const end = start + SECTOR;
          const [x1, y1] = polar(start, 94);
          const [x2, y2] = polar(end, 94);
          const [tx, ty] = polar(i * SECTOR, 82);
          const c = colorOf(n);
          return (
            <g key={n}>
              <path
                d={`M100,100 L${x1},${y1} A94,94 0 0,1 ${x2},${y2} Z`}
                fill={c === "red" ? "var(--accent)" : c === "black" ? "var(--pocket-black)" : "var(--pocket-green)"}
                stroke="var(--primary)"
                strokeWidth="0.4"
              />
              <text
                x={tx}
                y={ty}
                fill="var(--foreground)"
                fontSize="7"
                fontWeight="700"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${i * SECTOR} ${tx} ${ty})`}
              >
                {n}
              </text>
            </g>
          );
        })}
        <circle cx="100" cy="100" r="62" fill="var(--surface-raised)" stroke="var(--primary)" strokeWidth="2" />
        <circle cx="100" cy="100" r="14" fill="var(--primary)" />
      </svg>
    </div>
  );
}

export function RouletteGame({ room }: { room: RoomInfo }) {
  const wallet = useWallet();
  const [chip, setChip] = useState(room.chips[0]);
  const [bets, setBets] = useState<Record<BetKey, number>>({});
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [last, setLast] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [result, setResult] = useState<{ win: boolean; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const total = Object.values(bets).reduce((s, v) => s + v, 0);

  function place(key: BetKey) {
    if (spinning) return;
    if (total + chip > room.maxBet) {
      setResult({ win: false, text: `Table limit is ${formatChips(room.maxBet)} per spin` });
      return;
    }
    if (total + chip > wallet.balance) {
      setResult({ win: false, text: "Not enough chips" });
      return;
    }
    setResult(null);
    setBets((b) => ({ ...b, [key]: (b[key] ?? 0) + chip }));
  }

  function spin() {
    if (total < room.minBet) {
      setResult({ win: false, text: `Minimum bet is ${formatChips(room.minBet)}` });
      return;
    }
    if (!wallet.placeBet("Roulette", total)) {
      setResult({ win: false, text: "Not enough chips" });
      return;
    }
    const idx = randomInt(WHEEL.length);
    const n = WHEEL[idx];
    const target = 360 - idx * SECTOR;
    setRotation((r) => r - (r % 360) + 360 * 6 + target);
    setSpinning(true);
    setResult(null);
    const placed = bets;
    timer.current = setTimeout(() => {
      const win = Object.entries(placed).reduce((s, [k, v]) => s + v * payoutFor(k, n), 0);
      setLast(n);
      setHistory((h) => [n, ...h].slice(0, 14));
      setSpinning(false);
      if (win > 0) {
        wallet.payout("Roulette", win);
        setResult({ win: true, text: `${n} ${colorOf(n)} — won ${formatChips(win)} chips` });
      } else {
        setResult({ win: false, text: `${n} ${colorOf(n)} — no win` });
      }
    }, 4700);
  }

  const cell = (key: BetKey, label: React.ReactNode, className: string, ariaLabel: string) => (
    <button
      type="button"
      key={key}
      onClick={() => place(key)}
      disabled={spinning}
      aria-label={`${ariaLabel}${bets[key] ? `, ${bets[key]} chips placed` : ""}`}
      className={`relative flex items-center justify-center border border-primary/40 text-xs font-bold md:text-sm ${className} ${
        last !== null && key === `n:${last}` ? "ring-2 ring-primary ring-inset" : ""
      }`}
    >
      {label}
      {bets[key] ? (
        <span className="absolute -right-1 -top-1 z-10 flex min-w-6 items-center justify-center rounded-full border-2 border-dashed border-primary-foreground bg-primary px-1 text-[10px] text-primary-foreground tabular-nums">
          {bets[key] >= 1000 ? `${Math.round(bets[key] / 100) / 10}k` : bets[key]}
        </span>
      ) : null}
    </button>
  );

  const numberCell = (n: number) =>
    cell(`n:${n}`, n, `h-10 md:h-12 ${REDS.has(n) ? "bg-accent text-accent-foreground" : "bg-pocket-black text-foreground"}`, `Number ${n}`);

  return (
    <GamePanel
      controls={
        <>
          <fieldset disabled={spinning} className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold text-muted">Chip value</legend>
            <div className="grid grid-cols-4 gap-2">
              {room.chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setChip(c)}
                  aria-pressed={chip === c}
                  className={`rounded-full border-2 border-dashed py-1.5 text-xs font-bold tabular-nums ${
                    chip === c ? "border-primary bg-primary text-primary-foreground" : "border-primary/50 text-primary"
                  }`}
                >
                  {formatChips(c)}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-muted">
            Total bet: <span className="font-semibold text-foreground tabular-nums">{formatChips(total)}</span>
          </p>
          <button type="button" onClick={spin} disabled={spinning || total === 0} className={primaryButton}>
            {spinning ? "No more bets…" : "Spin"}
          </button>
          <button type="button" onClick={() => setBets({})} disabled={spinning || total === 0} className={secondaryButton}>
            Clear bets
          </button>
          <ResultBanner result={result} />
          <div className="flex flex-wrap gap-1.5" aria-label="Recent numbers">
            {history.map((n, i) => (
              <span
                key={i}
                className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${
                  n === 0 ? "bg-pocket-green" : REDS.has(n) ? "bg-accent text-accent-foreground" : "bg-pocket-black"
                }`}
              >
                {n}
              </span>
            ))}
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center gap-2">
        <Wheel rotation={rotation} />
        <p className="h-8 font-serif text-2xl font-bold tabular-nums" aria-live="polite">
          {spinning ? "" : last !== null ? last : ""}
        </p>
      </div>
      <div className="w-full overflow-x-auto pb-2">
        <div className="grid min-w-[560px] grid-cols-[48px_repeat(12,1fr)_48px] gap-0.5">
          <div className="row-span-3 flex">
            {cell("n:0", 0, "w-full bg-pocket-green text-foreground", "Number 0")}
          </div>
          {[3, 2, 1].map((offset, row) => (
            <div key={row} className="contents">
              {Array.from({ length: 12 }, (_, col) => numberCell(col * 3 + offset))}
              {cell(`c${offset}`, "2:1", "bg-surface-raised", `Column ${offset}`)}
            </div>
          ))}
          <div />
          {cell("d1", "1st 12", "col-span-4 h-10 bg-surface-raised", "First dozen")}
          {cell("d2", "2nd 12", "col-span-4 h-10 bg-surface-raised", "Second dozen")}
          {cell("d3", "3rd 12", "col-span-4 h-10 bg-surface-raised", "Third dozen")}
          <div />
          <div />
          {cell("low", "1–18", "col-span-2 h-10 bg-surface-raised", "Low 1 to 18")}
          {cell("even", "Even", "col-span-2 h-10 bg-surface-raised", "Even")}
          {cell("red", "Red", "col-span-2 h-10 bg-accent text-accent-foreground", "Red")}
          {cell("black", "Black", "col-span-2 h-10 bg-pocket-black", "Black")}
          {cell("odd", "Odd", "col-span-2 h-10 bg-surface-raised", "Odd")}
          {cell("high", "19–36", "col-span-2 h-10 bg-surface-raised", "High 19 to 36")}
        </div>
      </div>
    </GamePanel>
  );
}
