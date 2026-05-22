import React from 'react'
import { ItemRow } from './ItemRow'

interface ItemsSectionProps {
  items: {
    id: string
    description: string
    quantity: string
    unitPrice: string
    total: number
    attachmentName: string
  }[]
  onAdd: () => void
  onChange: (
    id: string,
    field: 'description' | 'quantity' | 'unitPrice' | 'attachment',
    value: string
  ) => void
  onRemove: (id: string) => void
}

export const ItemsSection: React.FC<ItemsSectionProps> = ({ items, onAdd, onChange, onRemove }) => (
  <div className="space-y-3">
    <p className="text-xs font-semibold uppercase tracking-wider text-omni-gray-500">Items</p>
    <div className="space-y-3">
      {items.map((item, index) => (
        <ItemRow
          key={item.id}
          id={item.id}
          description={item.description}
          quantity={item.quantity}
          unitPrice={item.unitPrice}
          total={item.total}
          attachmentName={item.attachmentName}
          onDescriptionChange={(value) => onChange(item.id, 'description', value)}
          onQuantityChange={(value) => onChange(item.id, 'quantity', value)}
          onUnitPriceChange={(value) => onChange(item.id, 'unitPrice', value)}
          onRemove={() => onRemove(item.id)}
          isRemovable={items.length > 1}
          onAttachmentChange={(value) => onChange(item.id, 'attachment', value)}
        />
      ))}
    </div>
    <button
      type="button"
      onClick={onAdd}
      className="inline-flex items-center gap-2 rounded-md border border-dashed border-omni-orange px-4 py-2 text-xs font-semibold text-omni-orange"
    >
      + Add Item
    </button>
  </div>
)
