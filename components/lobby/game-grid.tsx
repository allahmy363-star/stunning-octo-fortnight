import Image from "next/image";
import Link from "next/link";
import { GAMES } from "@/lib/casino-data";

export function GameGrid() {
  return (
    <section id="games" aria-labelledby="games-title" className="flex scroll-mt-24 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="games-title" className="font-serif text-2xl font-bold md:text-3xl">
          Casino floor
        </h2>
        <p className="leading-relaxed text-muted">Every game runs its own room with independent rounds and rules.</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((game) => (
          <li key={game.id}>
            <Link
              href={`/play/${game.id}/bronze`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition hover:border-primary/70"
            >
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={game.image}
                  alt={`${game.name} artwork`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-semibold text-primary">
                  RTP {game.rtp}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">{game.tagline}</p>
                <h3 className="font-serif text-xl font-bold">{game.name}</h3>
                <p className="text-sm leading-relaxed text-muted">{game.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
