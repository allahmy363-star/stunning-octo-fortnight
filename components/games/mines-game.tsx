"use client";

import { useState } from "react";
import { Bomb, Gem } from "lucide-react";
import type { RoomInfo } from "@/lib/casino-data";
import { shuffle } from "@/lib/rng";
import { useWallet } from "@/lib/wallet";
import { BetControls, GamePanel, ResultBanner, formatChips, primaryButton } from "./bet-controls";

const TILES = 25;

function multiplierFor(gems: number, mines: number) {
  let m = 0.99;
  for (let i = 0; i < gems; i++) m *= (TILES - i) / (TILES - mines - i);
  return Math.floor(m * 100) / 100;
}

type Phase = "idle" | "playing" | "over";

export function MinesGame({ room }: { room: RoomInfo }) {
  const wallet = useWallet();
  const [bet, setBet] = useState(room.minBet);
  const [mineCount, setMineCount] = useState(3);
  const [mines, setMines] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [phase, setPhase] = useState<Phase>("idle");
  const [stake, setStake] = useState(0);
  const [result, setResult] = useState<{ win: boolean; text: string } | null>(null);

  const gems = revealed.size;
  const current = gems === 0 ? 1 : multiplierFor(gems, mineCount);
  const next = multiplierFor(gems + 1, mineCount);

  function start() {
    if (!wallet.placeBet("Gold Mines", bet)) {
      setResult({ win: false, text: "Not enough chips for this bet" });
      return;
    }
    const positions = shuffle(Array.from({ length: TILES }, (_, i) => i)).slice(0, mineCount);
    setMines(new Set(positions));
    setRevealed(new Set());
    setStake(bet);
    setPhase("playing");
    setResult(null);
  }

  function pick(i: number) {
    if (phase !== "playing" || revealed.has(i)) return;
    if (mines.has(i)) {
      setRevealed((r) => new Set(r).add(i));
      setPhase("over");
      setResult({ win: false, text: `Boom! Hit a mine — lost ${formatChips(stake)}` });
      return;
    }
    const nextRevealed = new Set(revealed).add(i);
    setRevealed(nextRevealed);
    if (nextRevealed.size === TILES - mineCount) cashOut(nextRevealed.size);
  }

  function cashOut(gemCount = gems) {
    const win = Math.floor(stake * multiplierFor(gemCount, mineCount));
    wallet.payout("Gold Mines", win);
    setPhase("over");
    setResult({ win: true, text: `Cashed out at ${multiplierFor(gemCount, mineCount).toFixed(2)}x — won ${formatChips(win)}` });
  }

  return (
    <GamePanel
      controls={
        <>
          <BetControls room={room} bet={bet} onChange={setBet} disabled={phase === "playing"} />
          <label className="flex flex-col gap-2 text-sm font-semibold text-muted">
            Mines: <span className="text-foreground tabular-nums">{mineCount}</span>
            <input
              type="range"
              min={1}
              max={24}
              value={mineCount}
              disabled={phase === "playing"}
              onChange={(e) => setMineCount(Number(e.target.value))}
              className="accent-primary"
            />
          </label>
          {phase === "playing" ? (
            <button type="button" onClick={() => cashOut()} disabled={gems === 0} className={primaryButton}>
              Cash out {formatChips(stake * current)}
            </button>
          ) : (
            <button type="button" onClick={start} className={primaryButton}>
              Start · {formatChips(bet)}
            </button>
          )}
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-surface-raised p-3">
              <dt className="text-muted">Current</dt>
              <dd className="font-bold tabular-nums">{current.toFixed(2)}x</dd>
            </div>
            <div className="rounded-lg bg-surface-raised p-3">
              <dt className="text-muted">Next gem</dt>
              <dd className="font-bold text-primary tabular-nums">{next.toFixed(2)}x</dd>
            </div>
          </dl>
          <ResultBanner result={result} />
        </>
      }
    >
      <div className="grid grid-cols-5 gap-2 md:gap-3">
        {Array.from({ length: TILES }, (_, i) => {
          const open = revealed.has(i) || (phase === "over" && mines.size > 0);
          const isMine = mines.has(i);
          const picked = revealed.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              disabled={phase !== "playing" || picked}
              aria-label={open ? (isMine ? "Mine" : "Gem") : `Tile ${i + 1}`}
              className={`flex size-14 items-center justify-center rounded-lg border-b-4 transition sm:size-16 md:size-20 ${
                open
                  ? isMine
                    ? `border-accent bg-accent/20 ${picked ? "" : "opacity-50"}`
                    : `border-primary bg-primary/15 ${picked ? "" : "opacity-50"}`
                  : "border-background bg-surface-raised hover:-translate-y-0.5 hover:bg-border enabled:cursor-pointer"
              }`}
            >
              {open && (isMine ? <Bomb className="pop-in size-7 text-accent" aria-hidden="true" /> : <Gem className="pop-in size-7 text-primary" aria-hidden="true" />)}
            </button>
          );
        })}
      </div>
    </GamePanel>
  );
}
