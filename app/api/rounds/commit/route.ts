// app/api/rounds/commit/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { sha256 } from '@/lib/crypto';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Generate random server seed
    const serverSeed = Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');

    const nonce = Date.now().toString();
    const commitHex = sha256(`${serverSeed}:${nonce}`);

    // Create round in database
    const round = await prisma.round.create({
      data: {
        nonce,
        commitHex,
        serverSeed,
        status: 'CREATED',
        betCents: 0, // Will be updated later
        clientSeed: '', // Will be updated later
        dropColumn: 6, // Default center
        rows: 12
      }
    });

    return NextResponse.json({
      roundId: round.id,
      commitHex: round.commitHex,
      nonce: round.nonce
    });
  } catch (error) {
    console.error('Commit error:', error);
    return NextResponse.json(
      { error: 'Failed to create round' },
      { status: 500 }
    );
  }
}