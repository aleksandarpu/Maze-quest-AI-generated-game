
import React from 'react';

// Define interface for props to ensure TypeScript compatibility
interface PlayerInfoProps {
  player: {
    avatar: string;
    color: string;
    name: string;
    steps: number;
    score: number;
  };
  isCurrentTurn: boolean;
  isLocal: boolean;
}

// Using React.FC to properly handle standard React props like 'key'
const PlayerInfo: React.FC<PlayerInfoProps> = ({ player, isCurrentTurn, isLocal }) => {
  return (
    <div className={`p-4 rounded-xl transition-all duration-300 border-2 ${
      isCurrentTurn ? 'border-yellow-400 bg-yellow-400/10 shadow-[0_0_15px_rgba(250,204,21,0.3)]' : 'border-slate-700 bg-slate-800/50'
    }`}>
      <div className="flex items-center gap-3">
        <div className="text-3xl bg-slate-700 rounded-full p-2 w-12 h-12 flex items-center justify-center border-2" style={{ borderColor: player.color }}>
          {player.avatar}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg truncate max-w-[100px]">{player.name}</span>
            {isLocal && <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 rounded uppercase font-bold tracking-wider">You</span>}
          </div>
          <div className="flex gap-4 text-sm mt-1">
            <div className="flex items-center gap-1">
              <span className="text-slate-400">Steps:</span>
              <span className={`font-mono font-bold ${player.steps > 0 ? 'text-green-400' : 'text-red-400'}`}>{player.steps}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400">Pts:</span>
              <span className="text-yellow-400 font-bold">{player.score}</span>
            </div>
          </div>
        </div>
        {isCurrentTurn && (
          <div className="animate-pulse flex flex-col items-center">
             <div className="h-2 w-2 rounded-full bg-yellow-400"></div>
             <span className="text-[8px] font-bold text-yellow-400 mt-1 uppercase">Turn</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerInfo;
