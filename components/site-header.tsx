import Link from "next/link";
import { BalanceBadge } from "@/components/balance-badge";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full border-2 border-primary font-serif text-sm font-bold text-primary">
            GM
          </span>
          <span className="hidden font-serif text-lg font-bold tracking-wide sm:inline">Global Master</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link href="/#games" className="rounded-lg px-3 py-2 text-muted hover:text-foreground">
            Games
          </Link>
          <Link href="/chips" className="rounded-lg px-3 py-2 text-muted hover:text-foreground">
            Chip Packages
          </Link>
          <BalanceBadge />
        </nav>
      </div>
    </header>
  );
}
