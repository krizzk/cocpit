import React from 'react';

type Status =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'partial'
  | 'rejected'
  | 'paid'
  | 'unpaid'
  | 'sent'
  | 'reimbursed';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig: Record<Status, { label: string; bgColor: string; textColor: string }> = {
  draft: { label: 'Draft', bgColor: 'bg-omni-gray-100', textColor: 'text-omni-gray-700' },
  pending_approval: { label: 'Pending Approval', bgColor: 'bg-omni-orange-light', textColor: 'text-omni-navy' },
  approved: { label: 'Approved', bgColor: 'bg-omni-navy-light', textColor: 'text-white' },
  partial: { label: 'Partial', bgColor: 'bg-omni-orange-light', textColor: 'text-omni-navy' },
  rejected: { label: 'Rejected', bgColor: 'bg-red-100', textColor: 'text-red-800' },
  paid: { label: 'Paid', bgColor: 'bg-omni-orange/15', textColor: 'text-omni-orange' },
  unpaid: { label: 'Unpaid', bgColor: 'bg-omni-gray-100', textColor: 'text-omni-gray-700' },
  sent: { label: 'Sent', bgColor: 'bg-omni-gray-100', textColor: 'text-omni-gray-700' },
  reimbursed: { label: 'Reimbursed', bgColor: 'bg-omni-gray-100', textColor: 'text-omni-gray-700' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} ${className}`}
    >
      {config.label}
    </span>
  );
};
