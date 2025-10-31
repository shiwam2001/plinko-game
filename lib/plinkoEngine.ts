// app/lib/plinkoEngine.ts
import { Xorshift32, seedFromCombinedSeed, sha256 } from './crypto';

export interface Peg {
  leftBias: number;
}

export interface Row {
  pegs: Peg[];
}

export interface PlinkoPath {
  row: number;
  pegIndex: number;
  direction: 'left' | 'right';
  position: number;
}

export class PlinkoEngine {
  private rows: number;
  private prng: Xorshift32;
  private pegMap: Row[];

  constructor(combinedSeed: string, rows: number = 12) {
    this.rows = rows;
    const seed = seedFromCombinedSeed(combinedSeed);
    this.prng = new Xorshift32(seed);
    this.pegMap = this.generatePegMap();
  }

  private generatePegMap(): Row[] {
    const pegMap: Row[] = [];
    
    for (let r = 0; r < this.rows; r++) {
      const row: Row = { pegs: [] };
      
      for (let p = 0; p <= r; p++) {
        const rand = this.prng.next();
        const leftBias = 0.5 + (rand - 0.5) * 0.2;
        row.pegs.push({
          leftBias: Math.round(leftBias * 1000000) / 1000000
        });
      }
      
      pegMap.push(row);
    }
    
    return pegMap;
  }

  getPegMapHash(): string {
    return sha256(JSON.stringify(this.pegMap));
  }

  simulateDrop(dropColumn: number): { binIndex: number; path: PlinkoPath[] } {
    let pos = dropColumn;
    const path: PlinkoPath[] = [];

    for (let r = 0; r < this.rows; r++) {
      const pegIndex = Math.min(pos, r);
      const peg = this.pegMap[r].pegs[pegIndex];
      
      // Apply drop column adjustment
      const adj = (dropColumn - Math.floor(this.rows / 2)) * 0.01;
      const adjustedBias = Math.max(0, Math.min(1, peg.leftBias + adj));
      
      const rand = this.prng.next();
      const direction = rand < adjustedBias ? 'left' : 'right';
      
      path.push({
        row: r,
        pegIndex,
        direction,
        position: pos
      });

      if (direction === 'right') {
        pos += 1;
      }
    }

    return { binIndex: pos, path };
  }

  getPegMap(): Row[] {
    return this.pegMap;
  }
}