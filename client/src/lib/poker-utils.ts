export const PREMIUM_HANDS = ['AA', 'KK', 'JJ', 'TT', 'AKs', 'AKo', 'AQs', 'AQo'];

export const POSITIONS = ['SB', 'BB', 'UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN'];

export const BLIND_LEVELS = [
  { level: 1, small: 25, big: 50, ante: 0 },
  { level: 2, small: 50, big: 100, ante: 0 },
  { level: 3, small: 75, big: 150, ante: 0 },
  { level: 4, small: 100, big: 200, ante: 0 },
  { level: 5, small: 150, big: 300, ante: 0 },
  { level: 6, small: 200, big: 400, ante: 0 },
  { level: 7, small: 300, big: 600, ante: 0 },
  { level: 8, small: 400, big: 800, ante: 0 },
  { level: 9, small: 500, big: 1000, ante: 100 },
  { level: 10, small: 600, big: 1200, ante: 100 },
  { level: 11, small: 800, big: 1600, ante: 200 },
  { level: 12, small: 1000, big: 2000, ante: 200 },
  { level: 13, small: 1200, big: 2400, ante: 300 },
  { level: 14, small: 1500, big: 3000, ante: 300 },
  { level: 15, small: 2000, big: 4000, ante: 500 },
  { level: 16, small: 2500, big: 5000, ante: 500 },
  { level: 17, small: 3000, big: 6000, ante: 1000 },
  { level: 18, small: 4000, big: 8000, ante: 1000 },
  { level: 19, small: 5000, big: 10000, ante: 1000 },
  { level: 20, small: 6000, big: 12000, ante: 2000 },
  { level: 21, small: 8000, big: 16000, ante: 2000 },
  { level: 22, small: 10000, big: 20000, ante: 3000 },
  { level: 23, small: 12000, big: 24000, ante: 4000 },
  { level: 24, small: 15000, big: 30000, ante: 5000 },
  { level: 25, small: 20000, big: 40000, ante: 5000 },
];

export function isPremiumHand(cards: string): boolean {
  return PREMIUM_HANDS.includes(cards);
}

export function getBlindLevel(level: number) {
  return BLIND_LEVELS.find(bl => bl.level === level) || BLIND_LEVELS[0];
}

export function formatBlindLevel(level: number): string {
  const blindLevel = getBlindLevel(level);
  return `Level ${level} (${blindLevel.small}/${blindLevel.big})`;
}

export function getNextPosition(currentPosition: string): string {
  const currentIndex = POSITIONS.indexOf(currentPosition);
  return POSITIONS[(currentIndex + 1) % POSITIONS.length];
}
