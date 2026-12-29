"use client";

import { formatChips, type RoomInfo } from "@/lib/casino-data";

export function clampBet(value: number, room: RoomInfo) {
  if (!Number.isFinite(value)) return room.minBet;
  return Math.min(room.maxBet, Math.max(room.minBet, Math.floor(value)));
}

export function BetControls({
  room,
  bet,
  onChange,
  disabled,
  label = "Bet amount",
}: {
  room: RoomInfo;
  bet: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-2 disabled:opacity-60">
      <legend className="mb-2 text-sm font-semibold text-muted">{label}</legend>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(clampBet(bet / 2, room))}
          className="rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm font-semibold"
        >
          ½
        </button>
        <input
          type="number"
          inputMode="numeric"
          aria-label={label}
          min={room.minBet}
          max={room.maxBet}
          value={bet}
          onChange={(e) => onChange(Number(e.target.value))}
          onBlur={() => onChange(clampBet(bet, room))}
          className="w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-center font-semibold tabular-nums"
        />
        <button
          type="button"
          onClick={() => onChange(clampBet(bet * 2, room))}
          className="rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm font-semibold"
        >
          2x
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {room.chips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onChange(chip)}
            aria-pressed={bet === chip}
            className={`rounded-full border-2 border-dashed py-1.5 text-xs font-bold tabular-nums ${
              bet === chip ? "border-primary bg-primary text-primary-foreground" : "border-primary/50 text-primary"
            }`}
          >
            {formatChips(chip)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ResultBanner({ result }: { result: { win: boolean; text: string } | null }) {
  return (
    <div aria-live="polite" className="min-h-10">
      {result && (
        <p
          className={`pop-in rounded-lg px-4 py-2 text-center font-semibold ${
            result.win ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
          }`}
        >
          {result.text}
        </p>
      )}
    </div>
  );
}

export function GamePanel({ controls, children }: { controls: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <aside className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 lg:order-first">{controls}</aside>
      <section className="felt relative flex min-h-96 flex-col items-center justify-center gap-6 overflow-hidden rounded-xl border border-border p-4 md:p-8">
        {children}
      </section>
    </div>
  );
}

export const primaryButton =
  "w-full rounded-lg bg-primary px-5 py-3 font-bold text-primary-foreground hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryButton =
  "w-full rounded-lg border border-border bg-surface-raised px-5 py-3 font-bold hover:border-primary/60 disabled:cursor-not-allowed disabled:opacity-50";

export { formatChips };
