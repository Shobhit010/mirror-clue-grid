/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { MirrorType, TileClue, TileType } from '../types';
import { AlertTriangle, MapPin, Target, Triangle } from 'lucide-react';

interface TileProps {
  type: TileType;
  clue?: TileClue;
  isRevealed: boolean;
  isMarked: boolean;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

const MirrorTile: React.FC<TileProps> = ({
  type,
  clue,
  isRevealed,
  isMarked,
  onClick,
  onContextMenu
}) => {
  const isSpecial = type === TileType.START || type === TileType.END;
  
  const mirrorStyle = useMemo(() => {
    if (!clue) return {};
    switch (clue.type) {
      case MirrorType.HORIZONTAL: return { scaleX: -1 };
      case MirrorType.VERTICAL: return { scaleY: -1 };
      case MirrorType.BOTH: return { rotate: 180 };
      default: return {};
    }
  }, [clue]);

  const displayValue = useMemo(() => {
    if (!clue) return '';
    if (clue.type === MirrorType.INVERTED && typeof clue.value === 'number') {
      return 8 - clue.value;
    }
    return clue.value;
  }, [clue]);

  return (
    <motion.div
      layout
      onContextMenu={onContextMenu}
      onClick={onClick}
      className={`
        relative aspect-square flex items-center justify-center cursor-pointer
        glass-panel rounded-xl transition-all duration-300
        ${isRevealed ? 'active-tile' : 'hover:bg-white/5'}
        ${isMarked && !isRevealed ? 'marked-tile' : ''}
        ${!isRevealed && !isMarked ? 'hover:scale-[0.98]' : ''}
      `}
      whileTap={{ scale: 0.95 }}
    >
      <style>{`
        .active-tile {
          background: rgba(56, 189, 248, 0.15);
          border: 1px solid rgba(56, 189, 248, 0.4);
          box-shadow: 0 0 20px rgba(56, 189, 248, 0.2);
        }
        .marked-tile {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        .locked-tile {
          background: rgba(255, 255, 255, 0.05);
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
      
      {isRevealed ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-1"
        >
          {type === TileType.DANGER ? (
            <AlertTriangle className="text-red-500 w-8 h-8 drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]" />
          ) : type === TileType.START ? (
            <MapPin className="text-emerald-400 w-6 h-6" />
          ) : type === TileType.END ? (
            <Target className="text-sky-400 w-7 h-7 animate-pulse" />
          ) : (
            <div className="flex flex-col items-center">
              <motion.span 
                style={mirrorStyle}
                className="text-3xl font-light tracking-tighter text-white"
              >
                {displayValue}
              </motion.span>
              <span className="text-[9px] uppercase tracking-widest text-sky-400/40 font-mono mt-1">
                {clue?.type !== MirrorType.NONE && clue?.type.slice(0, 4)}
              </span>
            </div>
          )}
        </motion.div>
      ) : (
        isMarked && <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
      )}
    </motion.div>
  );
};

export default MirrorTile;
