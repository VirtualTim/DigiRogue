import React from 'react';
import { Compass } from 'lucide-react';
import { BIOMES } from '../data/biomes';
import { BiomeId } from '../types/game';

interface BiomeSelectModalProps {
  biomeChoices: BiomeId[];
  onSelectBiome: (biomeId: BiomeId) => void;
}

export const BiomeSelectModal: React.FC<BiomeSelectModalProps> = ({
  biomeChoices,
  onSelectBiome,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2 bg-black/80">
      <div className="w-full max-w-2xl rounded-xl bg-[#0D1626] border-2 border-[#228DB8] p-3">
        <div className="flex items-center gap-2 mb-0.5">
          <Compass className="w-5 h-5 text-amber-400" />
          <h2 className="font-display text-xl font-bold text-white">Choose Next Sector</h2>
        </div>
        <p className="text-xs text-slate-400 mb-2">Your Zone Map lets you pick the next Digital World biome.</p>
        <div className={`grid grid-cols-1 gap-2 ${biomeChoices.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {biomeChoices.map((bId) => {
            const b = BIOMES[bId];
            const firstBackdrop = b.backdrops?.[0];
            const tagColor =
              b.ambientAttribute === 'Vaccine'
                ? 'text-amber-300'
                : b.ambientAttribute === 'Virus'
                ? 'text-rose-300'
                : b.ambientAttribute === 'Data'
                ? 'text-emerald-300'
                : 'text-cyan-300';
            const sectorLabel = b.ambientAttribute
              ? `${b.ambientAttribute} Sector`
              : `${b.ambientElement} Sector`;
            return (
              <button
                key={bId}
                onClick={() => onSelectBiome(bId)}
                className="group relative h-36 rounded-lg overflow-hidden border-2 border-[#228DB8] hover:border-cyan-300 text-left transition-colors"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                  style={{
                    backgroundImage: `url(${b.image}), ${b.fallbackGradient}`,
                    filter: firstBackdrop?.filter,
                  }}
                />
                {firstBackdrop?.tintOverlay && (
                  <div
                    className="absolute inset-0"
                    style={{ backgroundImage: firstBackdrop.tintOverlay }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="relative h-full p-2.5 flex flex-col justify-end">
                  <div className={`text-[10px] font-mono-nums uppercase tracking-wider ${tagColor}`}>
                    {sectorLabel}
                  </div>
                  <div className="font-display text-lg font-bold text-white leading-tight">{b.name}</div>
                  <div className="text-xs text-slate-200 leading-snug">{b.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
