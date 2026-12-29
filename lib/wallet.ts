"use client";

import useSWR from "swr";

export type WalletEntry = {
  id: string;
  label: string;
  amount: number;
  at: number;
};

export type WalletState = {
  balance: number;
  history: WalletEntry[];
  claims: Record<string, number>;
  totalWagered: number;
  loaded?: boolean;
};

const KEY = "gm-casino-wallet-v1";
const STARTING_BALANCE = 5000;

const initialState: WalletState = { balance: STARTING_BALANCE, history: [], claims: {}, totalWagered: 0 };

function read(): WalletState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...initialState, loaded: true };
    const parsed = JSON.parse(raw) as WalletState;
    if (typeof parsed.balance !== "number" || !Number.isFinite(parsed.balance)) return { ...initialState, loaded: true };
    return { ...initialState, ...parsed, loaded: true };
  } catch {
    return { ...initialState, loaded: true };
  }
}

function write(state: WalletState) {
  const persisted: WalletState = { ...state };
  delete persisted.loaded;
  window.localStorage.setItem(KEY, JSON.stringify(persisted));
}

export function useWallet() {
  const { data, mutate } = useSWR<WalletState>(KEY, read, {
    fallbackData: initialState,
    revalidateOnFocus: false,
  });
  const state = data ?? initialState;

  function apply(label: string, amount: number, wagered = 0) {
    const current = read();
    const next: WalletState = {
      ...current,
      balance: Math.max(0, Math.round((current.balance + amount) * 100) / 100),
      totalWagered: current.totalWagered + wagered,
      history: [{ id: crypto.randomUUID(), label, amount, at: Date.now() }, ...current.history].slice(0, 50),
    };
    write(next);
    mutate(next, { revalidate: false });
    return next;
  }

  function placeBet(label: string, amount: number) {
    const current = read();
    if (amount <= 0 || amount > current.balance) return false;
    apply(`${label} bet`, -amount, amount);
    return true;
  }

  function payout(label: string, amount: number) {
    if (amount <= 0) return;
    apply(`${label} win`, amount);
  }

  function claim(packageId: string, label: string, chips: number, cooldownHours: number, maxBalance?: number) {
    const current = read();
    const last = current.claims[packageId] ?? 0;
    if (Date.now() - last < cooldownHours * 3600_000) return false;
    if (maxBalance !== undefined && current.balance >= maxBalance) return false;
    const next = { ...current, claims: { ...current.claims, [packageId]: Date.now() } };
    write(next);
    apply(label, chips);
    return true;
  }

  return { ...state, loaded: Boolean(state.loaded), placeBet, payout, claim };
}
