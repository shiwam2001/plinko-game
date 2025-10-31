// app/verify/page.tsx
'use client';
import React, { useState } from 'react';

interface PathStep {
  row: number;
  direction: 'left' | 'right';
  position: number;
  pegIndex?: number;
}

interface VerificationResult {
  commitHex: string;
  combinedSeed: string;
  pegMapHash: string;
  binIndex: number;
  matches: boolean;
  path?: PathStep[];
  error?: string;
}

export default function VerifierPage() {
  const [serverSeed, setServerSeed] = useState<string>('');
  const [clientSeed, setClientSeed] = useState<string>('');
  const [nonce, setNonce] = useState<string>('');
  const [dropColumn, setDropColumn] = useState<number>(6);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!serverSeed.trim() || !clientSeed.trim() || !nonce.trim()) {
      setVerificationResult({
        commitHex: '',
        combinedSeed: '',
        pegMapHash: '',
        binIndex: -1,
        matches: false,
        error: 'Please fill in all required fields'
      });
      return;
    }

    setIsLoading(true);
    setVerificationResult(null);
    
    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serverSeed: serverSeed.trim(),
          clientSeed: clientSeed.trim(),
          nonce: nonce.trim(),
          dropColumn
        })
      });
      
      const result: VerificationResult = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Verification request failed');
      }
      
      setVerificationResult(result);
    } catch (error) {
      console.error('Verification failed:', error);
      setVerificationResult({
        commitHex: '',
        combinedSeed: '',
        pegMapHash: '',
        binIndex: -1,
        matches: false,
        error: error instanceof Error ? error.message : 'Verification failed. Please check your inputs and try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderPathStep = (step: PathStep, index: number) => (
    <div key={index} className="flex items-center gap-4 p-3 bg-white border border-gray-200 rounded-lg mb-2">
      <span className="font-semibold text-gray-700 min-w-[80px]">Row {step.row}:</span>
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
        step.direction === 'left' 
          ? 'bg-blue-100 text-blue-800 border border-blue-200' 
          : 'bg-green-100 text-green-800 border border-green-200'
      }`}>
        {step.direction === 'left' ? '⬅️ Left' : '➡️ Right'}
      </span>
      <span className="text-gray-600 text-sm">Position: {step.position}</span>
      {step.pegIndex !== undefined && (
        <span className="text-gray-500 text-sm">Peg: {step.pegIndex}</span>
      )}
    </div>
  );

  const clearForm = () => {
    setServerSeed('');
    setClientSeed('');
    setNonce('');
    setDropColumn(6);
    setVerificationResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 text-black to-blue-700 py-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔍 Plinko Fairness Verifier
          </h1>
          <p className="text-gray-600 text-lg">
            Verify any game round to ensure complete transparency and fairness
          </p>
        </div>
        
        <form onSubmit={handleVerify} className="space-y-6 mb-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Server Seed *
              </label>
              <input
                type="text"
                value={serverSeed}
                onChange={(e) => setServerSeed(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Enter server seed from game round"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Client Seed *
              </label>
              <input
                type="text"
                value={clientSeed}
                onChange={(e) => setClientSeed(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Enter client seed from game round"
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Nonce *
              </label>
              <input
                type="text"
                value={nonce}
                onChange={(e) => setNonce(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder="Enter nonce from game round"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Drop Column (0-12) *
              </label>
              <input
                type="number"
                min="0"
                max="12"
                value={dropColumn}
                onChange={(e) => setDropColumn(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                required
              />
              <p className="text-xs text-gray-500">
                The column where the ball was dropped (0=left, 12=right)
              </p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button 
              type="submit" 
              disabled={isLoading}
              className="flex-1 bg-purple-600 text-white py-4 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Verifying...
                </>
              ) : (
                '🔍 Verify Round'
              )}
            </button>
            
            <button 
              type="button"
              onClick={clearForm}
              className="px-6 bg-gray-500 text-white py-4 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Clear
            </button>
          </div>
        </form>

        {verificationResult && (
          <div className="verification-result mt-8 p-6 border-2 rounded-xl bg-gradient-to-br from-gray-50 to-blue-50">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Verification Result
            </h2>
            
            {verificationResult.error ? (
              <div className="error-message p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">❌</div>
                  <div>
                    <h3 className="font-semibold text-red-800 text-lg">Verification Failed</h3>
                    <p className="text-red-700 mt-1">{verificationResult.error}</p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="result-grid grid md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-4">
                    <div className="result-item">
                      <strong className="block text-sm font-medium text-gray-600 mb-2">
                        Commit Hash
                      </strong>
                      <code className="text-xs bg-white p-3 rounded-lg border border-gray-200 break-all font-mono">
                        {verificationResult.commitHex}
                      </code>
                    </div>
                    
                    <div className="result-item">
                      <strong className="block text-sm font-medium text-gray-600 mb-2">
                        Combined Seed
                      </strong>
                      <code className="text-xs bg-white p-3 rounded-lg border border-gray-200 break-all font-mono">
                        {verificationResult.combinedSeed}
                      </code>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="result-item">
                      <strong className="block text-sm font-medium text-gray-600 mb-2">
                        Peg Map Hash
                      </strong>
                      <code className="text-xs bg-white p-3 rounded-lg border border-gray-200 break-all font-mono">
                        {verificationResult.pegMapHash}
                      </code>
                    </div>
                    
                    <div className="result-item">
                      <strong className="block text-sm font-medium text-gray-600 mb-2">
                        Final Bin
                      </strong>
                      <div className={`text-2xl font-bold p-4 rounded-lg text-center ${
                        verificationResult.matches 
                          ? 'bg-green-100 text-green-700 border-2 border-green-300' 
                          : 'bg-red-100 text-red-700 border-2 border-red-300'
                      }`}>
                        Bin {verificationResult.binIndex}
                        <div className="text-sm mt-1">
                          {verificationResult.matches ? '✅ Verified Match' : '❌ No Match Found'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {verificationResult.path && verificationResult.path.length > 0 && (
                  <div className="path-replay">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <span>🔄 Ball Path Replay</span>
                    </h3>
                    <div className="path-steps space-y-2 max-h-80 overflow-y-auto p-4 bg-white border-2 border-gray-200 rounded-lg">
                      {verificationResult.path.map(renderPathStep)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200 ">
          <h3 className="font-semibold text-blue-800 text-xl mb-4 flex items-center gap-2">
            <span>📖 How to Use the Verifier</span>
          </h3>
          <ol className="text-blue-700 space-y-3">
            <li className="flex items-start gap-3">
              <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">1</span>
              <span>Enter the server seed, client seed, nonce, and drop column from your game round</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">2</span>
              <span>Click  to recompute the entire game deterministically</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">3</span>
              <span>Compare the computed bin with your actual game result</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">4</span>
              <span>If they match ✅, the round was fair and verifiable</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">5</span>
              <span>If they do not match ❌, check your inputs or contact support</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}