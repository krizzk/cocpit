import React from 'react'

interface ItemRowProps {
  id: string
  description: string
  quantity: string
  unitPrice: string
  total: number
  attachmentName: string
  onDescriptionChange: (value: string) => void
  onQuantityChange: (value: string) => void
  onUnitPriceChange: (value: string) => void
  onAttachmentChange: (value: string) => void
  onRemove: () => void
  isRemovable?: boolean
}

export const ItemRow: React.FC<ItemRowProps> = ({
  description,
  quantity,
  unitPrice,
  total,
  attachmentName,
  onDescriptionChange,
  onQuantityChange,
  onUnitPriceChange,
  onAttachmentChange,
  onRemove,
  isRemovable = true,
}) => (
  <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto] items-end">
    <div>
      <label className="text-xs font-semibold text-omni-gray-500">Description</label>
      <input
        className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
      />
    </div>
    <div>
      <label className="text-xs font-semibold text-omni-gray-500">Qty</label>
      <input
        type="number"
        min="0"
        className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
        value={quantity}
        onChange={(e) => onQuantityChange(e.target.value)}
      />
    </div>
    <div>
      <label className="text-xs font-semibold text-omni-gray-500">Unit Price</label>
      <input
        type="number"
        min="0"
        className="w-full rounded-2xl border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
        value={unitPrice}
        onChange={(e) => onUnitPriceChange(e.target.value)}
      />
    </div>
    <div>
      <p className="text-xs font-semibold text-omni-gray-500">Total</p>
      <p className="text-sm font-semibold text-omni-navy">{new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(total)}</p>
    </div>
    <div>
      <label className="text-xs font-semibold text-omni-gray-500">Attachment</label>
      <input
        type="file"
        className="w-full text-sm text-omni-gray-500"
        onChange={(e) => onAttachmentChange(e.target.files?.[0]?.name ?? '')}
        accept=".pdf,.jpg,.jpeg,.png"
      />
      {attachmentName && <p className="text-xs text-omni-gray-500">File: {attachmentName}</p>}
    </div>
    {isRemovable && (
      <button
        type="button"
        onClick={onRemove}
        className="text-xs font-semibold text-red-600 hover:underline"
      >
        Remove
      </button>
    )}
  </div>
)
