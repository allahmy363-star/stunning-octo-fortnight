"use client";

import { useState } from "react";
import type { RoomInfo } from "@/lib/casino-data";
import { randomFloat } from "@/lib/rng";
import { useWallet } from "@/lib/wallet";
import { BetControls, GamePanel, ResultBanner, formatChips, primaryButton } from "./bet-controls";

export function DiceGame({ room }: { room: RoomInfo }) {
  const wallet = useWallet();
  const [bet, setBet] = useState(room.minBet);
  const [chance, setChance] = useState(50);
  const [roll, setRoll] = useState<number | null>(null);
  const [history, setHistory] = useState<{ roll: number; win: boolean }[]>([]);
  const [result, setResult] = useState<{ win: boolean; text: string } | null>(null);

  const multiplier = Math.floor((99 / chance) * 10000) / 10000;

  function play() {
    if (!wallet.placeBet("Lucky Dice", bet)) {
      setResult({ win: false, text: "Not enough chips for this bet" });
      return;
    }
    const value = Math.floor(randomFloat() * 10000) / 100;
    const win = value < chance;
    setRoll(value);
    setHistory((h) => [{ roll: value, win }, ...h].slice(0, 12));
    if (win) {
      const amount = Math.floor(bet * multiplier);
      wallet.payout("Lucky Dice", amount);
      setResult({ win: true, text: `Rolled ${value.toFixed(2)} — won ${formatChips(amount)}` });
    } else {
      setResult({ win: false, text: `Rolled ${value.toFixed(2)} — lost ${formatChips(bet)}` });
    }
  }

  return (
    <GamePanel
      controls={
        <>
          <BetControls room={room} bet={bet} onChange={setBet} />
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-surface-raised p-3">
              <dt className="text-muted">Win chance</dt>
              <dd className="font-bold tabular-nums">{chance}%</dd>
            </div>
            <div className="rounded-lg bg-surface-raised p-3">
              <dt className="text-muted">Payout</dt>
              <dd className="font-bold text-primary tabular-nums">{multiplier.toFixed(4)}x</dd>
            </div>
          </dl>
          <button type="button" onClick={play} className={primaryButton}>
            Roll under {chance} · {formatChips(bet)}
          </button>
          <ResultBanner result={result} />
        </>
      }
    >
      <div className="flex w-full max-w-2xl flex-col gap-8">
        <p
          key={history.length}
          className={`pop-in text-center font-serif text-7xl font-bold tabular-nums md:text-8xl ${
            roll === null ? "text-muted" : history[0]?.win ? "text-primary" : "text-accent"
          }`}
          aria-live="polite"
        >
          {roll === null ? "--.--" : roll.toFixed(2)}
        </p>
        <div className="flex flex-col gap-3">
          <div className="relative h-4 w-full overflow-hidden rounded-full bg-accent">
            <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${chance}%` }} />
            {roll !== null && (
              <div
                className="absolute inset-y-0 w-1 -translate-x-1/2 bg-foreground transition-all duration-300"
                style={{ left: `${roll}%` }}
                aria-hidden="true"
              />
            )}
          </div>
          <label className="flex flex-col gap-2">
            <span className="sr-only">Win chance</span>
            <input
              type="range"
              min={2}
              max={95}
              value={chance}
              onChange={(e) => setChance(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </label>
          <div className="flex justify-between text-xs text-muted tabular-nums">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2" aria-label="Recent rolls">
          {history.map((h, i) => (
            <span
              key={i}
              className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                h.win ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
              }`}
            >
              {h.roll.toFixed(2)}
            </span>
          ))}
        </div>
      </div>
    </GamePanel>
  );
}
