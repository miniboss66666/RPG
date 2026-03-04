import { useState } from "react";
import { PhaserGame } from "@/components/game/PhaserGame";
import { Leaderboard } from "@/components/Leaderboard";
import { useCreateScore } from "@/hooks/use-scores";
import { Play, RotateCcw, Send, CheckCircle2 } from "lucide-react";

export default function Home() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [finalScore, setFinalScore] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  
  const createScoreMutation = useCreateScore();

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    setGameState('gameover');
    setHasSubmitted(false);
  };

  const handleStartGame = () => {
    setGameState('playing');
    setFinalScore(0);
  };

  const handleSubmitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || createScoreMutation.isPending || hasSubmitted) return;

    createScoreMutation.mutate(
      { playerName: playerName.trim(), score: finalScore },
      {
        onSuccess: () => {
          setHasSubmitted(true);
          setPlayerName(""); // clear input
        }
      }
    );
  };

  return (
    <div className="min-h-screen p-4 md:p-8 lg:p-12 pb-24">
      {/* Header */}
      <header className="mb-10 text-center max-w-7xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary font-display text-shadow-neon tracking-wider">
          NEON<span className="text-white drop-shadow-none">COLLECTOR</span>
        </h1>
        <p className="mt-4 text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
          Speed is everything. Collect the pink orbs before time runs out. 
          Will your name be remembered on the grid?
        </p>
      </header>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Left Column: Game Area */}
        <div className="col-span-1 lg:grid-cols-1 lg:col-span-8 flex flex-col gap-6 relative">
          
          {/* Game Window */}
          <div className="relative">
            <PhaserGame 
              isStarted={gameState === 'playing'} 
              onGameOver={handleGameOver} 
            />
            
            {/* Start Button Overlay */}
            {gameState === 'idle' && (
              <div className="absolute inset-0 z-20 flex items-center justify-center mt-32">
                <button 
                  onClick={handleStartGame}
                  className="group relative px-8 py-4 bg-primary text-white font-display text-2xl rounded-full overflow-hidden transition-transform active:scale-95 hover:scale-105 shadow-[0_0_30px_rgba(255,20,147,0.5)] border-2 border-white/20"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                  <span className="relative flex items-center gap-3">
                    <Play fill="currentColor" className="w-8 h-8" />
                    INSERT COIN
                  </span>
                </button>
              </div>
            )}

            {/* Game Over Overlay */}
            {gameState === 'gameover' && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/80 backdrop-blur-md rounded-2xl p-6 animate-in fade-in zoom-in duration-300">
                <div className="bg-card p-8 md:p-10 rounded-3xl border border-primary/30 box-shadow-neon max-w-md w-full text-center relative overflow-hidden">
                  
                  <h2 className="text-4xl font-display text-white mb-2 tracking-widest text-shadow-neon">GAME OVER</h2>
                  <p className="text-xl text-muted-foreground mb-6">Your final score</p>
                  
                  <div className="text-7xl font-black font-display text-primary mb-10 drop-shadow-[0_0_15px_rgba(255,20,147,0.5)]">
                    {finalScore}
                  </div>

                  {!hasSubmitted ? (
                    <form onSubmit={handleSubmitScore} className="space-y-4">
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={12}
                          required
                          placeholder="ENTER NAME"
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                          className="w-full bg-background border-2 border-muted focus:border-primary px-6 py-4 rounded-xl text-center text-2xl font-display text-white placeholder:text-muted-foreground focus:outline-none focus:ring-4 ring-primary/20 transition-all uppercase tracking-widest"
                          disabled={createScoreMutation.isPending}
                        />
                      </div>
                      
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={handleStartGame}
                          className="flex-1 py-4 bg-muted hover:bg-muted/80 text-white rounded-xl font-display font-bold text-lg flex items-center justify-center gap-2 transition-colors border border-transparent hover:border-white/10"
                        >
                          <RotateCcw className="w-5 h-5" />
                          RETRY
                        </button>
                        
                        <button
                          type="submit"
                          disabled={!playerName.trim() || createScoreMutation.isPending}
                          className="flex-[2] py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-display font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
                        >
                          {createScoreMutation.isPending ? (
                            <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <Send className="w-5 h-5" />
                              SAVE SCORE
                            </>
                          )}
                        </button>
                      </div>
                      
                      {createScoreMutation.isError && (
                        <p className="text-destructive text-sm font-bold mt-2">
                          {createScoreMutation.error.message}
                        </p>
                      )}
                    </form>
                  ) : (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4 fade-in">
                      <div className="flex items-center justify-center gap-3 text-secondary text-2xl font-display">
                        <CheckCircle2 className="w-8 h-8" />
                        SCORE SAVED!
                      </div>
                      <button
                        onClick={handleStartGame}
                        className="w-full py-4 bg-white text-background rounded-xl font-display font-bold text-xl flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] shadow-xl"
                      >
                        <Play fill="currentColor" className="w-6 h-6" />
                        PLAY AGAIN
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Leaderboard */}
        <div className="col-span-1 lg:col-span-4 h-[600px] lg:h-auto">
          <Leaderboard />
        </div>
        
      </div>
    </div>
  );
}
