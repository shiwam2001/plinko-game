// app/components/PlinkoGame.tsx
'use client';
import React, { useState, useCallback, useEffect } from 'react';
import { PlinkoBoard } from './plinkoBoard';
import { useAudio } from '../hooks/useAudio';

export interface RoundResult {
  roundId: string;
  binIndex: number;
  payoutMultiplier: number;
  betCents: number;
  totalPayout: number;
  serverSeed: string;
  commitHex: string;
  clientSeed: string;
  dropColumn: number;
  nonce: string;
  combinedSeed?: string;
  pegMapHash?: string;
}

interface PlinkoGameProps {
  onRoundComplete?: (result: RoundResult) => void;
}

export const PlinkoGame: React.FC<PlinkoGameProps> = ({ onRoundComplete }) => {
  const [betAmount, setBetAmount] = useState<number>(100);
  const [dropColumn, setDropColumn] = useState<number>(6);
  const [clientSeed, setClientSeed] = useState<string>('');
  const [isDropping, setIsDropping] = useState<boolean>(false);
  const [roundResult, setRoundResult] = useState<RoundResult | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [consecutiveCenters, setConsecutiveCenters] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const { playSound } = useAudio();

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Generate random client seed on component mount
  useEffect(() => {
    const randomSeed = Math.random().toString(36).substring(2, 15) + 
                      Math.random().toString(36).substring(2, 15);
    setClientSeed(randomSeed);
  }, []);

  const handleDropComplete = useCallback(async (binIndex: number) => {
    // Check for golden ball condition (3 consecutive center bins)
    if (binIndex === 6) {
      setConsecutiveCenters(prev => prev + 1);
    } else {
      setConsecutiveCenters(0);
    }

    setIsLoading(true);

    try {
      console.log('Starting round with client seed:', clientSeed);

      // Step 1: Commit phase
      const commitResponse = await fetch('/api/rounds/commit', { 
        method: 'POST' 
      });
      
      if (!commitResponse.ok) {
        throw new Error('Failed to commit round');
      }
      
      const commitData = await commitResponse.json();
      console.log('Commit data:', commitData);

      // Step 2: Start phase
      const startResponse = await fetch(`/api/rounds/${commitData.roundId}/start`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          clientSeed, 
          betCents: betAmount, 
          dropColumn 
        })
      });

      if (!startResponse.ok) {
        const errorData = await startResponse.json();
        throw new Error(errorData.error || 'Failed to start round');
      }

      const startData = await startResponse.json();
      console.log('Start data:', startData);

      // Step 3: Reveal phase
      const revealResponse = await fetch(`/api/rounds/${commitData.roundId}/reveal`, {
        method: 'POST'
      });

      if (!revealResponse.ok) {
        throw new Error('Failed to reveal round');
      }

      const revealData = await revealResponse.json();
      console.log('Reveal data:', revealData);

      const result: RoundResult = {
        roundId: commitData.roundId,
        binIndex: binIndex,
        payoutMultiplier: startData.payoutMultiplier,
        betCents: betAmount,
        totalPayout: betAmount * startData.payoutMultiplier,
        serverSeed: revealData.serverSeed,
        commitHex: commitData.commitHex,
        clientSeed: clientSeed,
        dropColumn: dropColumn,
        nonce: commitData.nonce,
        combinedSeed: startData.combinedSeed,
        pegMapHash: startData.pegMapHash
      };

      console.log('Final result:', result);
      setRoundResult(result);
      onRoundComplete?.(result);

      // Play success sound
      if (!isMuted) {
        playSound(800, 0.5);
      }

    } catch (error) {
      console.error('Game error:', error);
      if (!isMuted) {
        playSound(200, 0.3);
      }
      alert(error instanceof Error ? error.message : 'Game failed. Please try again.');
    } finally {
      setIsLoading(false);
      setIsDropping(false);
    }
  }, [betAmount, clientSeed, dropColumn, isMuted, onRoundComplete, playSound]);

  const handleDrop = () => {
    if (isDropping || !clientSeed || isLoading) return;
    
    // Play drop sound
    if (!isMuted) {
      playSound(300, 0.1);
    }
    
    setIsDropping(true);
    setRoundResult(null);
  };

  const calculatePayout = (binIndex: number): number => {
    const paytable = [16, 8, 4, 2, 1, 0.5, 0.2, 0.5, 1, 2, 4, 8, 16];
    return paytable[binIndex];
  };

  const generateRandomSeed = () => {
    const randomSeed = Math.random().toString(36).substring(2, 15) + 
                      Math.random().toString(36).substring(2, 15);
    setClientSeed(randomSeed);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Controls Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              title={isMuted ? 'Unmute' : 'Mute'}
              disabled={isDropping || isLoading}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
            
            <button
              onClick={() => setReducedMotion(!reducedMotion)}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              title={reducedMotion ? 'Enable Animations' : 'Reduce Animations'}
              disabled={isDropping || isLoading}
            >
              {reducedMotion ? '🐌' : '💨'}
            </button>
          </div>

          {consecutiveCenters >= 2 && (
            <div className="bg-yellow-100 border border-yellow-400 px-4 py-2 rounded-lg">
              🏆 {3 - consecutiveCenters} more center for Golden Ball!
            </div>
          )}

          {(isDropping || isLoading) && (
            <div className="bg-blue-100 border border-blue-400 px-4 py-2 rounded-lg">
              {isLoading ? '🔄 Processing...' : '🎯 Ball Dropping...'}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bet Amount: ${betAmount / 100}
            </label>
            <input
              type="range"
              min="100"
              max="1000"
              step="100"
              value={betAmount}
              onChange={(e) => setBetAmount(Number(e.target.value))}
              className="w-full"
              disabled={isDropping || isLoading}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>$1</span>
              <span>$10</span>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Drop Column: {dropColumn}
            </label>
            <input
              type="range"
              min="0"
              max="12"
              value={dropColumn}
              onChange={(e) => setDropColumn(Number(e.target.value))}
              className="w-full"
              disabled={isDropping || isLoading}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Left</span>
              <span>Center</span>
              <span>Right</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Client Seed
              </label>
              <button
                onClick={generateRandomSeed}
                className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 transition-colors"
                disabled={isDropping || isLoading}
              >
                Generate
              </button>
            </div>
            <input
              type="text"
              value={clientSeed}
              onChange={(e) => setClientSeed(e.target.value)}
              placeholder="Enter client seed for fairness"
              className="w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              disabled={isDropping || isLoading}
            />
            <p className="text-xs text-gray-500 mt-1">
              This seed ensures game fairness
            </p>
          </div>
        </div>

        <button
          onClick={handleDrop}
          disabled={isDropping || !clientSeed || isLoading}
          className="w-full bg-purple-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors transform hover:scale-105 disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing Round...
            </>
          ) : isDropping ? (
            '🎯 Ball is Dropping...'
          ) : (
            '🎯 Drop Ball!'
          )}
        </button>
      </div>

      {/* Plinko Board */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <PlinkoBoard
          dropColumn={dropColumn}
          onDropComplete={handleDropComplete}
          isDropping={isDropping}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Results Section */}
      {roundResult && (
        <div className="mt-6 p-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
          <h4 className="font-semibold text-green-800 mb-4 text-xl">🎉 Round Complete!</h4>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Landed in bin:</span>
                <strong className="text-green-700 text-lg">{roundResult.binIndex}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payout:</span>
                <strong className="text-purple-700">{roundResult.payoutMultiplier}x</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">You won:</span>
                <strong className="text-green-700 text-lg">
                  ${(roundResult.totalPayout / 100).toFixed(2)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Client Seed:</span>
                <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {roundResult.clientSeed.substring(0, 8)}...
                </code>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <a 
                href={`/verify?roundId=${roundResult.roundId}`}
                className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
              >
                🔍 Verify This Round
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Payout Table */}
      <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
        <h4 className="font-semibold text-gray-800 mb-4 text-lg">💰 Payout Table</h4>
        <div className="grid grid-cols-13 gap-1 text-xs">
          {[16, 8, 4, 2, 1, 0.5, 0.2, 0.5, 1, 2, 4, 8, 16].map((multiplier, index) => (
            <div 
              key={index} 
              className={`text-center p-3 rounded transition-all ${
                roundResult?.binIndex === index 
                  ? 'bg-green-100 border-2 border-green-500 transform scale-105' 
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <div className="font-bold text-gray-800">Bin {index}</div>
              <div className={`font-semibold ${
                multiplier >= 8 ? 'text-green-600' : 
                multiplier >= 2 ? 'text-blue-600' : 
                'text-gray-600'
              }`}>
                {multiplier}x
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};