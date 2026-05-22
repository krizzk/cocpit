import React from 'react'
import { DisbursementStatus } from '@/lib/types/disbursement'

interface DisbursementStatusBadgeProps {
  status: DisbursementStatus
  className?: string
}

const statusMap: Record<DisbursementStatus, { label: string; bg: string; text: string }> = {
  draft: { label: 'Draft', bg: 'bg-omni-gray-100', text: 'text-omni-gray-900' },
  pending: { label: 'Pending Approval', bg: 'bg-omni-orange/10', text: 'text-omni-orange' },
  pending_approval: { label: 'Pending Approval', bg: 'bg-omni-orange/10', text: 'text-omni-orange' },
  approved: { label: 'Approved', bg: 'bg-omni-navy/10', text: 'text-omni-navy' },
  processing: { label: 'Processing', bg: 'bg-omni-purple/10', text: 'text-omni-purple' },
  processing_payment: { label: 'Processing Payment', bg: 'bg-omni-purple/10', text: 'text-omni-purple' },
  completed: { label: 'Completed', bg: 'bg-omni-green/10', text: 'text-omni-green' },
}

export const DisbursementStatusBadge: React.FC<DisbursementStatusBadgeProps> = ({
  status,
  className = '',
}) => {
  const config = statusMap[status]
  const fallback = { label: 'Unknown', bg: 'bg-omni-gray-100', text: 'text-omni-gray-900' }
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${(config ?? fallback).bg} ${(config ?? fallback).text} ${className}`}
    >
      {(config ?? fallback).label}
    </span>
  )
}
