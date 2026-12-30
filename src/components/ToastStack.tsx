import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { CustomSpriteOverride } from '../engine/storage';
import { MetaSettings, SpeciesId } from '../types/game';
import { DigimonSprite } from './DigimonSprite';
import { ItemTypeIcon } from './ItemTypeIcon';

export type ToastKind = 'evo_unlock' | 'starter_unlock' | 'voucher' | 'move_learned';

export interface AppToast {
  id: string;
  kind: ToastKind;
  title: string;
  message: string;
  subtitle?: string;
  accentColor: string;
  speciesId?: SpeciesId;
  monUid?: string;
}

interface ToastStackProps {
  toasts: AppToast[];
  settings: MetaSettings;
  customSprites: Record<string, CustomSpriteOverride>;
  onDismiss: (id: string) => void;
  onToastClick?: (toast: AppToast) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({
  toasts,
  settings,
  customSprites,
  onDismiss,
  onToastClick,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-3 right-3 z-[80] flex flex-col gap-2 w-[calc(100vw-24px)] max-w-[310px]"
    >
      {toasts.map((toast) => {
        const isClickable =
          Boolean(onToastClick) &&
          (toast.kind === 'voucher' || (toast.kind === 'move_learned' && Boolean(toast.monUid)));
        const handleActivate = () => {
          if (isClickable && onToastClick) onToastClick(toast);
        };
        return (
          <div
            key={toast.id}
            role={isClickable ? 'button' : 'status'}
            tabIndex={isClickable ? 0 : undefined}
            onClick={isClickable ? handleActivate : undefined}
            onKeyDown={
              isClickable
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleActivate();
                    }
                  }
                : undefined
            }
            className={`pointer-events-auto relative overflow-hidden flex items-center gap-2.5 pl-3 pr-2 py-2 rounded-lg bg-[#0D1626]/95 border-2 backdrop-blur-sm shadow-2xl anim-toast-in ${
              isClickable ? 'cursor-pointer hover:bg-[#132038]/95 transition-colors focus:outline-none focus:ring-2 focus:ring-white/60' : ''
            }`}
            style={{
              borderColor: toast.accentColor,
              boxShadow: `0 8px 24px rgba(0, 0, 0, 0.55), 0 0 18px ${toast.accentColor}33`,
            }}
          >
            {/* Left accent bar */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-1"
              style={{ backgroundColor: toast.accentColor }}
            />

            {/* Icon or mini sprite */}
            <div className="shrink-0 flex items-center justify-center w-9 h-9 rounded-md bg-[#070B12] border border-slate-700/80">
              {(toast.kind === 'evo_unlock' || toast.kind === 'starter_unlock' || toast.kind === 'move_learned') && toast.speciesId ? (
                <DigimonSprite
                  speciesId={toast.speciesId}
                  size={34}
                  spriteMode={settings.spriteMode}
                  mirrorBaseUrl={settings.mirrorBaseUrl}
                  customSprites={customSprites}
                />
              ) : toast.kind === 'voucher' ? (
                <ItemTypeIcon category="voucher" color={toast.accentColor} className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" style={{ color: toast.accentColor }} />
              )}
            </div>

            {/* Copy */}
            <div className="flex-1 min-w-0 leading-tight">
              <div
                className="flex items-center gap-1 text-[10px] font-mono-nums uppercase tracking-wider font-semibold"
                style={{ color: toast.accentColor }}
              >
                {(toast.kind === 'evo_unlock' || toast.kind === 'starter_unlock' || toast.kind === 'move_learned') && <Sparkles className="w-3 h-3 shrink-0" />}
                <span className="truncate">{toast.title}</span>
              </div>
              <div className="font-display text-sm font-bold text-white truncate">
                {toast.message}
              </div>
              {toast.subtitle && (
                <div className="text-[11px] text-slate-300 truncate">{toast.subtitle}</div>
              )}
            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss(toast.id);
              }}
              className="shrink-0 p-1 rounded text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
