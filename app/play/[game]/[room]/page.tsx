import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES, ROOMS, getGame, getRoom } from "@/lib/casino-data";
import { GameRoom } from "@/components/games/game-room";

export function generateStaticParams() {
  return GAMES.flatMap((g) => ROOMS.map((r) => ({ game: g.id, room: r.id })));
}

export async function generateMetadata({ params }: PageProps<"/play/[game]/[room]">): Promise<Metadata> {
  const { game, room } = await params;
  const g = getGame(game);
  const r = getRoom(room);
  if (!g || !r) return {};
  return { title: `${g.name} · ${r.name} — Global Master Casino`, description: g.description };
}

async function RoomLoader({ params }: { params: PageProps<"/play/[game]/[room]">["params"] }) {
  const { game, room } = await params;
  const g = getGame(game);
  const r = getRoom(room);
  if (!g || !r) notFound();
  return <GameRoom gameId={g.id} roomId={r.id} />;
}

export default function PlayPage({ params }: PageProps<"/play/[game]/[room]">) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-screen max-w-6xl px-4 py-8" aria-busy="true" />}>
      <RoomLoader params={params} />
    </Suspense>
  );
}
