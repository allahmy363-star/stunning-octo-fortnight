import { ROOMS, formatChips } from "@/lib/casino-data";

export function RoomTiers() {
  return (
    <section aria-labelledby="rooms-title" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="rooms-title" className="font-serif text-2xl font-bold md:text-3xl">
          Table limits
        </h2>
        <p className="leading-relaxed text-muted">
          Every game has four separate tables. Higher tables open as your chip balance grows.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ROOMS.map((room) => (
          <div key={room.id} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
            <h3 className="font-serif text-lg font-bold text-primary">{room.name}</h3>
            <dl className="flex flex-col gap-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Min bet</dt>
                <dd className="font-semibold tabular-nums">{formatChips(room.minBet)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Max bet</dt>
                <dd className="font-semibold tabular-nums">{formatChips(room.maxBet)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Opens at</dt>
                <dd className="font-semibold tabular-nums">
                  {room.unlockAt ? `${formatChips(room.unlockAt)} chips` : "Open"}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
