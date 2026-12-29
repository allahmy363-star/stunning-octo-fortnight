export function randomFloat() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
}

export function randomInt(maxExclusive: number) {
  return Math.floor(randomFloat() * maxExclusive);
}

export function shuffle<T>(items: T[]) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function crashPoint() {
  const r = randomFloat();
  const point = 0.99 / (1 - r);
  return Math.max(1, Math.floor(point * 100) / 100);
}
