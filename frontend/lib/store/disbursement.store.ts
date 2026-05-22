import { create } from 'zustand'
import {
  DisbursementRequest,
  DisbursementStatus,
  RequestLog,
} from '@/lib/types/disbursement'
import { CURRENT_USER } from '@/lib/config/user'

type ActorInfo = {
  id: string
  name: string
  role: string
}

const addLogEntry = (
  request: DisbursementRequest,
  status: DisbursementStatus,
  action: string,
  actor: ActorInfo,
  note?: string
): DisbursementRequest => ({
  ...request,
  status,
  logs: [
    ...request.logs,
    {
      action,
      actor_id: actor.id,
      actor_role: actor.role,
      timestamp: new Date().toISOString(),
      note,
    },
  ],
})

const updateRequest = (
  state: DisbursementRequest[],
  id: string,
  updater: (request: DisbursementRequest) => DisbursementRequest
) => state.map((request) => (request.id === id ? updater(request) : request))

const initialRequests: DisbursementRequest[] = [
  {
    id: 'disb-001',
    title: 'Reimburse Travel to Surabaya',
    type: 'reimburse',
    amount: 2250000,
    status: 'draft',
    createdBy: 'user-lena',
    createdByName: 'Lena Staff',
    assigned_to: 'Rina Manager',
    created_at: '2026-03-25T08:30:00.000Z',
    logs: [
      {
        action: 'Draft created',
        actor_id: 'user-lena',
        actor_role: 'staff',
        timestamp: '2026-03-25T08:30:00.000Z',
      },
    ],
    customer_id: 'cust-001',
    activity: 'Sales visit',
    category: 'Travel',
    description: 'Flight and car rental for client visit',
    items: [
      { id: 'item-001', description: 'Flight', quantity: 1, unitPrice: 1500000, amount: 1500000, attachment: 'flight.pdf' },
      { id: 'item-002', description: 'Ground transport', quantity: 1, unitPrice: 500000, amount: 500000, attachment: 'transport.pdf' },
      { id: 'item-003', description: 'Meals', quantity: 1, unitPrice: 250000, amount: 250000, attachment: 'meals.pdf' },
    ],
  },
  {
    id: 'disb-002',
    title: 'Cashbound for Site Ops',
    type: 'cashbound',
    amount: 18000000,
    status: 'pending',
    createdBy: 'user-lena',
    createdByName: 'Lena Staff',
    assigned_to: 'Rina Manager',
    created_at: '2026-03-27T10:15:00.000Z',
    logs: [
      {
        action: 'Draft created',
        actor_id: 'user-lena',
        actor_role: 'staff',
        timestamp: '2026-03-27T10:15:00.000Z',
      },
      {
        action: 'Submitted',
        actor_id: 'user-lena',
        actor_role: 'staff',
        timestamp: '2026-03-27T11:05:00.000Z',
        note: 'Need funds for coastal site crew',
      },
    ],
    purpose: 'Site replenishment',
    requested_date: '2026-04-02',
    notes: 'Crew will withdraw cash on-site',
  },
  {
    id: 'disb-003',
    title: 'Reimburse Office Supplies',
    type: 'reimburse',
    amount: 920000,
    status: 'approved',
    createdBy: 'user-hadi',
    createdByName: 'Hadi Procurement',
    assigned_to: 'Rina Manager',
    created_at: '2026-03-22T09:00:00.000Z',
    logs: [
      {
        action: 'Draft created',
        actor_id: 'user-hadi',
        actor_role: 'staff',
        timestamp: '2026-03-22T09:00:00.000Z',
      },
      {
        action: 'Submitted',
        actor_id: 'user-hadi',
        actor_role: 'staff',
        timestamp: '2026-03-22T10:00:00.000Z',
      },
      {
        action: 'Approved',
        actor_id: 'user-rina',
        actor_role: 'manager',
        timestamp: '2026-03-22T11:30:00.000Z',
      },
    ],
    customer_id: 'cust-002',
    activity: 'Office supplies',
    category: 'Supplies',
    description: 'Printer cartridges and paper',
    items: [
      { id: 'item-004', description: 'Cartridges', quantity: 1, unitPrice: 600000, amount: 600000, attachment: 'cartridge.pdf' },
      { id: 'item-005', description: 'Paper packs', quantity: 1, unitPrice: 320000, amount: 320000, attachment: 'paper.pdf' },
    ],
  },
  {
    id: 'disb-004',
    title: 'Cashbound for Weekly Site',
    type: 'cashbound',
    amount: 7600000,
    status: 'processing',
    createdBy: 'user-lena',
    createdByName: 'Lena Staff',
    assigned_to: 'Finance Ops',
    created_at: '2026-03-20T07:45:00.000Z',
    logs: [
      {
        action: 'Draft created',
        actor_id: 'user-lena',
        actor_role: 'staff',
        timestamp: '2026-03-20T07:45:00.000Z',
      },
      {
        action: 'Submitted',
        actor_id: 'user-lena',
        actor_role: 'staff',
        timestamp: '2026-03-20T08:30:00.000Z',
      },
      {
        action: 'Approved',
        actor_id: 'user-rina',
        actor_role: 'manager',
        timestamp: '2026-03-20T09:00:00.000Z',
      },
      {
        action: 'Paid',
        actor_id: 'user-finance',
        actor_role: 'finance',
        timestamp: '2026-03-20T10:15:00.000Z',
        note: 'Transferred to site petty cash',
      },
    ],
    purpose: 'Weekly site disbursement',
    requested_date: '2026-03-21',
    notes: 'Operations team will reconfirm next week',
  },
  {
    id: 'disb-005',
    title: 'Reimburse Client Entertainment',
    type: 'reimburse',
    amount: 3200000,
    status: 'completed',
    createdBy: 'user-intan',
    createdByName: 'Intan Finance',
    assigned_to: 'Finance Ops',
    created_at: '2026-03-15T15:20:00.000Z',
    logs: [
      {
        action: 'Draft created',
        actor_id: 'user-intan',
        actor_role: 'finance',
        timestamp: '2026-03-15T15:20:00.000Z',
      },
      {
        action: 'Submitted',
        actor_id: 'user-intan',
        actor_role: 'finance',
        timestamp: '2026-03-15T16:10:00.000Z',
      },
      {
        action: 'Approved',
        actor_id: 'user-rina',
        actor_role: 'manager',
        timestamp: '2026-03-15T17:00:00.000Z',
      },
      {
        action: 'Paid',
        actor_id: 'user-finance',
        actor_role: 'finance',
        timestamp: '2026-03-16T07:45:00.000Z',
      },
      {
        action: 'Payment completed',
        actor_id: 'user-finance',
        actor_role: 'finance',
        timestamp: '2026-03-16T09:00:00.000Z',
      },
    ],
    customer_id: 'cust-003',
    activity: 'Client dinner',
    category: 'Entertainment',
    description: 'Dinner with key clients in town',
    items: [
      { id: 'item-006', description: 'Dinner + drinks', quantity: 1, unitPrice: 3200000, amount: 3200000, attachment: 'dinner.pdf' },
    ],
  },
]

export type CreateRequestPayload = Omit<DisbursementRequest, 'id' | 'status' | 'created_at' | 'logs' | 'createdBy'> & {
  logs?: RequestLog[]
  createdBy?: ActorInfo
}

interface DisbursementStore {
  requests: DisbursementRequest[]
  submitRequest: (id: string, actor: ActorInfo) => void
  approveRequest: (id: string, actor: ActorInfo) => void
  startPayment: (id: string, actor: ActorInfo) => void
  completeRequest: (id: string, actor: ActorInfo) => void
  createRequest: (payload: CreateRequestPayload) => void
}

export const useDisbursementStore = create<DisbursementStore>((set) => ({
  requests: initialRequests,

  submitRequest: (id, actor) => {
    set((state) => ({
      requests: updateRequest(state.requests, id, (request) =>
        addLogEntry(request, 'pending', 'Submitted', actor, 'Request sent for approval')
      ),
    }))
  },

  createRequest: (payload) => {
    set((state) => {
      const timestamp = new Date().toISOString()
      const actor: ActorInfo = payload.createdBy ?? {
        id: CURRENT_USER.id,
        name: CURRENT_USER.name,
        role: CURRENT_USER.role,
      }

      const reimburseItems = payload.items ?? []
      const reimburseTotal = reimburseItems.reduce((sum, item) => sum + item.amount, 0)
      const requestAmount = payload.type === 'reimburse' ? reimburseTotal : payload.amount ?? 0

      const { createdBy, ...payloadWithoutActor } = payload
      const newRequest: DisbursementRequest = {
        id: `disb-${String(Date.now())}`,
        ...payloadWithoutActor,
        status: 'draft',
        created_at: timestamp,
        amount: requestAmount,
        items: reimburseItems,
        createdBy: actor.id,
        createdByName: actor.name,
        logs:
          payload.logs ??
          [
            {
              action: 'Draft created',
              actor_id: actor.id,
              actor_role: actor.role,
              timestamp,
            },
          ],
      }
      return {
        requests: [...state.requests, newRequest],
      }
    })
  },

  approveRequest: (id, actor) => {
    set((state) => ({
      requests: updateRequest(state.requests, id, (request) =>
        addLogEntry(request, 'approved', 'Approved', actor)
      ),
    }))
  },

  startPayment: (id, actor) => {
    set((state) => ({
      requests: updateRequest(state.requests, id, (request) =>
        addLogEntry(request, 'processing', 'Paid', actor)
      ),
    }))
  },

  completeRequest: (id, actor) => {
    set((state) => ({
      requests: updateRequest(state.requests, id, (request) =>
        addLogEntry(request, 'completed', 'Payment completed', actor)
      ),
    }))
  },
}))
