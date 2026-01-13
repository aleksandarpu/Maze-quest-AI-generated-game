
import React, { useState, useEffect, useCallback } from 'react';
import { gameService } from './services/gameService';
import { generateQuizQuestion } from './services/geminiService';
import { GameState, Player, QuizQuestion, TileType } from './types';
import { PLAYER_COLORS, AVATARS, INITIAL_STEPS } from './constants';
import MazeBoard from './components/MazeBoard';
import PlayerInfo from './components/PlayerInfo';
import QuizModal from './components/QuizModal';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [localPlayerId, setLocalPlayerId] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>('');
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  useEffect(() => {
    // Check if we are intentionally opening a new player instance
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('newPlayer')) {
      sessionStorage.removeItem('maze_player_id');
      // Clean up URL to prevent accidental resets on manual refresh
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const unsubscribe = gameService.subscribe((state) => {
      setGameState(state);
    });

    const savedId = sessionStorage.getItem('maze_player_id');
    if (savedId) setLocalPlayerId(savedId);

    return () => unsubscribe();
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return;

    const id = Math.random().toString(36).substr(2, 9);
    const usedColors = gameState?.players.map(p => p.color) || [];
    const usedAvatars = gameState?.players.map(p => p.avatar) || [];
    
    const color = PLAYER_COLORS.find(c => !usedColors.includes(c)) || PLAYER_COLORS[0];
    const avatar = AVATARS.find(a => !usedAvatars.includes(a)) || AVATARS[0];

    const newPlayer: Player = {
      id,
      name: playerName,
      color,
      avatar,
      position: { x: 0, y: 0 },
      steps: INITIAL_STEPS,
      score: 0,
      isReady: false
    };

    sessionStorage.setItem('maze_player_id', id);
    setLocalPlayerId(id);
    gameService.joinRoom(newPlayer);
  };

  const handleStart = () => {
    gameService.startGame();
  };

  const openNewPlayerTab = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('newPlayer', 'true');
    window.open(url.toString(), '_blank');
  };

  const handleMove = useCallback(async (dx: number, dy: number) => {
    if (!gameState || gameState.currentTurnPlayerId !== localPlayerId || !!currentQuiz || isGeneratingQuiz) return;
    
    const tile = gameService.movePlayer(localPlayerId, dx, dy);
    
    if (tile?.type === TileType.QUESTION) {
      setIsGeneratingQuiz(true);
      const question = await generateQuizQuestion();
      setCurrentQuiz(question);
      setIsGeneratingQuiz(false);
    }
  }, [gameState, localPlayerId, currentQuiz, isGeneratingQuiz]);

  const handleQuizAnswer = (correct: boolean) => {
    gameService.updatePlayerQuizResult(localPlayerId, correct);
    setCurrentQuiz(null);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState?.status !== 'PLAYING') return;
      switch (e.key) {
        case 'ArrowUp': handleMove(0, -1); break;
        case 'ArrowDown': handleMove(0, 1); break;
        case 'ArrowLeft': handleMove(-1, 0); break;
        case 'ArrowRight': handleMove(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, gameState?.status]);

  if (!gameState) return <div className="flex h-screen items-center justify-center text-xl text-slate-500">Loading Game...</div>;

  const localPlayer = gameState.players.find(p => p.id === localPlayerId);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-6xl mx-auto">
      <header className="mb-8 text-center">
        <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2 italic">
          MAZE QUEST AI
        </h1>
        <p className="text-slate-400 font-inter text-sm md:text-base tracking-widest uppercase font-semibold">
          Multiplayer Turn-Based Strategy
        </p>
      </header>

      {gameState.status === 'LOBBY' && (
        <div className="w-full max-w-2xl bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
          {!localPlayerId ? (
            <form onSubmit={handleJoin} className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-100">Welcome, Adventurer</h2>
              <p className="text-slate-400">Enter your name to join the waiting room.</p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Your Hero Name..."
                  className="flex-1 bg-slate-800 border-2 border-slate-700 rounded-2xl px-6 py-4 text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  maxLength={12}
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] active:scale-95"
                >
                  Join Game
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-100">Waiting Room</h2>
                <div className="flex flex-col items-end">
                   <span className="bg-slate-800 px-4 py-1 rounded-full text-slate-400 text-sm font-mono">
                     {gameState.players.length} / 6 Players
                   </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {gameState.players.map(p => (
                  <div key={p.id} className="bg-slate-800/50 border border-slate-700 p-4 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-3xl grayscale-[0.5]">{p.avatar}</span>
                      <span className="font-bold text-slate-200">{p.name} {p.id === localPlayerId ? '(You)' : ''}</span>
                    </div>
                    {p.isReady ? (
                      <span className="text-green-400 text-xs font-bold uppercase tracking-wider">Ready</span>
                    ) : (
                      <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Waiting...</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-4">
                <button
                  onClick={() => gameService.toggleReady(localPlayerId)}
                  className={`py-4 rounded-2xl font-bold text-lg transition-all ${
                    localPlayer?.isReady 
                      ? 'bg-green-600/20 text-green-400 border border-green-500/30' 
                      : 'bg-slate-100 text-slate-900 hover:bg-white shadow-[0_0_20px_rgba(255,255,255,0.1)]'
                  }`}
                >
                  {localPlayer?.isReady ? 'Unready' : 'Ready Up!'}
                </button>
                
                <button
                  onClick={openNewPlayerTab}
                  className="py-3 border-2 border-slate-700 hover:border-slate-600 text-slate-400 hover:text-slate-200 rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <span>➕ Add Another Player (Open New Tab)</span>
                </button>

                {gameState.players.length >= 1 && gameState.players.every(p => p.isReady) && (
                  <button
                    onClick={handleStart}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-2xl font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(139,92,246,0.3)] mt-4"
                  >
                    START SESSION
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {gameState.status === 'PLAYING' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest px-1">Adventurers</h3>
            <div className="space-y-3">
              {gameState.players.map(p => (
                <PlayerInfo
                  key={p.id}
                  player={p}
                  isCurrentTurn={gameState.currentTurnPlayerId === p.id}
                  isLocal={p.id === localPlayerId}
                />
              ))}
            </div>
            
            <div className="mt-8 bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs text-slate-400 leading-relaxed">
              <p className="font-bold text-slate-300 mb-2">HOW TO PLAY:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Use <span className="text-white px-1.5 py-0.5 bg-slate-700 rounded">Arrows</span> to move.</li>
                <li>Each move costs 1 step.</li>
                <li>Initial steps: 4 per turn.</li>
                <li>Question tiles: Answer correctly for <span className="text-green-400 font-bold">+3 steps</span> and <span className="text-yellow-400 font-bold">+2 points</span>.</li>
                <li>Wrong answer ends your turn instantly!</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="mb-4 flex items-center gap-8 w-full justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-2xl font-mono text-blue-400 shadow-inner">
                    {localPlayer?.steps || 0}
                 </div>
                 <div className="text-left">
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Steps Left</p>
                   <p className="font-bold text-slate-200">Current Move</p>
                 </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Target</p>
                <p className="font-bold text-green-400">Reach the Goal!</p>
              </div>
            </div>

            <MazeBoard maze={gameState.maze} players={gameState.players} />

            <div className="mt-8 grid grid-cols-3 gap-2 sm:hidden w-full max-w-[200px]">
              <div />
              <button onClick={() => handleMove(0, -1)} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 text-white">▲</button>
              <div />
              <button onClick={() => handleMove(-1, 0)} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 text-white">◀</button>
              <button onClick={() => handleMove(0, 1)} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 text-white">▼</button>
              <button onClick={() => handleMove(1, 0)} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 text-white">▶</button>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
             <div className="bg-slate-800/40 p-6 rounded-3xl border border-slate-700/50">
               <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Current Turn</h3>
               {gameState.players.map(p => p.id === gameState.currentTurnPlayerId && (
                 <div key={p.id} className="text-center space-y-3">
                    <div className="text-6xl mb-2">{p.avatar}</div>
                    <div className="text-xl font-black text-slate-100">{p.name}'s Journey</div>
                    <div className="h-1 w-full bg-slate-700 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${(p.steps / (INITIAL_STEPS + 6)) * 100}%` }}></div>
                    </div>
                    <p className="text-sm text-slate-400">
                      {p.id === localPlayerId 
                        ? "It's your turn! Make your move." 
                        : "Waiting for player..."}
                    </p>
                 </div>
               ))}
             </div>

             <button 
               onClick={() => gameService.resetGame()}
               className="w-full py-3 rounded-xl border border-red-900/30 text-red-500/50 hover:text-red-400 text-xs font-bold uppercase tracking-widest transition-colors"
             >
               Reset Session
             </button>
          </div>
        </div>
      )}

      {gameState.status === 'FINISHED' && (
        <div className="fixed inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-8 z-[100] animate-in fade-in duration-700">
          <div className="text-9xl mb-8 animate-bounce">🏆</div>
          <h1 className="text-6xl font-black text-center mb-2 bg-gradient-to-b from-yellow-200 to-yellow-600 bg-clip-text text-transparent italic">VICTORY!</h1>
          <p className="text-2xl font-bold text-slate-300 mb-12">
            <span className="text-yellow-400">{gameState.winner?.name}</span> reached the goal!
          </p>
          
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-8">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6 text-center">Final Standings</h3>
            <div className="space-y-4">
              {gameState.players.sort((a,b) => b.score - a.score).map((p, i) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                  <div className="flex items-center gap-4">
                    <span className="text-slate-500 font-mono font-bold w-4">{i + 1}</span>
                    <span className="text-2xl">{p.avatar}</span>
                    <span className="font-bold text-slate-200">{p.name}</span>
                  </div>
                  <div className="text-yellow-400 font-black">{p.score} pts</div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => gameService.resetGame()}
            className="bg-white text-slate-950 px-12 py-5 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-xl active:scale-95"
          >
            PLAY AGAIN
          </button>
        </div>
      )}

      {currentQuiz && (
        <QuizModal 
          question={currentQuiz} 
          onAnswer={handleQuizAnswer} 
        />
      )}

      {isGeneratingQuiz && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
          <div className="text-center space-y-4">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-purple-500/20 rounded-full border-t-purple-500 animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-2xl">🔮</div>
            </div>
            <p className="text-purple-400 font-bold animate-pulse tracking-widest uppercase text-xs">Gemini AI is crafting a challenge...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
