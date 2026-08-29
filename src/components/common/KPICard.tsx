import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus, ExternalLink } from 'lucide-react';
import { KPICardData } from '../../types/management';

interface KPICardProps {
  card: KPICardData;
  onOpenDetail: (card: KPICardData) => void;
}

export const KPICard: React.FC<KPICardProps> = ({ card, onOpenDetail }) => {
  const isUp = card.trend === 'up';
  const isNeutral = card.trend === 'neutral';
  
  // Decide whether the color arrow/badge should be green (good) or red (bad)
  let badgeColorClass = 'bg-[#EEF2F7] text-[#5D6B82] border-[#D9E1EC]';
  if (!isNeutral) {
    if (card.isPositiveTrend) {
      badgeColorClass = isUp
        ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30 font-bold'
        : 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30 font-bold';
    } else {
      badgeColorClass = isUp
        ? 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30 font-bold'
        : 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30 font-bold';
    }
  }

  return (
    <div className="bg-white rounded-xl border border-[#D9E1EC] shadow-sm hover:shadow-md transition-all p-4 flex flex-col justify-between group relative overflow-hidden select-none">
      {/* Decorative institutional accent top line */}
      <div className={`absolute top-0 left-0 right-0 h-1.5 ${
        card.category === 'academic' ? 'bg-[#1D395D]' :
        card.category === 'financial' ? 'bg-[#2563EB]' :
        card.category === 'admissions' ? 'bg-[#2D4F7D]' :
        card.category === 'alerts' ? 'bg-[#F0DD00]' : 'bg-[#1D395D]'
      }`} />

      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2 mb-2 pt-1">
          <span className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wide">
            {card.name}
          </span>
          <span className={`px-2 py-0.5 text-[11px] rounded-full border flex items-center gap-0.5 ${badgeColorClass}`}>
            {isUp ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : isNeutral ? (
              <Minus className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {card.changePercentage > 0 ? `+${card.changePercentage}%` : `${card.changePercentage}%`}
          </span>
        </div>

        {/* Big Metric Value */}
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-black text-[#1D395D] tracking-tight">
            {card.value}
          </span>
          {card.unit && <span className="text-xs text-[#5D6B82] font-semibold">{card.unit}</span>}
        </div>

        {/* Explanation */}
        <p className="text-xs text-[#5D6B82] line-clamp-2 mb-3 leading-relaxed">
          {card.explanation}
        </p>
      </div>

      {/* Footer Action */}
      <div className="pt-2 border-t border-[#EEF2F7] flex items-center justify-between text-[11px] text-[#5D6B82]">
        <span className="truncate max-w-[150px]" title={`Fuente: ${card.dataSource}`}>
          {card.dataSource}
        </span>
        <button
          onClick={() => onOpenDetail(card)}
          className="text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1 group-hover:underline active:scale-95 transition-transform"
        >
          <span>Ver registros</span>
          <ExternalLink className="w-3 h-3 text-[#1D395D]" />
        </button>
      </div>
    </div>
  );
};
