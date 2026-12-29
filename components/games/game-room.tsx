"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { ROOMS, formatChips, getGame, getRoom, type GameId, type RoomId, type RoomInfo } from "@/lib/casino-data";
import { useWallet } from "@/lib/wallet";
import { CrashGame } from "@/components/games/crash-game";
import { SlotsGame } from "@/components/games/slots-game";
import { RouletteGame } from "@/components/games/roulette-game";
import { BlackjackGame } from "@/components/games/blackjack-game";
import { MinesGame } from "@/components/games/mines-game";
import { DiceGame } from "@/components/games/dice-game";

const GAME_COMPONENTS: Record<GameId, React.ComponentType<{ room: RoomInfo }>> = {
  crash: CrashGame,
  slots: SlotsGame,
  roulette: RouletteGame,
  blackjack: BlackjackGame,
  mines: MinesGame,
  dice: DiceGame,
};

export function GameRoom({ gameId, roomId }: { gameId: GameId; roomId: RoomId }) {
  const game = getGame(gameId)!;
  const room = getRoom(roomId)!;
  const { balance, loaded } = useWallet();
  const [seated, setSeated] = useState(false);
  if (!seated && loaded && balance >= room.unlockAt) setSeated(true);
  const locked = !seated;
  const Game = GAME_COMPONENTS[gameId];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">
      <div className="flex flex-col gap-2">
        <Link href="/#games" className="text-sm text-muted hover:text-foreground">
          {"← Casino floor"}
        </Link>
        <h1 className="font-serif text-3xl font-bold">{game.name}</h1>
        <p className="leading-relaxed text-muted">{game.description}</p>
      </div>

      <nav aria-label="Tables" className="flex gap-2 overflow-x-auto pb-1">
        {ROOMS.map((r) => {
          const active = r.id === room.id;
          const isLocked = balance < r.unlockAt;
          return (
            <Link
              key={r.id}
              href={`/play/${game.id}/${r.id}`}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 flex-col rounded-lg border px-4 py-2 text-sm ${
                active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:border-primary/60"
              }`}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                {isLocked && <Lock className="size-3.5" aria-label="Locked" />}
                {r.name}
              </span>
              <span className={`tabular-nums ${active ? "opacity-80" : "text-muted"}`}>
                {formatChips(r.minBet)} – {formatChips(r.maxBet)}
              </span>
            </Link>
          );
        })}
      </nav>

      {!loaded ? (
        <div className="min-h-96 rounded-xl border border-border bg-surface" aria-busy="true" />
      ) : locked ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface px-6 py-16 text-center">
          <Lock className="size-8 text-primary" aria-hidden="true" />
          <h2 className="font-serif text-xl font-bold">{room.name} is locked</h2>
          <p className="max-w-md leading-relaxed text-muted">
            This table opens when your balance reaches {formatChips(room.unlockAt)} chips. Win at a lower table or claim a
            chip package.
          </p>
          <Link href="/chips" className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
            Get chips
          </Link>
        </div>
      ) : (
        <Game key={room.id} room={room} />
      )}
    </div>
  );
}
