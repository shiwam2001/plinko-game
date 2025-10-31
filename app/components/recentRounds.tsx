// app/components/RecentRounds.tsx
'use client';
import React, { useState, useEffect } from 'react';

interface Round {
  id: string;
  binIndex: number;
  payoutMultiplier: number;
  betCents: number;
  createdAt: string;
  clientSeed: string;
  commitHex: string;
}

interface RecentRoundsProps {
  limit?: number;
}

export const RecentRounds: React.FC<RecentRoundsProps> = ({ limit = 10 }) => {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecentRounds = async () => {
      try {
        // Mock data for demonstration
        const mockRounds: Round[] = Array.from({ length: limit }, (_, i) => ({
          id: `round-${i}`,
          binIndex: Math.floor(Math.random() * 13),
          payoutMultiplier: [16, 8, 4, 2, 1, 0.5, 0.2, 0.5, 1, 2, 4, 8, 16][Math.floor(Math.random() * 13)],
          betCents: 100,
          createdAt: new Date(Date.now() - i * 60000).toISOString(),
          clientSeed: `client-seed-${i}`,
          commitHex: `commit-${i}`
        }));
        
        setRounds(mockRounds);
      } catch (error) {
        console.error('Failed to fetch recent rounds:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentRounds();
  }, [limit]);

  const getBinColor = (binIndex: number) => {
    const colors = [
      '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', 
      '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', 
      '#3b82f6', '#6366f1', '#8b5cf6'
    ];
    return colors[binIndex] || '#6b7280';
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="recent-rounds">
        <h4>Recent Rounds</h4>
        <div className="loading">Loading rounds...</div>
      </div>
    );
  }

  return (
    <div className="recent-rounds">
      <div className="recent-rounds-header">
        <h4>🕐 Recent Rounds</h4>
        <span className="rounds-count">{rounds.length}</span>
      </div>
      
      <div className="rounds-list">
        {rounds.map((round) => (
          <div key={round.id} className="round-item">
            <div className="round-main">
              <div 
                className="bin-indicator"
                style={{ backgroundColor: getBinColor(round.binIndex) }}
              >
                {round.binIndex}
              </div>
              
              <div className="round-details">
                <div className="round-multiplier">
                  {round.payoutMultiplier}x
                </div>
                <div className="round-profit">
                  +${((round.betCents * round.payoutMultiplier) / 100).toFixed(2)}
                </div>
              </div>
            </div>
            
            <div className="round-meta">
              <div className="round-time">
                {formatTime(round.createdAt)}
              </div>
              <a 
                href={`/verify?roundId=${round.id}`}
                className="verify-link"
                title="Verify this round"
              >
                🔍
              </a>
            </div>
          </div>
        ))}
      </div>
      
      {rounds.length === 0 && (
        <div className="empty-state">
          <p>No rounds played yet</p>
          <p className="empty-subtitle">Start playing to see your rounds here!</p>
        </div>
      )}
    </div>
  );
};