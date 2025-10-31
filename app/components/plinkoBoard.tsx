'use client';
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface PlinkoBoardProps {
  dropColumn: number;
  onDropComplete: (binIndex: number) => void;
  isDropping: boolean;
  reducedMotion?: boolean;
}

interface Ball {
  x: number;
  y: number;
  radius: number;
  velocityY: number;
  velocityX: number;
  currentRow: number;
  currentPosition: number;
  isDropping: boolean;
}

interface Peg {
  x: number;
  y: number;
  radius: number;
  leftBias: number;
}

export const PlinkoBoard: React.FC<PlinkoBoardProps> = ({
  dropColumn,
  onDropComplete,
  isDropping,
  reducedMotion = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const ballRef = useRef<Ball | null>(null);
  const [pegs, setPegs] = useState<Peg[][]>([]);
  const [bins, setBins] = useState<{ x: number; width: number }[]>([]);
  const [debugInfo, setDebugInfo] = useState<string>('');

  const ROWS = 12;
  const PEG_RADIUS = 8;
  const BALL_RADIUS = 12;
  const BIN_HEIGHT = 40;
  const SPACING = 35;

  // Draw board function
  const drawBoard = useCallback((
    ctx: CanvasRenderingContext2D,
    pegsArray: Peg[][],
    binsArray: { x: number; width: number }[],
    currentBall?: Ball | null
  ) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    gradient.addColorStop(0, '#1e3a8a');
    gradient.addColorStop(1, '#1e40af');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    binsArray.forEach((bin, index) => {
      const binGradient = ctx.createLinearGradient(bin.x, 0, bin.x + bin.width, 0);
      binGradient.addColorStop(0, index % 2 === 0 ? '#475569' : '#64748b');
      binGradient.addColorStop(1, index % 2 === 0 ? '#334155' : '#475569');
      ctx.fillStyle = binGradient;
      ctx.fillRect(bin.x, ctx.canvas.height - BIN_HEIGHT, bin.width, BIN_HEIGHT);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(bin.x, ctx.canvas.height - BIN_HEIGHT, bin.width, BIN_HEIGHT);
      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        index.toString(),
        bin.x + bin.width / 2,
        ctx.canvas.height - BIN_HEIGHT / 2 + 5
      );
    });

    pegsArray.forEach(row => {
      row.forEach(peg => {
        ctx.beginPath();
        ctx.arc(peg.x + 1, peg.y + 1, peg.radius, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(peg.x, peg.y, peg.radius, 0, 2 * Math.PI);
        const pegGradient = ctx.createRadialGradient(
          peg.x - 2, peg.y - 2, 1,
          peg.x, peg.y, peg.radius
        );
        pegGradient.addColorStop(0, '#fbbf24');
        pegGradient.addColorStop(1, '#d97706');
        ctx.fillStyle = pegGradient;
        ctx.fill();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    });

    if (currentBall && currentBall.isDropping) {
      ctx.beginPath();
      ctx.arc(currentBall.x + 2, currentBall.y + 2, currentBall.radius, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(currentBall.x, currentBall.y, currentBall.radius, 0, 2 * Math.PI);
      const isGolden = currentBall.currentRow > 6;
      const ballGradient = ctx.createRadialGradient(
        currentBall.x - 3, currentBall.y - 3, 0,
        currentBall.x, currentBall.y, currentBall.radius
      );
      if (isGolden) {
        ballGradient.addColorStop(0, '#fde68a');
        ballGradient.addColorStop(0.7, '#f59e0b');
        ballGradient.addColorStop(1, '#d97706');
      } else {
        ballGradient.addColorStop(0, '#fecaca');
        ballGradient.addColorStop(0.7, '#ef4444');
        ballGradient.addColorStop(1, '#dc2626');
      }
      ctx.fillStyle = ballGradient;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(currentBall.x - 3, currentBall.y - 3, currentBall.radius / 3, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();
    }

    if (!isDropping && !currentBall?.isDropping) {
      const startX = binsArray[dropColumn]?.x + (binsArray[dropColumn]?.width || 0) / 2;
      if (startX) {
        ctx.beginPath();
        ctx.moveTo(startX, 0);
        ctx.lineTo(startX, 60);
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(startX, 70, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#60a5fa';
        ctx.fill();
      }
    }
  }, [dropColumn, isDropping]);

  // Animation function
  const startAnimation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ballRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      if (!ballRef.current || !ballRef.current.isDropping) return;
      const ball = ballRef.current;

      ball.velocityY += reducedMotion ? 2 : 0.5;
      ball.y += ball.velocityY;

      if (ball.currentRow < ROWS) {
        const currentRowPegs = pegs[ball.currentRow];
        if (currentRowPegs) {
          const pegIndex = Math.min(ball.currentPosition, ball.currentRow);
          const peg = currentRowPegs[pegIndex];
          if (peg) {
            const distance = Math.sqrt((ball.x - peg.x) ** 2 + (ball.y - peg.y) ** 2);
            if (distance < ball.radius + peg.radius) {
              const goesLeft = Math.random() < peg.leftBias;
              ball.velocityX = goesLeft ? -3 : 3;
              ball.currentRow++;
              ball.currentPosition += goesLeft ? 0 : 1;
              ball.velocityY = -ball.velocityY * 0.7;
            }
          }
        }
      }

      ball.x += ball.velocityX;
      ball.velocityX *= 0.98;
      setDebugInfo(`Row: ${ball.currentRow} | Pos: ${ball.currentPosition}`);

      if (ball.y >= canvas.height - BALL_RADIUS - BIN_HEIGHT) {
        ball.isDropping = false;
        ball.y = canvas.height - BALL_RADIUS - BIN_HEIGHT;
        const binIndex = Math.floor(ball.x / (canvas.width / 13));
        const finalBin = Math.max(0, Math.min(12, binIndex));
        setTimeout(() => onDropComplete(finalBin), reducedMotion ? 100 : 500);
      }

      drawBoard(ctx, pegs, bins, ball);
      if (ball.isDropping) animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [pegs, bins, drawBoard, onDropComplete, reducedMotion]);

  // ✅ FIXED: Initialize board safely (runs only once)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 600;

    const newPegs: Peg[][] = [];
    for (let row = 0; row < ROWS; row++) {
      const rowPegs: Peg[] = [];
      const pegsInRow = row + 1;
      const startX = (canvas.width - (pegsInRow - 1) * SPACING) / 2;
      for (let peg = 0; peg < pegsInRow; peg++) {
        rowPegs.push({
          x: startX + peg * SPACING,
          y: 100 + row * SPACING,
          radius: PEG_RADIUS,
          leftBias: 0.5 + (Math.random() - 0.5) * 0.2
        });
      }
      newPegs.push(rowPegs);
    }

    const newBins: { x: number; width: number }[] = [];
    const binWidth = canvas.width / 13;
    for (let i = 0; i < 13; i++) {
      newBins.push({ x: i * binWidth, width: binWidth });
    }

    setPegs(() => newPegs);
    setBins(() => newBins);
    drawBoard(ctx, newPegs, newBins, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run only once

  // Handle drop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (isDropping && !ballRef.current) {
      const startX = bins[dropColumn]?.x + (bins[dropColumn]?.width || 0) / 2;
      ballRef.current = {
        x: startX || canvas.width / 2,
        y: 20,
        radius: BALL_RADIUS,
        velocityY: 0,
        velocityX: 0,
        currentRow: 0,
        currentPosition: dropColumn,
        isDropping: true
      };
      startAnimation();
    } else if (!isDropping && ballRef.current) {
      ballRef.current = null;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    }
  }, [isDropping, dropColumn, bins, startAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !pegs.length || !bins.length) return;
    if (!isDropping) drawBoard(ctx, pegs, bins, ballRef.current);
  }, [dropColumn, isDropping, drawBoard, pegs, bins]);

  return (
    <div className="relative bg-gradient-to-br from-slate-900 to-blue-900 rounded-2xl p-4 shadow-2xl border border-blue-500/20">
      <div className="flex justify-between items-center mb-4 px-2">
        <h3 className="text-white font-bold text-lg">Plinko Board</h3>
        <div className="flex gap-2">
          <div className="bg-blue-500/20 px-3 py-1 rounded-lg text-blue-200 text-sm">
            Column: {dropColumn}
          </div>
          {isDropping && (
            <div className="bg-green-500/20 px-3 py-1 rounded-lg text-green-200 text-sm animate-pulse">
              Dropping...
            </div>
          )}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-[500px] rounded-xl border-2 border-blue-400/30 shadow-lg"
      />

      {debugInfo && (
        <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-2 rounded-lg text-xs font-mono backdrop-blur-sm">
          {debugInfo}
        </div>
      )}

      <div className="mt-3 text-center">
        <p className="text-blue-200 text-sm">
          🎯 Ball will drop from selected column and bounce through pegs
        </p>
      </div>
    </div>
  );
};
