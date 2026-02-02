
import React, { useState, useEffect, useCallback } from 'react';
import { Player, GameStatus, Score, Difficulty, GameMode } from './types';
import { checkWinner, findBestMove } from './services/aiService';
import confetti from 'https://cdn.skypack.dev/canvas-confetti';

const App: React.FC = () => {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [gameMode, setGameMode] = useState<GameMode>('AI');
  const [currentPlayer, setCurrentPlayer] = useState<'X' | 'O'>('X');
  const [status, setStatus] = useState<GameStatus>(GameStatus.PLAYING);
  const [score, setScore] = useState<Score>({ player1: 0, player2: 0, draws: 0 });
  const [difficulty, setDifficulty] = useState<Difficulty>('Impossible');
  const [winningLine, setWinningLine] = useState<number[] | null>(null);

  const isGameOver = status === GameStatus.PLAYER_WINS || status === GameStatus.AI_WINS || status === GameStatus.DRAW;

  const handleWin = useCallback((winner: Player | 'DRAW', currentBoard: Player[]) => {
    if (winner === 'X') {
      setStatus(GameStatus.PLAYER_WINS);
      setScore(prev => ({ ...prev, player1: prev.player1 + 1 }));
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#6ee7b7']
      });
    } else if (winner === 'O') {
      setStatus(GameStatus.AI_WINS);
      setScore(prev => ({ ...prev, player2: prev.player2 + 1 }));
      if (gameMode === 'FRIEND') {
        confetti({
          particleCount: 120,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#818cf8', '#6366f1', '#4f46e5']
        });
      }
    } else {
      setStatus(GameStatus.DRAW);
      setScore(prev => ({ ...prev, draws: prev.draws + 1 }));
    }
  }, [gameMode]);

  const getWinningLineIndices = (board: Player[]): number[] | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (const [a, b, c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return [a, b, c];
      }
    }
    return null;
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setStatus(GameStatus.PLAYING);
    setWinningLine(null);
  };

  const handleModeToggle = (mode: GameMode) => {
    setGameMode(mode);
    setScore({ player1: 0, player2: 0, draws: 0 });
    resetGame();
  };

  const handleCellClick = (index: number) => {
    if (board[index] || status !== GameStatus.PLAYING) return;
    if (gameMode === 'AI' && currentPlayer !== 'X') return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const winner = checkWinner(newBoard);
    if (winner) {
      setWinningLine(getWinningLineIndices(newBoard));
      handleWin(winner, newBoard);
    } else {
      const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
      setCurrentPlayer(nextPlayer);
      if (gameMode === 'AI' && nextPlayer === 'O') {
        setStatus(GameStatus.AI_THINKING);
      }
    }
  };

  useEffect(() => {
    if (gameMode === 'AI' && status === GameStatus.AI_THINKING && currentPlayer === 'O') {
      const timer = setTimeout(() => {
        const aiMove = findBestMove(board, difficulty);
        if (aiMove !== -1) {
          const newBoard = [...board];
          newBoard[aiMove] = 'O';
          setBoard(newBoard);

          const winner = checkWinner(newBoard);
          if (winner) {
            setWinningLine(getWinningLineIndices(newBoard));
            handleWin(winner, newBoard);
          } else {
            setCurrentPlayer('X');
            setStatus(GameStatus.PLAYING);
          }
        }
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [status, currentPlayer, board, difficulty, gameMode, handleWin]);

  const getStatusMessage = () => {
    if (gameMode === 'AI') {
      switch (status) {
        case GameStatus.PLAYER_WINS: return "Victory Achieved!";
        case GameStatus.AI_WINS: return "AI Dominance";
        case GameStatus.DRAW: return "Balanced Game";
        case GameStatus.AI_THINKING: return "AI is calculating...";
        default: return "Your Move";
      }
    } else {
      switch (status) {
        case GameStatus.PLAYER_WINS: return "Player 1 Wins!";
        case GameStatus.AI_WINS: return "Player 2 Wins!";
        case GameStatus.DRAW: return "It's a Draw";
        default: return `Player ${currentPlayer === 'X' ? '1' : '2'}'s turn`;
      }
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#020617]">
      <div className="max-w-md w-full animate-fade-in flex flex-col items-center">
        
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">
            ZEN <span className="text-indigo-500">TIC</span>
          </h1>
          <div className="h-1 w-12 bg-indigo-500 mx-auto rounded-full"></div>
        </div>

        {/* Mode Selector */}
        <div className="flex bg-slate-900/80 backdrop-blur-md p-1 rounded-2xl mb-8 border border-slate-800 w-full">
          <button 
            onClick={() => handleModeToggle('AI')}
            className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-widest rounded-xl transition-all duration-300 ${gameMode === 'AI' ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Solo vs AI
          </button>
          <button 
            onClick={() => handleModeToggle('FRIEND')}
            className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-widest rounded-xl transition-all duration-300 ${gameMode === 'FRIEND' ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            PvP Mode
          </button>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-3 gap-3 w-full mb-8">
          <ScoreCard label={gameMode === 'AI' ? "You" : "P1"} value={score.player1} color="emerald" active={status === GameStatus.PLAYER_WINS} />
          <ScoreCard label="Draws" value={score.draws} color="slate" active={status === GameStatus.DRAW} />
          <ScoreCard label={gameMode === 'AI' ? "AI" : "P2"} value={score.player2} color="indigo" active={status === GameStatus.AI_WINS} />
        </div>

        {/* Board Container */}
        <div className="relative group p-1 rounded-3xl board-glow transition-all duration-700">
          {/* Subtle Glow Borders */}
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-transparent to-emerald-500/10 rounded-3xl pointer-events-none"></div>
          
          <div className="bg-slate-900/60 backdrop-blur-xl rounded-[26px] border border-white/5 overflow-hidden shadow-2xl relative">
            
            {/* Grid Status Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-white/5 bg-white/5">
              <span className={`text-[10px] uppercase tracking-widest font-bold ${status === GameStatus.AI_THINKING ? 'text-indigo-400 animate-pulse' : 'text-slate-400'}`}>
                {getStatusMessage()}
              </span>
              
              {gameMode === 'AI' && !isGameOver && (
                <div className="flex items-center gap-2">
                  <span className="text-[9px] uppercase tracking-tighter text-slate-500">Level:</span>
                  <select 
                    value={difficulty} 
                    onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                    className="bg-transparent text-slate-300 text-[10px] font-bold outline-none cursor-pointer hover:text-indigo-400 transition-colors"
                  >
                    <option value="Easy">Novice</option>
                    <option value="Medium">Adept</option>
                    <option value="Impossible">Impossible</option>
                  </select>
                </div>
              )}
            </div>

            {/* The 3x3 Grid */}
            <div className="grid grid-cols-3 p-4 gap-4 w-[320px] h-[320px]">
              {board.map((cell, i) => (
                <button
                  key={i}
                  onClick={() => handleCellClick(i)}
                  disabled={!!cell || isGameOver || (gameMode === 'AI' && currentPlayer === 'O')}
                  className={`
                    relative aspect-square rounded-2xl flex items-center justify-center text-5xl font-light transition-all duration-300
                    ${!cell && !isGameOver ? 'hover:bg-white/5 hover:scale-[0.98] cursor-pointer active:scale-95' : 'cursor-default'}
                    ${winningLine?.includes(i) ? 'bg-indigo-500/20 ring-1 ring-indigo-500/50' : 'bg-white/[0.02]'}
                    border border-white/5
                  `}
                >
                  {cell && (
                    <span className={`
                      transform transition-all duration-500 
                      ${cell === 'X' ? 'text-emerald-400 cell-glow-x' : 'text-indigo-400 cell-glow-o'}
                      animate-fade-in scale-110 font-bold
                    `}>
                      {cell}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-10 w-full flex flex-col items-center gap-4">
          <button
            onClick={resetGame}
            className={`
              w-full py-4 rounded-2xl font-bold text-sm tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-3 group
              ${isGameOver 
                ? 'bg-indigo-600 text-white shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:scale-[1.02]' 
                : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500 hover:text-white'}
            `}
          >
            {isGameOver ? 'Play New Match' : 'Reset Session'}
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-700 ${isGameOver ? 'animate-bounce' : 'group-hover:rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          
          <p className="text-[10px] text-slate-600 font-medium tracking-[0.2em] uppercase">
            Designed for Precision
          </p>
        </div>
      </div>
    </div>
  );
};

interface ScoreCardProps {
  label: string;
  value: number;
  active: boolean;
  color: 'emerald' | 'indigo' | 'slate';
}

const ScoreCard: React.FC<ScoreCardProps> = ({ label, value, active, color }) => {
  const themes = {
    emerald: active ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-slate-900/50 border-white/5 text-slate-400',
    indigo: active ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400' : 'bg-slate-900/50 border-white/5 text-slate-400',
    slate: active ? 'bg-slate-500/10 border-slate-500/50 text-slate-200' : 'bg-slate-900/50 border-white/5 text-slate-400',
  };

  return (
    <div className={`flex flex-col items-center py-4 px-2 rounded-2xl border transition-all duration-500 ${themes[color]} ${active ? 'scale-[1.05] shadow-lg' : ''}`}>
      <span className="text-[9px] uppercase tracking-widest font-bold opacity-60 mb-1">{label}</span>
      <span className="text-2xl font-black">{value}</span>
    </div>
  );
};

export default App;
