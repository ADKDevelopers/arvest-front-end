import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Phone, Star } from 'lucide-react';
import { DispatchPartner } from '../../data/dispatchMockData';
import { StatusBadge } from '../ui/StatusBadge';

interface DeliveryPartnerCardProps {
  partner: DispatchPartner;
  selected: boolean;
  onSelect: (partner: DispatchPartner) => void;
}

export const DeliveryPartnerCard: React.FC<DeliveryPartnerCardProps> = ({
  partner,
  selected,
  onSelect,
}) => {
  const prefersReduced = useReducedMotion();
  const isAvailable = partner.availability === 'Available';

  return (
    <motion.button
      type="button"
      disabled={!isAvailable}
      whileHover={!isAvailable || prefersReduced ? undefined : { y: -2 }}
      whileTap={!isAvailable || prefersReduced ? undefined : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      onClick={() => isAvailable && onSelect(partner)}
      className={`relative w-full rounded-2xl p-3.5 text-left transition-all focus:outline-none ${
        !isAvailable
          ? 'cursor-not-allowed border border-[#E6EBE5] bg-[#F7F8F3]/70 opacity-60'
          : selected
            ? 'border-2 border-[#174D35] bg-gradient-to-br from-white to-[#B7E66B]/20 shadow-[0_8px_24px_rgba(23,77,53,0.14)]'
            : 'neu-surface hover:border-[#2E8B57]/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={partner.avatar}
              alt={partner.name}
              className="h-11 w-11 rounded-full border border-[#E6EBE5] object-cover"
            />
            <span
              className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white ${
                partner.availability === 'Available'
                  ? 'bg-[#2E8B57]'
                  : partner.availability === 'Busy'
                    ? 'bg-[#E7A83E]'
                    : 'bg-stone-400'
              }`}
            />
          </div>
          <div>
            <p className="text-sm font-bold text-[#17251D]">{partner.name}</p>
            <p className="flex items-center gap-1 font-mono text-[11px] text-[#718078]">
              <Phone className="h-3 w-3" /> {partner.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={partner.availability} />
          {selected && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#174D35] text-[#B7E66B]">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#F7F8F3] px-3 py-2 text-[11px]">
        <div>
          <span className="text-[#718078]">Assigned</span>
          <p className="font-mono font-bold text-[#17251D]">{partner.assignedOrders}</p>
        </div>
        <div>
          <span className="text-[#718078]">Today</span>
          <p className="font-mono font-bold text-[#174D35]">{partner.completedToday}</p>
        </div>
        <div>
          <span className="text-[#718078]">Rating</span>
          <p className="inline-flex items-center gap-0.5 font-mono font-bold text-[#17251D]">
            <Star className="h-3 w-3 fill-[#E7A83E] text-[#E7A83E]" />
            {partner.rating.toFixed(1)}
          </p>
        </div>
      </div>
    </motion.button>
  );
};
