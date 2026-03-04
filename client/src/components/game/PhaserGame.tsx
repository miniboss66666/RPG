import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import MainScene from './MainScene';
import { Loader2 } from 'lucide-react';

interface PhaserGameProps {
  onGameOver: (score: number) => void;
  isStarted: boolean;
}

export function PhaserGame({ onGameOver, isStarted }: PhaserGameProps) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (!isStarted || !containerRef.current) return;
    
    setIsInitializing(true);

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 800,
      height: 500,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 },
          debug: false
        }
      },
      scene: [MainScene],
      backgroundColor: '#161622',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        pixelArt: false,
        antialias: true
      }
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Listen to custom event from MainScene
    game.events.on('game-over', (score: number) => {
      onGameOver(score);
    });

    // Give Phaser a moment to mount canvas
    setTimeout(() => setIsInitializing(false), 200);

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [isStarted, onGameOver]);

  return (
    <div className="relative w-full max-w-[800px] aspect-[8/5] bg-card rounded-2xl overflow-hidden game-container-glow border-2 border-primary/30">
      {!isStarted ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm z-10 p-6 text-center">
          <h2 className="text-4xl md:text-5xl text-white mb-4 text-shadow-neon font-display">
            NEON COLLECTOR
          </h2>
          <p className="text-muted-foreground mb-8 text-lg md:text-xl font-body">
            Use Arrow Keys or WASD to move.<br/>
            Collect pink orbs before time runs out!
          </p>
        </div>
      ) : isInitializing ? (
        <div className="absolute inset-0 flex items-center justify-center bg-background z-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      ) : null}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
