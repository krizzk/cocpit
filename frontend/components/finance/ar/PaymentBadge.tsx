import React from 'react';

export type PaymentStatus = 'sent' | 'partial' | 'paid' | 'unpaid';

const badgeConfig: Record<PaymentStatus, { label: string; bg: string; text: string }> = {
  sent: { label: 'Sent', bg: 'bg-omni-gray-100', text: 'text-omni-gray-700' },
  partial: { label: 'Partial', bg: 'bg-omni-orange-light', text: 'text-omni-navy' },
  unpaid: { label: 'Unpaid', bg: 'bg-omni-gray-100', text: 'text-omni-gray-700' },
  paid: { label: 'Paid', bg: 'bg-omni-orange/15', text: 'text-omni-orange' },
};

interface PaymentBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export const PaymentBadge: React.FC<PaymentBadgeProps> = ({ status, className = '' }) => {
  const config = badgeConfig[status];
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide ${config.bg} ${config.text} ${className}`}
    >
      {config.label}
    </span>
  );
};
