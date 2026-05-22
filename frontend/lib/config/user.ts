export type UserRole = 'staff' | 'manager' | 'finance' | 'director'

export const CURRENT_USER = {
  id: 'user-lena',
  name: 'Lena Staff',
  role: 'staff' as UserRole,
}

export const canViewMyRequests = (role: UserRole): boolean =>
  ['staff', 'manager', 'finance'].includes(role)

export const canViewAllRequests = (role: UserRole): boolean =>
  ['manager', 'finance', 'director'].includes(role)
