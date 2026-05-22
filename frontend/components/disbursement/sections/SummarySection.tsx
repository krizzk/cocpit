import React from 'react'

interface SummarySectionProps {
  total: number
}

export const SummarySection: React.FC<SummarySectionProps> = ({ total }) => (
  <div className="space-y-1 rounded-3xl border border-dashed border-omni-gray-200 bg-omni-gray-100 p-4 text-sm text-omni-gray-600">
    <p className="text-xs font-semibold uppercase tracking-wider text-omni-gray-500">Summary</p>
    <div className="flex items-center justify-between text-sm font-semibold text-omni-navy">
      <span>Total</span>
      <span>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(total)}</span>
    </div>
  </div>
)
