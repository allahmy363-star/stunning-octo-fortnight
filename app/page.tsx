import { LobbyHero } from "@/components/lobby/lobby-hero";
import { GameGrid } from "@/components/lobby/game-grid";
import { RoomTiers } from "@/components/lobby/room-tiers";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-10">
      <LobbyHero />
      <GameGrid />
      <RoomTiers />
    </div>
  );
}
