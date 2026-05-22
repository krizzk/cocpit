import React from 'react'
import { ContextSection } from './sections/ContextSection'

interface CashboundFormProps {
  customerId: string
  activity: string
  location: string
  date: string
  purpose: string
  requestedDate: string
  notes: string
  amount: string
  onCustomerChange: (value: string) => void
  onActivityChange: (value: string) => void
  onLocationChange: (value: string) => void
  onDateChange: (value: string) => void
  onPurposeChange: (value: string) => void
  onRequestedDateChange: (value: string) => void
  onNotesChange: (value: string) => void
  onAmountChange: (value: string) => void
}

export const CashboundForm: React.FC<CashboundFormProps> = ({
  customerId,
  activity,
  location,
  date,
  purpose,
  requestedDate,
  notes,
  amount,
  onCustomerChange,
  onActivityChange,
  onLocationChange,
  onDateChange,
  onPurposeChange,
  onRequestedDateChange,
  onNotesChange,
  onAmountChange,
}) => (
  <div className="space-y-6">
    <ContextSection
      customerId={customerId}
      activity={activity}
      location={location}
      date={date}
      onCustomerChange={onCustomerChange}
      onActivityChange={onActivityChange}
      onLocationChange={onLocationChange}
      onDateChange={onDateChange}
    />
    <div className="space-y-4 text-sm text-omni-gray-600">
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Amount</label>
        <input
          type="number"
          min="0"
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          placeholder="0"
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Purpose</label>
        <input
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={purpose}
          onChange={(e) => onPurposeChange(e.target.value)}
          placeholder="e.g. Site replenishment"
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-omni-gray-500">Requested Date</label>
          <input
            type="date"
            className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
            value={requestedDate}
            onChange={(e) => onRequestedDateChange(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Notes</label>
        <textarea
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          rows={3}
          placeholder="Add clarifications for finance"
        />
      </div>
    </div>
  </div>
)
