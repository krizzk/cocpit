import React from 'react'
import { ContextSection } from './sections/ContextSection'
import { ItemsSection } from './sections/ItemsSection'
import { SummarySection } from './sections/SummarySection'

interface ReimburseFormProps {
  customerId: string
  activity: string
  location: string
  date: string
  category: string
  description: string
  items: {
    id: string
    description: string
    quantity: string
    unitPrice: string
    total: number
    attachmentName: string
  }[]
  onCustomerChange: (value: string) => void
  onActivityChange: (value: string) => void
  onLocationChange: (value: string) => void
  onDateChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onAddItem: () => void
  onItemChange: (
    id: string,
    field: 'description' | 'quantity' | 'unitPrice' | 'attachment',
    value: string
  ) => void
  onRemoveItem: (id: string) => void
  missingAttachment?: boolean
}

export const ReimburseForm: React.FC<ReimburseFormProps> = ({
  customerId,
  activity,
  location,
  date,
  category,
  description,
  items,
  onCustomerChange,
  onActivityChange,
  onLocationChange,
  onDateChange,
  onCategoryChange,
  onDescriptionChange,
  onAddItem,
  onItemChange,
  onRemoveItem,
  missingAttachment = false,
}) => {
  const total = items.reduce((sum, item) => sum + item.total, 0)
  return (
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
      <div className="space-y-3 text-sm text-omni-gray-600">
        <p className="text-xs font-semibold uppercase tracking-wider text-omni-gray-500">Details</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-omni-gray-500">Category</label>
            <input
              className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              placeholder="e.g. Travel"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-omni-gray-500">Description</label>
            <textarea
              className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              rows={2}
              placeholder="Add context or attach documents"
            />
          </div>
        </div>
      </div>
      <ItemsSection
        items={items}
        onAdd={onAddItem}
        onChange={onItemChange}
        onRemove={onRemoveItem}
      />
      {missingAttachment && (
        <p className="text-sm text-red-600">Each item requires a receipt attachment before submission.</p>
      )}
      <SummarySection total={total} />
    </div>
  )
}
