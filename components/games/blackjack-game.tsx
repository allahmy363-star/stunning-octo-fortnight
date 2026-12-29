"use client";

import { useRef, useState } from "react";
import type { RoomInfo } from "@/lib/casino-data";
import { shuffle } from "@/lib/rng";
import { useWallet } from "@/lib/wallet";
import { BetControls, GamePanel, ResultBanner, formatChips, primaryButton, secondaryButton } from "./bet-controls";

type Suit = "S" | "H" | "D" | "C";
type Card = { rank: string; suit: Suit; id: string };
type Phase = "betting" | "player" | "done";

const SUIT_GLYPH: Record<Suit, string> = { S: "\u2660", H: "\u2665", D: "\u2666", C: "\u2663" };
const SUIT_NAME: Record<Suit, string> = { S: "spades", H: "hearts", D: "diamonds", C: "clubs" };
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function newShoe(decks = 6): Card[] {
  const cards: Card[] = [];
  for (let d = 0; d < decks; d++)
    for (const suit of ["S", "H", "D", "C"] as Suit[])
      for (const rank of RANKS) cards.push({ rank, suit, id: `${d}-${suit}-${rank}` });
  return shuffle(cards);
}

export function handValue(cards: Card[]) {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === "A") {
      aces++;
      total += 11;
    } else if (["J", "Q", "K"].includes(c.rank)) total += 10;
    else total += Number(c.rank);
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

const isBlackjack = (cards: Card[]) => cards.length === 2 && handValue(cards) === 21;

function PlayingCard({ card, hidden, index }: { card: Card; hidden?: boolean; index: number }) {
  const red = card.suit === "H" || card.suit === "D";
  if (hidden) {
    return (
      <div
        className="deal-in flex h-28 w-20 items-center justify-center rounded-lg border-2 border-primary bg-accent md:h-36 md:w-24"
        style={{ animationDelay: `${index * 80}ms` }}
        aria-label="Face-down card"
      >
        <span className="font-serif text-xl font-bold text-primary">GM</span>
      </div>
    );
  }
  return (
    <div
      className={`deal-in flex h-28 w-20 flex-col justify-between rounded-lg border border-border bg-foreground p-2 shadow-lg md:h-36 md:w-24 ${
        red ? "text-accent" : "text-background"
      }`}
      style={{ animationDelay: `${index * 80}ms` }}
      aria-label={`${card.rank} of ${SUIT_NAME[card.suit]}`}
    >
      <span className="text-lg font-bold leading-none">
        {card.rank}
        <span className="block">{SUIT_GLYPH[card.suit]}</span>
      </span>
      <span className="self-center text-3xl leading-none md:text-4xl" aria-hidden="true">
        {SUIT_GLYPH[card.suit]}
      </span>
      <span className="rotate-180 text-lg font-bold leading-none" aria-hidden="true">
        {card.rank}
      </span>
    </div>
  );
}

export function BlackjackGame({ room }: { room: RoomInfo }) {
  const wallet = useWallet();
  const shoe = useRef<Card[]>([]);
  const [bet, setBet] = useState(room.minBet);
  const [stake, setStake] = useState(0);
  const [player, setPlayer] = useState<Card[]>([]);
  const [dealer, setDealer] = useState<Card[]>([]);
  const [phase, setPhase] = useState<Phase>("betting");
  const [result, setResult] = useState<{ win: boolean; text: string } | null>(null);

  function draw() {
    if (shoe.current.length < 52) shoe.current = newShoe();
    return shoe.current.pop()!;
  }

  function settle(p: Card[], d: Card[], wager: number) {
    const pv = handValue(p);
    const dv = handValue(d);
    setPhase("done");
    if (pv > 21) return setResult({ win: false, text: `Bust with ${pv} — lost ${formatChips(wager)}` });
    if (dv > 21 || pv > dv) {
      wallet.payout("Blackjack", wager * 2);
      return setResult({ win: true, text: `${dv > 21 ? "Dealer busts" : `${pv} beats ${dv}`} — won ${formatChips(wager * 2)}` });
    }
    if (pv === dv) {
      wallet.payout("Blackjack push", wager);
      return setResult({ win: true, text: `Push at ${pv} — bet returned` });
    }
    setResult({ win: false, text: `Dealer ${dv} beats ${pv} — lost ${formatChips(wager)}` });
  }

  function dealerPlay(p: Card[], d: Card[], wager: number) {
    const hand = [...d];
    while (handValue(hand) < 17) hand.push(draw());
    setDealer(hand);
    settle(p, hand, wager);
  }

  function deal() {
    if (!wallet.placeBet("Blackjack", bet)) {
      setResult({ win: false, text: "Not enough chips for this bet" });
      return;
    }
    const p = [draw(), draw()];
    const d = [draw(), draw()];
    setPlayer(p);
    setDealer(d);
    setStake(bet);
    setResult(null);
    if (isBlackjack(p) || isBlackjack(d)) {
      setPhase("done");
      if (isBlackjack(p) && isBlackjack(d)) {
        wallet.payout("Blackjack push", bet);
        setResult({ win: true, text: "Both have blackjack — push" });
      } else if (isBlackjack(p)) {
        const win = Math.floor(bet * 2.5);
        wallet.payout("Blackjack", win);
        setResult({ win: true, text: `Blackjack! Paid 3:2 — won ${formatChips(win)}` });
      } else {
        setResult({ win: false, text: `Dealer blackjack — lost ${formatChips(bet)}` });
      }
      return;
    }
    setPhase("player");
  }

  function hit() {
    const p = [...player, draw()];
    setPlayer(p);
    if (handValue(p) > 21) settle(p, dealer, stake);
    else if (handValue(p) === 21) dealerPlay(p, dealer, stake);
  }

  function stand() {
    dealerPlay(player, dealer, stake);
  }

  function double() {
    if (!wallet.placeBet("Blackjack double", stake)) {
      setResult({ win: false, text: "Not enough chips to double" });
      return;
    }
    const wager = stake * 2;
    setStake(wager);
    const p = [...player, draw()];
    setPlayer(p);
    if (handValue(p) > 21) settle(p, dealer, wager);
    else dealerPlay(p, dealer, wager);
  }

  const hideHole = phase === "player";
  const dealerShown = hideHole ? dealer.slice(0, 1) : dealer;

  return (
    <GamePanel
      controls={
        <>
          <BetControls room={room} bet={bet} onChange={setBet} disabled={phase === "player"} />
          {phase === "player" ? (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={hit} className={primaryButton}>
                Hit
              </button>
              <button type="button" onClick={stand} className={secondaryButton}>
                Stand
              </button>
              <button
                type="button"
                onClick={double}
                disabled={player.length !== 2 || wallet.balance < stake}
                className={`${secondaryButton} col-span-2`}
              >
                Double down · {formatChips(stake)}
              </button>
            </div>
          ) : (
            <button type="button" onClick={deal} className={primaryButton}>
              Deal · {formatChips(bet)}
            </button>
          )}
          <ResultBanner result={result} />
          <p className="text-sm leading-relaxed text-muted">
            Six-deck shoe, reshuffled below 52 cards. Dealer stands on all 17s. Blackjack pays 3:2.
          </p>
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-10">
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted">
            Dealer {dealer.length > 0 && <span className="text-foreground tabular-nums">· {handValue(dealerShown)}</span>}
          </p>
          <div className="flex min-h-28 gap-2 md:min-h-36">
            {dealer.map((c, i) => (
              <PlayingCard key={c.id + i} card={c} hidden={hideHole && i === 1} index={i} />
            ))}
          </div>
        </div>
        <p className="font-serif text-sm uppercase tracking-[0.3em] text-primary/70">Blackjack pays 3 to 2</p>
        <div className="flex flex-col items-center gap-3">
          <div className="flex min-h-28 gap-2 md:min-h-36">
            {player.map((c, i) => (
              <PlayingCard key={c.id + i} card={c} index={i} />
            ))}
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-muted">
            You {player.length > 0 && <span className="text-foreground tabular-nums">· {handValue(player)}</span>}
            {stake > 0 && phase !== "betting" && <span className="text-primary"> · Bet {formatChips(stake)}</span>}
          </p>
        </div>
      </div>
    </GamePanel>
  );
}
