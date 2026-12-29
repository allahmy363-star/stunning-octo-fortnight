"use client";

import Link from "next/link";
import { Coins } from "lucide-react";
import { useWallet } from "@/lib/wallet";
import { formatChips } from "@/lib/casino-data";

export function BalanceBadge() {
  const { balance } = useWallet();
  return (
    <Link
      href="/chips"
      className="ml-1 flex items-center gap-2 rounded-full border border-primary/50 bg-surface px-3 py-1.5 font-semibold text-primary tabular-nums"
      aria-label={`Balance ${formatChips(balance)} chips`}
    >
      <Coins className="size-4" aria-hidden="true" />
      <span suppressHydrationWarning>{formatChips(balance)}</span>
    </Link>
  );
}
