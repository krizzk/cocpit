import { useCallback, useMemo } from 'react';
import { useBillStore } from '@/lib/store/bill.store';
import { useAPPaymentStore } from '@/lib/store/ap.payment.store';
import { APPayment, APPaymentMethod } from '@/lib/types/ap.payment';

export type APPaymentFormValues = {
  amount: number;
  payment_date: string;
  method: APPaymentMethod;
};

export function useAPPaymentState(billId: string) {
  const bill = useBillStore((state) => state.getBillById(billId));
  const payments = useAPPaymentStore((state) => state.getPaymentsByBill(billId));
  const addPayment = useAPPaymentStore((state) => state.addPayment);
  const recordPayment = useBillStore((state) => state.recordPayment);

  const remaining = useMemo(() => {
    if (!bill) return 0;
    return Math.max(bill.total_amount - bill.paid_amount, 0);
  }, [bill]);

  const sortedPayments = useMemo(() => {
    return [...payments].sort(
      (a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime()
    );
  }, [payments]);

  const submitPayment = useCallback(
    (values: APPaymentFormValues) => {
      if (!bill) return;
      const payment: APPayment = {
        id: `appay-${Date.now()}`,
        bill_id: bill.id,
        vendor_id: bill.vendor_id,
        amount: values.amount,
        payment_date: values.payment_date,
        method: values.method,
        created_at: new Date().toISOString(),
      };
      addPayment(payment);
      recordPayment(bill.id, values.amount);
    },
    [addPayment, bill, recordPayment]
  );

  return {
    bill,
    payments: sortedPayments,
    remaining,
    submitPayment,
  };
}
