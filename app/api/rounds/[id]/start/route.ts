// app/api/rounds/[id]/start/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { sha256 } from '@/lib/crypto';
import { PlinkoEngine } from '@/lib/plinkoEngine';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> } // params is now a Promise
) {
  try {
    // Await the params first
    const { id: roundId } = await params;
    
    const { clientSeed, betCents, dropColumn } = await request.json();

    console.log('Start request:', { roundId, clientSeed, betCents, dropColumn });

    // Validate inputs
    if (!clientSeed || betCents === undefined || dropColumn === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (dropColumn < 0 || dropColumn > 12) {
      return NextResponse.json(
        { error: 'Drop column must be between 0 and 12' },
        { status: 400 }
      );
    }

    // Find the round
    const round = await prisma.round.findUnique({
      where: { id: roundId }
    });

    if (!round) {
      return NextResponse.json(
        { error: 'Round not found' },
        { status: 404 }
      );
    }

    if (round.status !== 'CREATED') {
      return NextResponse.json(
        { error: 'Round already started' },
        { status: 400 }
      );
    }

    // Calculate combined seed and run simulation
    const combinedSeed = sha256(`${round.serverSeed}:${clientSeed}:${round.nonce}`);
    const engine = new PlinkoEngine(combinedSeed);
    const { binIndex, path } = engine.simulateDrop(dropColumn);
    const pegMapHash = engine.getPegMapHash();
    
    // Simple payout table (symmetric)
    const payoutMultiplier = calculatePayout(binIndex);

    console.log('Updating round with:', {
      clientSeed,
      combinedSeed,
      binIndex,
      payoutMultiplier
    });

    // Update round with client seed and game data
    const updatedRound = await prisma.round.update({
      where: { id: roundId },
      data: {
        status: 'STARTED',
        clientSeed: clientSeed,
        combinedSeed: combinedSeed,
        pegMapHash: pegMapHash,
        dropColumn: dropColumn,
        betCents: betCents,
        binIndex: binIndex,
        payoutMultiplier: payoutMultiplier,
        pathJson: JSON.stringify(path)
      }
    });

    console.log('Round updated successfully:', updatedRound.id);

    return NextResponse.json({
      roundId: updatedRound.id,
      pegMapHash: updatedRound.pegMapHash,
      rows: updatedRound.rows,
      binIndex: updatedRound.binIndex,
      payoutMultiplier: updatedRound.payoutMultiplier,
      clientSeed: updatedRound.clientSeed
    });
  } catch (error) {
    console.error('Start round error:', error);
    return NextResponse.json(
      { error: 'Failed to start round' },
      { status: 500 }
    );
  }
}

function calculatePayout(binIndex: number): number {
  const paytable = [16, 8, 4, 2, 1, 0.5, 0.2, 0.5, 1, 2, 4, 8, 16];
  return paytable[binIndex];
}