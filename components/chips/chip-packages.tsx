"use client";

import { useState } from "react";
import { Coins } from "lucide-react";
import { CHIP_PACKAGES, formatChips } from "@/lib/casino-data";
import { useWallet } from "@/lib/wallet";

function remaining(lastClaim: number | undefined, hours: number) {
  if (!lastClaim || hours === 0) return 0;
  return Math.max(0, lastClaim + hours * 3600_000 - Date.now());
}

function formatWait(ms: number) {
  const h = Math.floor(ms / 3600_000);
  const m = Math.ceil((ms % 3600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function ChipPackages() {
  const wallet = useWallet();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <section aria-labelledby="packages-title" className="flex flex-col gap-4">
      <h2 id="packages-title" className="sr-only">
        Available packages
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {CHIP_PACKAGES.map((pkg) => {
          const wait = wallet.loaded ? remaining(wallet.claims[pkg.id], pkg.cooldownHours) : 0;
          const starterBlocked = pkg.id === "starter" && wallet.balance >= 100;
          const disabled = !wallet.loaded || wait > 0 || starterBlocked;
          return (
            <div key={pkg.id} className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full border-2 border-dashed border-primary text-primary">
                  <Coins className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold">{pkg.name}</h3>
                  <p className="text-sm text-muted">{pkg.note}</p>
                </div>
              </div>
              <p className="font-serif text-3xl font-bold text-primary tabular-nums">+{formatChips(pkg.chips)}</p>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  const ok = wallet.claim(
                    pkg.id,
                    pkg.name,
                    pkg.chips,
                    pkg.cooldownHours,
                    pkg.id === "starter" ? 100 : undefined,
                  );
                  setMessage(ok ? `${pkg.name}: +${formatChips(pkg.chips)} chips added` : "This package is not available yet");
                }}
                className="mt-auto rounded-lg bg-primary px-5 py-3 font-bold text-primary-foreground hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {wait > 0 ? `Available in ${formatWait(wait)}` : starterBlocked ? "Balance must be under 100" : "Claim free chips"}
              </button>
            </div>
          );
        })}
      </div>
      <p aria-live="polite" className="min-h-6 text-sm font-semibold text-primary">
        {message}
      </p>
    </section>
  );
}
