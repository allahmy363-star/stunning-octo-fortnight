import Image from "next/image";
import Link from "next/link";

export function LobbyHero() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border">
      <Image
        src="/images/game-blackjack.png"
        alt=""
        fill
        priority
        sizes="(max-width: 1152px) 100vw, 1152px"
        className="object-cover opacity-40"
      />
      <div className="relative flex flex-col gap-6 bg-gradient-to-r from-background via-background/85 to-transparent px-6 py-14 md:px-12 md:py-20">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Six tables are open</p>
        <h1 className="max-w-xl font-serif text-4xl font-bold leading-tight text-balance md:text-6xl">
          The house is open. Take your seat.
        </h1>
        <p className="max-w-lg leading-relaxed text-muted text-pretty">
          Real casino rules, real odds and real-time play — crash, slots, roulette, blackjack, mines and dice. Choose a
          table from Bronze to VIP and play with 5,000 free chips.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/play/crash/bronze"
            className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:brightness-110"
          >
            Play Rocket Crash
          </Link>
          <Link
            href="#games"
            className="rounded-lg border border-border bg-surface px-6 py-3 font-semibold hover:border-primary/60"
          >
            Browse all games
          </Link>
        </div>
      </div>
    </section>
  );
}
