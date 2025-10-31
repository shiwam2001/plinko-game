// app/types/verification.ts
export interface VerificationRequest {
  serverSeed: string;
  clientSeed: string;
  nonce: string;
  dropColumn: number;
}

export interface PathStep {
  row: number;
  direction: 'left' | 'right';
  position: number;
  pegIndex?: number;
}

export interface VerificationResult {
  commitHex: string;
  combinedSeed: string;
  pegMapHash: string;
  binIndex: number;
  matches: boolean;
  path?: PathStep[];
  error?: string;
}