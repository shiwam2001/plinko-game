// app/hooks/useAudio.ts
import { useRef, useCallback } from 'react';

declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}

export const useAudio = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const initializeAudio = useCallback((): boolean => {
    if (!audioContextRef.current) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          audioContextRef.current = new AudioContextClass();
          return true;
        }
      } catch (error) {
        console.warn('AudioContext not supported:', error);
      }
      return false;
    }
    return true;
  }, []);

  const playSound = useCallback((frequency: number, duration: number): void => {
    if (!initializeAudio() || !audioContextRef.current) return;

    try {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + duration);
    } catch (error) {
      console.warn('Sound playback failed:', error);
    }
  }, [initializeAudio]);

  return { playSound, initializeAudio };
};