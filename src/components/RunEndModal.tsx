import React from 'react';
import { Shield } from 'lucide-react';
import { RunState } from '../types/game';

interface RunEndModalProps {
  run: RunState;
  onExitToTitle: () => void;
  onRestartRun: () => void;
}

export const RunEndModal: React.FC<RunEndModalProps> = ({
  run,
  onExitToTitle,
  onRestartRun,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-[#0D1626] border-2 border-[#228DB8] p-3 text-center">
        <Shield className={`w-9 h-9 mx-auto mb-1 ${run.victory ? 'text-amber-400' : 'text-rose-400'}`} />
        <h2 className="font-display text-2xl font-bold text-white">
          {run.victory ? 'Digital World Cleared' : 'Run Defeated'}
        </h2>
        <p className="text-sm text-slate-300 mt-0.5">
          Reached Wave {run.wave} in {run.mode === 'classic' ? 'Classic' : 'Endless'} Mode
        </p>
        <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2 border-t-2 border-[#228DB8] font-mono-nums text-xs">
          <div>
            <div className="text-slate-400">Waves</div>
            <div className="text-white text-base font-bold">{run.wavesCleared}</div>
          </div>
          <div>
            <div className="text-slate-400">Scanned</div>
            <div className="text-emerald-400 text-base font-bold">{run.capturedCount}</div>
          </div>
          <div>
            <div className="text-slate-400">Bits</div>
            <div className="text-amber-400 text-base font-bold">{run.bits}</div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={onExitToTitle}
            className="flex-1 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-sm font-semibold text-white hover:border-cyan-300"
          >
            Title Hub
          </button>
          <button
            onClick={onRestartRun}
            className="flex-1 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 text-sm font-semibold hover:bg-[#FF9442]"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
};
