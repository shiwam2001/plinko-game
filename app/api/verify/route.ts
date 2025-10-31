// app/api/verify/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { sha256 } from '@/lib/crypto';
import { PlinkoEngine } from '@/lib/plinkoEngine';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface VerificationRequest {
  serverSeed: string;
  clientSeed: string;
  nonce: string;
  dropColumn: number;
}

export interface VerificationResult {
  commitHex: string;
  combinedSeed: string;
  pegMapHash: string;
  binIndex: number;
  matches: boolean;
  path?: Array<{
    row: number;
    direction: 'left' | 'right';
    position: number;
    pegIndex?: number;
  }>;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { serverSeed, clientSeed, nonce, dropColumn }: VerificationRequest = await request.json();

    console.log('Verification request:', { serverSeed, clientSeed, nonce, dropColumn });

    // Validate inputs
    if (!serverSeed || !clientSeed || !nonce || dropColumn === undefined) {
      return NextResponse.json(
        { 
          commitHex: '',
          combinedSeed: '',
          pegMapHash: '',
          binIndex: -1,
          matches: false,
          error: 'All fields are required' 
        },
        { status: 400 }
      );
    }

    if (dropColumn < 0 || dropColumn > 12) {
      return NextResponse.json(
        { 
          commitHex: '',
          combinedSeed: '',
          pegMapHash: '',
          binIndex: -1,
          matches: false,
          error: 'Drop column must be between 0 and 12' 
        },
        { status: 400 }
      );
    }

    // Calculate commit hex
    const commitHex = sha256(`${serverSeed}:${nonce}`);
    
    // Calculate combined seed
    const combinedSeed = sha256(`${serverSeed}:${clientSeed}:${nonce}`);
    
    // Run Plinko simulation
    const engine = new PlinkoEngine(combinedSeed);
    const { binIndex, path } = engine.simulateDrop(dropColumn);
    const pegMapHash = engine.getPegMapHash();

    // Check if this matches any existing round in database
    let matches = false;
    try {
      const existingRound = await prisma.round.findFirst({
        where: {
          serverSeed,
          clientSeed,
          nonce,
          dropColumn,
          binIndex
        }
      });
      matches = !!existingRound;
    } catch (dbError) {
      console.log('Database check skipped:', dbError);
      // Continue without database check if there's an error
    }

    const result: VerificationResult = {
      commitHex,
      combinedSeed,
      pegMapHash,
      binIndex,
      matches,
      path
    };

    console.log('Verification result:', result);

    return NextResponse.json(result);

  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { 
        commitHex: '',
        combinedSeed: '',
        pegMapHash: '',
        binIndex: -1,
        matches: false,
        error: 'Internal server error during verification' 
      },
      { status: 500 }
    );
  }
}