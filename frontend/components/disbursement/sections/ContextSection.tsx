import React from 'react'

interface ContextSectionProps {
  customerId: string
  activity: string
  location: string
  date: string
  onCustomerChange: (value: string) => void
  onActivityChange: (value: string) => void
  onLocationChange: (value: string) => void
  onDateChange: (value: string) => void
}

export const ContextSection: React.FC<ContextSectionProps> = ({
  customerId,
  activity,
  location,
  date,
  onCustomerChange,
  onActivityChange,
  onLocationChange,
  onDateChange,
}) => (
  <div className="space-y-3 text-sm text-omni-gray-600">
    <p className="text-xs font-semibold uppercase tracking-wider text-omni-gray-500">Context</p>
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Customer ID</label>
        <input
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={customerId}
          onChange={(e) => onCustomerChange(e.target.value)}
          placeholder="e.g. CUST-001"
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Activity</label>
        <input
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={activity}
          onChange={(e) => onActivityChange(e.target.value)}
          placeholder="Describe the activity"
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Location</label>
        <input
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          placeholder="e.g. Jakarta HQ"
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-omni-gray-500">Date</label>
        <input
          type="date"
          className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
        />
      </div>
    </div>
  </div>
)
