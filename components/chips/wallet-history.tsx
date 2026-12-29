"use client";

import { formatChips } from "@/lib/casino-data";
import { useWallet } from "@/lib/wallet";

export function WalletHistory() {
  const { history, balance, totalWagered, loaded } = useWallet();

  return (
    <section aria-labelledby="history-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="history-title" className="font-serif text-2xl font-bold">
          Recent activity
        </h2>
        <dl className="flex gap-6 text-sm">
          <div>
            <dt className="text-muted">Balance</dt>
            <dd className="font-bold text-primary tabular-nums">{loaded ? formatChips(balance) : "—"}</dd>
          </div>
          <div>
            <dt className="text-muted">Total wagered</dt>
            <dd className="font-bold tabular-nums">{loaded ? formatChips(totalWagered) : "—"}</dd>
          </div>
        </dl>
      </div>
      {loaded && history.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-6 text-muted">No activity yet. Pick a game to start playing.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {history.map((h) => (
            <li key={h.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <div className="flex flex-col">
                <span className="font-semibold">{h.label}</span>
                <span className="text-muted">{new Date(h.at).toLocaleString()}</span>
              </div>
              <span className={`font-bold tabular-nums ${h.amount >= 0 ? "text-primary" : "text-accent"}`}>
                {h.amount >= 0 ? "+" : "−"}
                {formatChips(Math.abs(h.amount))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
