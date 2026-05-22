'use client'

import { useMemo, useState } from 'react'
import { SectionCard } from '@/components/ui/SectionCard'
import { DisbursementType } from '@/lib/types/disbursement'
import { CreateRequestPayload } from '@/lib/store/disbursement.store'
import { ReimburseForm } from '@/components/disbursement/ReimburseForm'
import { CashboundForm } from '@/components/disbursement/CashboundForm'

const REQUEST_TYPES: { value: DisbursementType; label: string; description: string }[] = [
  {
    value: 'reimburse',
    label: 'Reimburse',
    description: 'Expense reimbursement for travel or petty purchases.',
  },
  {
    value: 'cashbound',
    label: 'Cashbound',
    description: 'Pre-funded cashbound for operational teams.',
  },
]

interface ItemsState {
  id: string
  description: string
  quantity: string
  unitPrice: string
  total: number
  attachment: string
}

interface DisbursementFormProps {
  onSubmit: (payload: CreateRequestPayload) => void
  initialCustomer?: string
  initialActivity?: string
  initialLocation?: string
  initialDate?: string
}

export const DisbursementForm: React.FC<DisbursementFormProps> = ({
  onSubmit,
  initialCustomer = '',
  initialActivity = '',
  initialLocation = '',
  initialDate = new Date().toISOString().split('T')[0],
}) => {
  const [requestType, setRequestType] = useState<DisbursementType>('reimburse')
  const [title, setTitle] = useState('')
  const [purpose, setPurpose] = useState('')
  const [notes, setNotes] = useState('')
  const [amount, setAmount] = useState('')
  const [customerId, setCustomerId] = useState(initialCustomer)
  const [activity, setActivity] = useState(initialActivity)
  const [location, setLocation] = useState(initialLocation)
  const [date, setDate] = useState(initialDate)
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [requestedDate, setRequestedDate] = useState(initialDate)
  const [items, setItems] = useState<ItemsState[]>([
    { id: `item-${Date.now()}`, description: '', quantity: '', unitPrice: '', total: 0, attachment: '' },
  ])

  const parsedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        total: (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
      })),
    [items]
  )

  const total = parsedItems.reduce((sum, item) => sum + item.total, 0)
  const amountNumber = Number(amount)

  const missingAttachment =
    requestType === 'reimburse'
      ? parsedItems.some((item) => item.description && item.total > 0 && !item.attachment)
      : false
  const reimburseReady =
    requestType === 'reimburse'
      ? Boolean(
          customerId.trim() &&
            activity.trim() &&
            parsedItems.some((item) => item.description && item.total > 0) &&
            parsedItems.every((item) => item.attachment)
        )
      : true
  const cashboundReady = requestType === 'cashbound'
    ? Boolean(purpose.trim() && amountNumber > 0)
    : true

  const canSubmit =
    title.trim().length > 0 && reimburseReady && cashboundReady && !missingAttachment

  const handleItemChange = (
    id: string,
    field: keyof Omit<ItemsState, 'total'>,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const updated = { ...item, [field]: value }
        const quantity = field === 'quantity' ? Number(value) : Number(updated.quantity) || 0
        const unitPrice = field === 'unitPrice' ? Number(value) : Number(updated.unitPrice) || 0
        updated.total = quantity * unitPrice
        return updated
      })
    )
  }

  const addItem = () => setItems((prev) => [...prev, { id: `item-${Date.now()}`, description: '', quantity: '', unitPrice: '', total: 0, attachment: '' }])

  const removeItem = (id: string) => {
    if (items.length === 1) return
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return

    const payload: CreateRequestPayload = {
      title: title.trim(),
      type: requestType,
      amount: requestType === 'cashbound' ? amountNumber : total,
      assigned_to: 'Rina Manager',
      createdBy: { id: 'user-disbursement', name: 'Disbursement User', role: 'finance' },
      createdByName: 'Disbursement User',
      customer_id: customerId.trim() || undefined,
      activity: activity.trim() || undefined,
      location: location.trim() || undefined,
      requested_date: requestType === 'cashbound' ? requestedDate : date,
      purpose: requestType === 'cashbound' ? purpose.trim() : undefined,
      description: description.trim() || undefined,
      category: category.trim() || undefined,
      notes: notes.trim() || undefined,
      items:
        requestType === 'reimburse'
          ? parsedItems
              .filter((item) => item.description && item.total > 0 && item.attachment)
              .map((item) => ({
                id: item.id,
                description: item.description.trim(),
                quantity: Number(item.quantity) || 0,
                unitPrice: Number(item.unitPrice) || 0,
                amount: item.total,
                attachment: item.attachment,
              }))
          : undefined,
    }

    onSubmit(payload)
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <SectionCard title="Request Details">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            {REQUEST_TYPES.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setRequestType(option.value)}
                className={`flex-1 rounded-2xl border p-4 text-left transition ${
                  requestType === option.value
                    ? 'border-omni-orange bg-omni-orange/10'
                    : 'border-omni-gray-200 bg-white hover:border-omni-orange/70'
                }`}
              >
                <p className="text-sm font-semibold text-omni-navy">{option.label}</p>
                <p className="text-xs text-omni-gray-500">{option.description}</p>
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-omni-gray-500">Title</label>
              <input
                className="w-full rounded-md border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project name or description"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-omni-gray-500">Requested Date</label>
              <input
                type="date"
                className="w-full rounded-md border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
                value={requestedDate}
                onChange={(e) => setRequestedDate(e.target.value)}
              />
            </div>
          </div>
          {requestType === 'cashbound' && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-omni-gray-500">Amount</label>
                <input
                  type="number"
                  min="0"
                  className="w-full rounded-md border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-omni-gray-500">Purpose</label>
                <input
                  className="w-full rounded-md border border-omni-gray-200 px-3 py-2 text-sm focus:border-omni-orange focus:outline-none focus:ring-2 focus:ring-omni-orange"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g. Site replenishment"
                />
              </div>
            </div>
          )}
        </div>
        {requestType === 'reimburse' ? (
          <ReimburseForm
            customerId={customerId}
            activity={activity}
            location={location}
            date={date}
            category={category}
            description={description}
            items={parsedItems.map((item) => ({
              ...item,
              attachmentName: item.attachment,
            }))}
            onCustomerChange={setCustomerId}
            onActivityChange={setActivity}
            onLocationChange={setLocation}
            onDateChange={setDate}
            onCategoryChange={setCategory}
            onDescriptionChange={setDescription}
            onAddItem={addItem}
            onItemChange={handleItemChange}
            onRemoveItem={removeItem}
            missingAttachment={missingAttachment}
          />
        ) : (
          <CashboundForm
            customerId={customerId}
            activity={activity}
            location={location}
            date={date}
            purpose={purpose}
            requestedDate={requestedDate}
            notes={notes}
            amount={amount}
            onCustomerChange={setCustomerId}
            onActivityChange={setActivity}
            onLocationChange={setLocation}
            onDateChange={setDate}
            onPurposeChange={setPurpose}
            onRequestedDateChange={setRequestedDate}
            onNotesChange={setNotes}
            onAmountChange={setAmount}
          />
        )}
        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={!canSubmit}
            className={`rounded-md px-5 py-2 text-sm font-semibold text-white ${
              canSubmit ? 'bg-omni-orange hover:bg-omni-orange-dark' : 'bg-omni-gray-200 text-omni-gray-400 cursor-not-allowed'
            }`}
          >
            Save as Draft
          </button>
        </div>
      </SectionCard>
    </form>
  )
}
