
import React from 'react';
import { Tile, TileType, Player } from '../types';

interface MazeBoardProps {
  maze: Tile[][];
  players: Player[];
}

const MazeBoard: React.FC<MazeBoardProps> = ({ maze, players }) => {
  const getTileStyles = (type: TileType) => {
    switch (type) {
      case TileType.WALL:
        return 'bg-slate-700 shadow-inner border-slate-600';
      case TileType.START:
        return 'bg-blue-900/40 border-blue-500/30';
      case TileType.FINISH:
        return 'bg-green-900/40 border-green-500/30 animate-pulse';
      case TileType.QUESTION:
        return 'bg-purple-900/40 border-purple-500/30';
      default:
        return 'bg-slate-800/20 border-slate-700/20';
    }
  };

  const getTileLabel = (type: TileType) => {
    switch (type) {
      case TileType.START: return <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">Start</span>;
      case TileType.FINISH: return <span className="text-[10px] font-bold text-green-400 uppercase tracking-tighter">Goal</span>;
      case TileType.QUESTION: return <span className="text-lg">❓</span>;
      default: return null;
    }
  };

  return (
    <div className="relative inline-block border-4 border-slate-700 rounded-lg overflow-hidden bg-slate-900 shadow-2xl">
      <div 
        className="grid gap-0" 
        style={{ 
          gridTemplateColumns: `repeat(${maze[0].length}, 40px)`,
          gridTemplateRows: `repeat(${maze.length}, 40px)`
        }}
      >
        {maze.flat().map((tile, i) => (
          <div 
            key={`${tile.x}-${tile.y}`}
            className={`w-[40px] h-[40px] border-[0.5px] flex items-center justify-center relative transition-colors duration-200 ${getTileStyles(tile.type)}`}
          >
            {getTileLabel(tile.type)}
          </div>
        ))}
      </div>
      
      {/* Players Overlay */}
      {players.map((player) => (
        <div
          key={player.id}
          className="absolute w-[40px] h-[40px] flex items-center justify-center transition-all duration-300 ease-out pointer-events-none"
          style={{
            left: `${player.position.x * 40}px`,
            top: `${player.position.y * 40}px`,
            zIndex: 10
          }}
        >
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center text-xl shadow-lg border-2"
            style={{ 
              backgroundColor: `${player.color}dd`,
              borderColor: 'white',
              boxShadow: `0 0 10px ${player.color}88`
            }}
          >
            {player.avatar}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MazeBoard;
