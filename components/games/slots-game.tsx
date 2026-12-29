"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Cherry, Clover, Crown, Gem, Star, type LucideIcon } from "lucide-react";
import type { RoomInfo } from "@/lib/casino-data";
import { randomFloat } from "@/lib/rng";
import { PAYLINES, SYMBOLS, evaluate, spinGrid, type LineWin, type SymbolId } from "@/lib/slots";
import { useWallet } from "@/lib/wallet";
import { BetControls, GamePanel, ResultBanner, formatChips, primaryButton } from "./bet-controls";

const ICONS: Record<SymbolId, { Icon: LucideIcon; className: string; label: string }> = {
  cherry: { Icon: Cherry, className: "text-accent", label: "Cherry" },
  clover: { Icon: Clover, className: "text-muted", label: "Clover" },
  bell: { Icon: Bell, className: "text-primary", label: "Bell" },
  star: { Icon: Star, className: "text-foreground", label: "Star" },
  gem: { Icon: Gem, className: "text-accent", label: "Gem" },
  crown: { Icon: Crown, className: "text-primary", label: "Crown" },
};

const LINES = PAYLINES.length;

export function SlotsGame({ room }: { room: RoomInfo }) {
  const wallet = useWallet();
  const [bet, setBet] = useState(Math.max(room.minBet, LINES * Math.ceil(room.minBet / LINES)));
  const [grid, setGrid] = useState<SymbolId[][]>(() => [
    ["crown", "bell", "gem"],
    ["star", "crown", "cherry"],
    ["clover", "crown", "bell"],
    ["gem", "crown", "star"],
    ["bell", "crown", "clover"],
  ]);
  const [spinningReels, setSpinningReels] = useState<boolean[]>([false, false, false, false, false]);
  const [wins, setWins] = useState<LineWin[]>([]);
  const [result, setResult] = useState<{ win: boolean; text: string } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const spinning = spinningReels.some(Boolean);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!spinning) return;
    const id = setInterval(() => setTick((t) => t + 1), 90);
    return () => clearInterval(id);
  }, [spinning]);

  function spin() {
    if (!wallet.placeBet("Royal Reels", bet)) {
      setResult({ win: false, text: "Not enough chips for this bet" });
      return;
    }
    const final = spinGrid(randomFloat);
    const lineWins = evaluate(final, bet / LINES);
    setWins([]);
    setResult(null);
    setSpinningReels([true, true, true, true, true]);
    final.forEach((reel, i) => {
      timers.current.push(
        setTimeout(() => {
          setGrid((g) => g.map((r, idx) => (idx === i ? reel : r)));
          setSpinningReels((s) => s.map((v, idx) => (idx === i ? false : v)));
          if (i === final.length - 1) {
            const total = Math.floor(lineWins.reduce((s, w) => s + w.amount, 0));
            setWins(lineWins);
            if (total > 0) {
              wallet.payout("Royal Reels", total);
              setResult({ win: true, text: `${lineWins.length} winning line${lineWins.length > 1 ? "s" : ""} — won ${formatChips(total)} chips` });
            } else {
              setResult({ win: false, text: "No win this spin" });
            }
          }
        }, 700 + i * 280),
      );
    });
  }

  const winningCells = new Set(wins.flatMap((w) => PAYLINES[w.line].slice(0, w.count).map((row, reel) => `${reel}-${row}`)));

  return (
    <GamePanel
      controls={
        <>
          <BetControls room={room} bet={bet} onChange={setBet} disabled={spinning} label="Total bet (10 lines)" />
          <p className="text-sm text-muted">
            Line bet: <span className="font-semibold text-foreground tabular-nums">{formatChips(bet / LINES)}</span>
          </p>
          <button type="button" onClick={spin} disabled={spinning} className={primaryButton}>
            {spinning ? "Spinning…" : `Spin · ${formatChips(bet)}`}
          </button>
          <ResultBanner result={result} />
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold text-muted">Paytable (x line bet)</summary>
            <table className="mt-3 w-full text-left tabular-nums">
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 font-medium">Symbol</th>
                  <th scope="col" className="py-1 font-medium">3</th>
                  <th scope="col" className="py-1 font-medium">4</th>
                  <th scope="col" className="py-1 font-medium">5</th>
                </tr>
              </thead>
              <tbody>
                {[...SYMBOLS].reverse().map((s) => {
                  const { Icon, className, label } = ICONS[s.id];
                  return (
                    <tr key={s.id} className="border-t border-border">
                      <td className="py-1.5">
                        <Icon className={`size-5 ${className}`} aria-label={label} />
                      </td>
                      {s.pays.map((p, i) => (
                        <td key={i} className="py-1.5">{p}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </details>
        </>
      }
    >
      <div className="rounded-2xl border-4 border-primary/70 bg-background p-3 shadow-2xl md:p-4">
        <div className="grid grid-cols-5 gap-2 md:gap-3" role="img" aria-label="Slot reels">
          {grid.map((reel, reelIdx) => (
            <div key={reelIdx} className="flex flex-col gap-2 overflow-hidden rounded-lg bg-surface md:gap-3">
              {reel.map((sym, rowIdx) => {
                const display = spinningReels[reelIdx] ? SYMBOLS[(rowIdx * 2 + reelIdx * 3 + tick) % SYMBOLS.length].id : sym;
                const { Icon, className, label } = ICONS[display];
                const hit = winningCells.has(`${reelIdx}-${rowIdx}`);
                return (
                  <div
                    key={rowIdx}
                    className={`flex size-14 items-center justify-center rounded-lg sm:size-20 md:size-24 ${
                      hit ? "bg-primary/25 ring-2 ring-primary" : ""
                    }`}
                  >
                    <Icon
                      className={`size-8 sm:size-11 md:size-14 ${className} ${spinningReels[reelIdx] ? "reel-spinning" : ""}`}
                      aria-label={label}
                      strokeWidth={1.75}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {wins.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-2 text-sm">
          {wins.map((w) => (
            <li key={w.line} className="rounded-full bg-primary/20 px-3 py-1 font-semibold text-primary tabular-nums">
              Line {w.line + 1}: {w.count}x {ICONS[w.symbol].label} · {formatChips(w.amount)}
            </li>
          ))}
        </ul>
      )}
    </GamePanel>
  );
}
