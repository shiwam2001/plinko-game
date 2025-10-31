// app/lib/crypto.ts
import { createHash } from 'crypto';

export function sha256(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

// Xorshift32 PRNG implementation
export class Xorshift32 {
  private state: number;

  constructor(seed: number) {
    this.state = seed;
  }

  next(): number {
    this.state ^= this.state << 13;
    this.state ^= this.state >> 17;
    this.state ^= this.state << 5;
    return (this.state >>> 0) / 0xffffffff;
  }
}

export function seedFromCombinedSeed(combinedSeed: string): number {
  const firstFourBytes = combinedSeed.substring(0, 8);
  return parseInt(firstFourBytes, 16);
}