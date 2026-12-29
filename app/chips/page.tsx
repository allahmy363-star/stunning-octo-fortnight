import type { Metadata } from "next";
import { ChipPackages } from "@/components/chips/chip-packages";
import { WalletHistory } from "@/components/chips/wallet-history";

export const metadata: Metadata = {
  title: "Chip Packages — Global Master Casino",
  description: "Claim free chip packages and review your recent game activity.",
};

export default function ChipsPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl font-bold md:text-4xl">Chip Packages</h1>
        <p className="max-w-2xl leading-relaxed text-muted">
          All chips are free. They have no cash value and can only be used to play games on this site.
        </p>
      </div>
      <ChipPackages />
      <WalletHistory />
    </div>
  );
}
