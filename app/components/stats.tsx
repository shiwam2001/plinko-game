// app/components/GameStats.tsx
'use client';
import React, { useState, useEffect } from 'react';

interface GameStatsProps {
  sessionId: string;
  detailed?: boolean;
}

interface StatsData {
  totalRounds: number;
  totalWagered: number;
  totalWon: number;
  favoriteBin: number;
  biggestWin: number;
  currentStreak: number;
  bestStreak: number;
}

export const GameStats: React.FC<GameStatsProps> = ({ sessionId, detailed = false }) => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // In a real app, this would fetch from your API
        // For now, we'll simulate with mock data
        const mockStats: StatsData = {
          totalRounds: 42,
          totalWagered: 4200,
          totalWon: 5678,
          favoriteBin: 6,
          biggestWin: 1600,
          currentStreak: 3,
          bestStreak: 8
        };
        
        setStats(mockStats);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [sessionId]);

  if (isLoading) {
    return (
      <div className="stats-container">
        <h3>Game Statistics</h3>
        <div className="loading">Loading stats...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="stats-container">
        <h3>Game Statistics</h3>
        <div className="error">Failed to load statistics</div>
      </div>
    );
  }

  const profit = stats.totalWon - stats.totalWagered;
  const roi = ((profit / stats.totalWagered) * 100) || 0;

  return (
    <div className="stats-container">
      <h3>📊 Game Statistics</h3>
      
      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-value">{stats.totalRounds}</div>
          <div className="stat-label">Total Rounds</div>
        </div>
        
        <div className="stat-item">
          <div className="stat-value">${(stats.totalWagered / 100).toFixed(2)}</div>
          <div className="stat-label">Total Wagered</div>
        </div>
        
        <div className="stat-item">
          <div className="stat-value" style={{ color: profit >= 0 ? '#10b981' : '#ef4444' }}>
            ${(profit / 100).toFixed(2)}
          </div>
          <div className="stat-label">Profit/Loss</div>
        </div>
        
        <div className="stat-item">
          <div className="stat-value" style={{ color: roi >= 0 ? '#10b981' : '#ef4444' }}>
            {roi.toFixed(1)}%
          </div>
          <div className="stat-label">ROI</div>
        </div>
      </div>

      {detailed && (
        <div className="detailed-stats">
          <div className="stat-row">
            <span>Favorite Bin:</span>
            <strong>Bin {stats.favoriteBin}</strong>
          </div>
          <div className="stat-row">
            <span>Biggest Win:</span>
            <strong>${(stats.biggestWin / 100).toFixed(2)}</strong>
          </div>
          <div className="stat-row">
            <span>Current Streak:</span>
            <strong>{stats.currentStreak} rounds</strong>
          </div>
          <div className="stat-row">
            <span>Best Streak:</span>
            <strong>{stats.bestStreak} rounds</strong>
          </div>
        </div>
      )}

      <div className="stats-actions">
        <button 
          className="export-btn"
          onClick={() => {
            // Export stats functionality
            const data = JSON.stringify(stats, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `plinko-stats-${sessionId}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          📥 Export Stats
        </button>
      </div>
    </div>
  );
};