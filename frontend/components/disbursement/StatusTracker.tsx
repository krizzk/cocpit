import React from 'react'
import { DisbursementStatus } from '@/lib/types/disbursement'

const steps: { status: DisbursementStatus; label: string }[] = [
  { status: 'draft', label: 'Draft' },
  { status: 'pending_approval', label: 'Pending Approval' },
  { status: 'approved', label: 'Approved' },
  { status: 'processing_payment', label: 'Processing Payment' },
  { status: 'completed', label: 'Completed' },
]

interface StatusTrackerProps {
  currentStatus: DisbursementStatus
}

export const StatusTracker: React.FC<StatusTrackerProps> = ({ currentStatus }) => {
  const activeIndex = steps.findIndex((step) => step.status === currentStatus)

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      {steps.map((step, index) => {
        const isActive = index <= activeIndex
        return (
          <div key={step.status} className="flex items-center gap-2">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border font-semibold ${
                isActive ? 'border-omni-orange bg-omni-orange-light text-omni-navy' : 'border-omni-gray-200 text-omni-gray-400'
              }`}
            >
              {index + 1}
            </span>
            <span
              className={`uppercase tracking-wider ${
                isActive ? 'text-omni-gray-900' : 'text-omni-gray-400'
              }`}
            >
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <span
                className={`h-px w-8 ${isActive ? 'bg-omni-orange' : 'bg-omni-gray-200'} hidden md:inline-flex`}
              ></span>
            )}
          </div>
        )
      })}
    </div>
  )
}
