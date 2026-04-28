/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Cpu, RotateCcw, HelpCircle } from 'lucide-react';

interface HeaderProps {
  level: number;
  dangersFound: number;
  totalDangers: number;
  onReset: () => void;
  onShowHelp: () => void;
}

const Header: React.FC<HeaderProps> = ({ level, dangersFound, totalDangers, onReset, onShowHelp }) => {
  return (
    <header className="w-full flex items-center justify-between p-6 glass-panel rounded-b-3xl">
      <div className="flex items-center gap-4">
        <div className="p-2 glass-panel rounded-lg">
          <Cpu className="w-6 h-6 text-sky-400" />
        </div>
        <div>
          <h1 className="text-xl font-light tracking-tight text-white">
            Mirror <span className="font-bold text-sky-400">Clue Grid</span>
          </h1>
          <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest opacity-80">
            Cognitive Interpretation System
          </p>
        </div>
      </div>

      <div className="flex items-center gap-12 font-mono">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest">Level</span>
          <span className="text-2xl font-medium">{level}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest">Integrity</span>
          <span className="text-2xl font-medium">
            {totalDangers - dangersFound}
            <span className="text-slate-500 text-xs ml-1 font-normal">TRAPS</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onShowHelp}
          className="p-3 glass-panel rounded-full hover:bg-white/5 transition-colors text-slate-400 hover:text-white"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <button 
          onClick={onReset}
          className="bg-sky-500 text-white px-8 py-3 rounded-full text-sm font-bold shadow-lg shadow-sky-500/20 active:scale-95 transition-all"
        >
          RESET SYNC
        </button>
      </div>
    </header>
  );
};

export default Header;
