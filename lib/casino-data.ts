export type GameId = "crash" | "slots" | "roulette" | "blackjack" | "mines" | "dice";
export type RoomId = "bronze" | "silver" | "gold" | "vip";

export type GameInfo = {
  id: GameId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  rtp: string;
};

export type RoomInfo = {
  id: RoomId;
  name: string;
  minBet: number;
  maxBet: number;
  chips: number[];
  unlockAt: number;
};

export const GAMES: GameInfo[] = [
  {
    id: "crash",
    name: "Rocket Crash",
    tagline: "Cash out before it crashes",
    description: "A live multiplier climbs from 1.00x. Cash out any time — wait too long and the rocket explodes.",
    image: "/images/banner-crash.jpg",
    rtp: "99%",
  },
  {
    id: "slots",
    name: "Royal Reels",
    tagline: "5 reels · 10 paylines",
    description: "Classic 5x3 video slot with weighted reels, ten paylines and a crown top prize.",
    image: "/images/banner-slots.jpg",
    rtp: "96.5%",
  },
  {
    id: "roulette",
    name: "European Roulette",
    tagline: "Single zero · 37 pockets",
    description: "Straight-up, colors, odd/even, high/low, dozens and columns on a real single-zero wheel.",
    image: "/images/banner-table.jpg",
    rtp: "97.3%",
  },
  {
    id: "blackjack",
    name: "Classic Blackjack",
    tagline: "6-deck shoe · 3:2 payout",
    description: "Hit, stand or double down. Dealer stands on all 17s and blackjack pays 3 to 2.",
    image: "/images/game-blackjack.png",
    rtp: "99.4%",
  },
  {
    id: "mines",
    name: "Gold Mines",
    tagline: "Find gems, avoid mines",
    description: "Pick tiles on a 5x5 grid. Every gem raises your multiplier — hit a mine and the round is over.",
    image: "/images/game-mines.png",
    rtp: "99%",
  },
  {
    id: "dice",
    name: "Lucky Dice",
    tagline: "Roll under your target",
    description: "Set your win chance from 2% to 95%. Lower chance means a bigger payout.",
    image: "/images/game-dice.png",
    rtp: "99%",
  },
];

export const ROOMS: RoomInfo[] = [
  { id: "bronze", name: "Bronze Table", minBet: 10, maxBet: 500, chips: [10, 25, 50, 100], unlockAt: 0 },
  { id: "silver", name: "Silver Table", minBet: 50, maxBet: 2500, chips: [50, 100, 250, 500], unlockAt: 0 },
  { id: "gold", name: "Gold Table", minBet: 250, maxBet: 10000, chips: [250, 500, 1000, 2500], unlockAt: 5000 },
  { id: "vip", name: "VIP High Roller", minBet: 1000, maxBet: 50000, chips: [1000, 2500, 5000, 10000], unlockAt: 25000 },
];

export const CHIP_PACKAGES = [
  { id: "starter", name: "Starter Pack", chips: 1000, cooldownHours: 0, note: "Refill when your balance is under 100" },
  { id: "daily", name: "Daily Bonus", chips: 2500, cooldownHours: 24, note: "Claim once every 24 hours" },
  { id: "hourly", name: "Hourly Drop", chips: 300, cooldownHours: 1, note: "Claim once every hour" },
] as const;

export function getGame(id: string) {
  return GAMES.find((g) => g.id === id);
}

export function getRoom(id: string) {
  return ROOMS.find((r) => r.id === id);
}

export function formatChips(value: number) {
  return Math.floor(value).toLocaleString("en-US");
}
