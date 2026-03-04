import { useScores } from "@/hooks/use-scores";
import { Trophy, Medal, Star, AlertCircle, Clock } from "lucide-react";

export function Leaderboard() {
  const { data: scores, isLoading, isError } = useScores();

  // Sort scores descending by default and take top 10
  const topScores = scores 
    ? [...scores].sort((a, b) => b.score - a.score).slice(0, 10) 
    : [];

  return (
    <div className="flex flex-col h-full bg-card rounded-3xl p-6 md:p-8 box-shadow-neon-cyan border-2 border-secondary/30 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-3 mb-8 z-10">
        <div className="p-3 bg-secondary/20 rounded-xl">
          <Trophy className="w-8 h-8 text-secondary" />
        </div>
        <h2 className="text-3xl text-white font-display text-shadow-neon-cyan tracking-wide">
          TOP PLAYERS
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4 z-10">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-48 space-y-4">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
            <p className="text-secondary font-display animate-pulse">LOADING DATA...</p>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-48 space-y-3 bg-destructive/10 rounded-2xl p-6 border border-destructive/20 text-center">
            <AlertCircle className="w-10 h-10 text-destructive mb-2" />
            <p className="text-destructive font-bold text-lg font-display">COMMUNICATION ERROR</p>
            <p className="text-muted-foreground text-sm">Could not retrieve leaderboard data.</p>
          </div>
        ) : topScores.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 space-y-3 opacity-70">
            <Clock className="w-12 h-12 text-muted-foreground mb-2" />
            <p className="text-white font-display text-xl">NO SCORES YET</p>
            <p className="text-muted-foreground">Be the first to claim the top spot!</p>
          </div>
        ) : (
          topScores.map((entry, index) => (
            <div 
              key={entry.id} 
              className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 hover:scale-[1.02] ${
                index === 0 
                  ? 'bg-gradient-to-r from-secondary/20 to-secondary/5 border border-secondary/50 shadow-[0_0_15px_rgba(0,255,255,0.15)]' 
                  : index === 1 
                  ? 'bg-card border border-muted-foreground/30' 
                  : index === 2
                  ? 'bg-card border border-muted/50'
                  : 'bg-transparent border border-transparent hover:bg-card hover:border-muted/30'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-display font-bold text-lg ${
                  index === 0 ? 'bg-secondary text-background shadow-[0_0_10px_rgba(0,255,255,0.5)]' :
                  index === 1 ? 'bg-muted-foreground text-background' :
                  index === 2 ? 'bg-muted text-foreground' :
                  'text-muted-foreground bg-background/50'
                }`}>
                  {index + 1}
                </div>
                <span className="font-display text-lg text-white tracking-wide truncate max-w-[120px] sm:max-w-[150px]">
                  {entry.playerName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl text-primary font-bold">
                  {entry.score}
                </span>
                <Star className={`w-5 h-5 ${index === 0 ? 'text-primary fill-primary animate-pulse' : 'text-primary/50'}`} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
