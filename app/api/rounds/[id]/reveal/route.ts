// app/api/rounds/[id]/reveal/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> } // params is now a Promise
) {
  try {
    // Await the params first
    const { id: roundId } = await params;

    const round = await prisma.round.findUnique({
      where: { id: roundId }
    });

    if (!round || round.status !== 'STARTED') {
      return NextResponse.json(
        { error: 'Round not found or not ready for reveal' },
        { status: 404 }
      );
    }

    // Update round status and reveal server seed
    const updatedRound = await prisma.round.update({
      where: { id: roundId },
      data: {
        status: 'REVEALED',
        revealedAt: new Date()
      }
    });

    return NextResponse.json({
      serverSeed: updatedRound.serverSeed,
      clientSeed: updatedRound.clientSeed,
      nonce: updatedRound.nonce
    });
  } catch (error) {
    console.error('Reveal error:', error);
    return NextResponse.json(
      { error: 'Failed to reveal round' },
      { status: 500 }
    );
  }
}