/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TileType, MirrorType, TileState, GameLevel } from './types';
import { generateLevel } from './gameEngine';
import MirrorTile from './components/MirrorTile';
import Header from './components/Header';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

const INITIAL_LEVELS: GameLevel[] = [
  { id: 1, gridSize: 4, dangerRange: [2, 3], allowedMirrorTypes: [MirrorType.NONE, MirrorType.HORIZONTAL] },
  { id: 2, gridSize: 5, dangerRange: [4, 5], allowedMirrorTypes: [MirrorType.NONE, MirrorType.HORIZONTAL, MirrorType.VERTICAL] },
  { id: 3, gridSize: 6, dangerRange: [6, 8], allowedMirrorTypes: [MirrorType.HORIZONTAL, MirrorType.VERTICAL, MirrorType.INVERTED] },
  { id: 4, gridSize: 8, dangerRange: [10, 12], allowedMirrorTypes: [MirrorType.HORIZONTAL, MirrorType.VERTICAL, MirrorType.BOTH, MirrorType.INVERTED] },
];

export default function App() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [tiles, setTiles] = useState<TileState[]>([]);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [showHelp, setShowHelp] = useState(false);

  const currentLevel = INITIAL_LEVELS[levelIdx];

  const initGame = useCallback(() => {
    const newTiles = generateLevel(currentLevel);
    setTiles(newTiles);
    setGameState('playing');
  }, [currentLevel]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handleTileClick = (tileIdx: number) => {
    if (gameState !== 'playing' || tiles[tileIdx].isMarked || tiles[tileIdx].isRevealed) return;

    const newTiles = [...tiles];
    const clickedTile = newTiles[tileIdx];

    if (clickedTile.type === TileType.DANGER) {
      // Game Over
      newTiles.forEach(t => t.isRevealed = true);
      setGameState('lost');
    } else {
      clickedTile.isRevealed = true;
      
      // Auto-expand if 0 neighbors (Minesweeper style)
      if (clickedTile.clue?.value === 0) {
        expandSafeTiles(newTiles, clickedTile.x, clickedTile.y);
      }

      // Check for win
      if (clickedTile.type === TileType.END) {
        setGameState('won');
      }
    }
    setTiles(newTiles);
  };

  const expandSafeTiles = (grid: TileState[], x: number, y: number) => {
    const size = currentLevel.gridSize;
    const stack = [[x, y]];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const [cx, cy] = stack.pop()!;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          const key = `${nx}-${ny}`;
          if (nx >= 0 && nx < size && ny >= 0 && ny < size && !visited.has(key)) {
            visited.add(key);
            const idx = ny * size + nx;
            const tile = grid[idx];
            if (tile.type === TileType.SAFE && !tile.isRevealed && !tile.isMarked) {
              tile.isRevealed = true;
              if (tile.clue?.value === 0) {
                stack.push([nx, ny]);
              }
            }
          }
        }
      }
    }
  };

  const handleTileRightClick = (e: React.MouseEvent, tileIdx: number) => {
    e.preventDefault();
    if (gameState !== 'playing' || tiles[tileIdx].isRevealed) return;

    const newTiles = [...tiles];
    newTiles[tileIdx].isMarked = !newTiles[tileIdx].isMarked;
    setTiles(newTiles);
  };

  const nextLevel = () => {
    if (levelIdx < INITIAL_LEVELS.length - 1) {
      setLevelIdx(levelIdx + 1);
    } else {
      setLevelIdx(0); // Loop back for now
    }
  };

  return (
    <div className="min-h-screen mesh-bg text-slate-50 flex flex-col font-sans selection:bg-sky-500/20">
      <Header 
        level={currentLevel.id} 
        dangersFound={tiles.filter(t => t.isMarked && t.type === TileType.DANGER).length}
        totalDangers={tiles.filter(t => t.type === TileType.DANGER).length}
        onReset={initGame}
        onShowHelp={() => setShowHelp(true)}
      />

      <div className="flex-1 flex p-8 gap-8">
        <aside className="w-72 hidden lg:flex flex-col gap-6">
          <div className="glass-panel rounded-2xl p-6 flex flex-col gap-6">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-slate-500">Active Sector</label>
              <div className="text-xl font-medium tracking-tight">Level {currentLevel.id}</div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex justify-between items-end">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Mirror Rules</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentLevel.allowedMirrorTypes.map(m => (
                  <span key={m} className="text-[9px] bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded border border-sky-500/20 uppercase font-mono">
                    {m}
                  </span>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-slate-400 font-light italic">
                Interpret the spatial distortion to isolate the void. Safe navigation required.
              </p>
            </div>

            <div className="mt-auto space-y-4 pt-4">
              <div className="flex justify-between text-[10px] tracking-widest font-mono">
                <span className="text-slate-500">SYNC RATE</span>
                <span className="text-sky-400">{(tiles.filter(t => t.isRevealed).length / tiles.length * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(tiles.filter(t => t.isRevealed).length / tiles.length * 100)}%` }}
                  className="h-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                />
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col items-center justify-center relative">
          <div className="max-w-3xl w-full">
            {/* Grid Container */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-3 p-8 glass-panel rounded-3xl"
              style={{ 
                gridTemplateColumns: `repeat(${currentLevel.gridSize}, minmax(0, 1fr))` 
              }}
            >
              {tiles.map((tile, idx) => (
                <MirrorTile
                  key={tile.id}
                  type={tile.type}
                  clue={tile.clue}
                  isRevealed={tile.isRevealed}
                  isMarked={tile.isMarked}
                  onClick={() => handleTileClick(idx)}
                  onContextMenu={(e) => handleTileRightClick(e, idx)}
                />
              ))}
            </motion.div>

            {/* Game Over / Win Overlays */}
            <AnimatePresence>
              {gameState !== 'playing' && (
                <motion.div 
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 40 }}
                  className="mt-8 p-8 glass-panel rounded-3xl flex flex-col items-center text-center gap-6"
                >
                  {gameState === 'won' ? (
                    <>
                      <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-12 h-12" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-3xl font-light tracking-tight">Navigation <span className="font-bold text-emerald-400">Verified</span></h2>
                        <p className="text-slate-400 text-sm max-w-xs font-light">Mirror logic decrypted. Safe passage established to the next sector.</p>
                      </div>
                      <button 
                        onClick={nextLevel}
                        className="w-full py-4 bg-emerald-500 text-white font-bold uppercase tracking-widest rounded-2xl hover:bg-emerald-600 shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
                      >
                        Proceed to Next Domain
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-400 border border-red-500/20">
                        <AlertTriangle className="w-12 h-12" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-3xl font-light tracking-tight text-white/90">Integrity <span className="font-bold text-red-400">Lost</span></h2>
                        <p className="text-slate-400 text-sm max-w-xs font-light">Void breach detected. Perception failure led to critical spatial collapse.</p>
                      </div>
                      <button 
                        onClick={initGame}
                        className="w-full py-4 bg-red-500 text-white font-bold uppercase tracking-widest rounded-2xl hover:bg-red-600 shadow-xl shadow-red-500/20 active:scale-95 transition-all"
                      >
                        Emergency Reboot
                      </button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-lg w-full glass-panel rounded-[40px] p-10 relative"
            >
              <button 
                onClick={() => setShowHelp(false)}
                className="absolute top-8 right-8 p-3 glass-panel rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
              
              <div className="mb-10">
                <h2 className="text-2xl font-light tracking-tight mb-2">Decryption <span className="font-bold text-sky-400">Protocols</span></h2>
                <p className="text-sm text-slate-400 font-light">Master the spatial distortions to navigate the grid.</p>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 glass-panel rounded-2xl">
                    <span className="text-[10px] uppercase text-slate-500 font-mono block mb-3">Horizontal</span>
                    <div className="text-3xl font-light text-sky-400/60 scale-x-[-1] inline-block mb-2">3</div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-light">Visual axis flipped on the X-plane.</p>
                  </div>
                  <div className="p-4 glass-panel rounded-2xl">
                    <span className="text-[10px] uppercase text-slate-500 font-mono block mb-3">Vertical</span>
                    <div className="text-3xl font-light text-sky-400/60 scale-y-[-1] inline-block mb-2">3</div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-light">Visual axis flipped on the Y-plane.</p>
                  </div>
                  <div className="p-4 glass-panel rounded-2xl">
                    <span className="text-[10px] uppercase text-slate-500 font-mono block mb-3">Inverted</span>
                    <div className="text-3xl font-bold text-sky-400 inline-block mb-2">5</div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-light">The true meaning lies in shadows (8 - N).</p>
                  </div>
                  <div className="p-4 glass-panel rounded-2xl">
                    <span className="text-[10px] uppercase text-slate-500 font-mono block mb-3">Both</span>
                    <div className="text-3xl font-light text-sky-400/60 rotate-180 inline-block mb-2">3</div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-light">Full inversion of spatial relativity.</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowHelp(false)}
                className="w-full mt-10 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-2xl shadow-xl hover:bg-slate-100 active:scale-95 transition-all"
              >
                System Synced
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Interaction Hint */}
      <footer className="p-6 flex justify-center gap-12 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
        <div className="flex items-center gap-3">
          <span className="w-1 h-1 rounded-full bg-sky-500" />
          Click: Probe Area
        </div>
        <div className="flex items-center gap-3">
          <span className="w-1 h-1 rounded-full bg-red-400" />
          Right Click: Isolate Void
        </div>
        <div className="absolute bottom-4 right-8 opacity-30">
          Build v0.9.12-Beta
        </div>
      </footer>
    </div>
  );
}
