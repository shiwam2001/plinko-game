// app/page.tsx
'use client';
import React, { useState } from 'react';
import { PlinkoGame } from './components/plinkoGame';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'game' | 'verify'>('game');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-700">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-700">
                🎯 Plinko Lab
              </h1>
              <p className="text-gray-600/80 text-sm">
                Provably Fair Gaming
              </p>
            </div>
            
            <nav className="flex gap-4">
              <button
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'game' 
                    ? 'bg-white text-purple-600' 
                    : 'text-gray-600 hover:bg-white/20'
                }`}
                onClick={() => setActiveTab('game')}
              >
                🎮 Play Game
              </button>
              <button
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'verify' 
                    ? 'bg-white text-purple-600' 
                    : 'text-gray-600 hover:bg-white/20'
                }`}
                onClick={() => setActiveTab('verify')}
              >
                🔍 Verify
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Experience True Fairness
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Every drop is 100% verifiable with our provably fair system. 
            No hidden algorithms, complete transparency.
          </p>
        </section>

        {/* Game/Verify Content */}
        <div className="bg-white rounded-2xl shadow-2xl p-6">
          {activeTab === 'game' ? (
            <div>
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  Plinko Game
                </h3>
                <p className="text-gray-600">
                  Choose your bet, set your seed, and watch the ball drop!
                </p>
              </div>
              <PlinkoGame />
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                Round Verifier
              </h3>
              <p className="text-gray-600 mb-6">
                Verify any previous game round to ensure fairness
              </p>
              <a 
                href="/verify"
                className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Open Verifier Tool
              </a>
            </div>
          )}
        </div>

        {/* Features */}
        <section className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 text-gray-600">
            <div className="text-2xl mb-3">🔒</div>
            <h4 className="font-bold mb-2">Provably Fair</h4>
            <p className="text-gray-600/80 text-sm">
              Every result can be independently verified
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 text-gray-600">
            <div className="text-2xl mb-3">⚡</div>
            <h4 className="font-bold mb-2">Instant Play</h4>
            <p className="text-gray-600/80 text-sm">
              No signup required, start playing instantly
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 text-gray-600">
            <div className="text-2xl mb-3">🎯</div>
            <h4 className="font-bold mb-2">13 Bins</h4>
            <p className="text-gray-600/80 text-sm">
              Multiple payout options with up to 16x multiplier
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/20 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <p className="text-gray-600/60">
            © 2024 Plinko Lab - Demonstration purposes only
          </p>
        </div>
      </footer>
    </div>
  );
}