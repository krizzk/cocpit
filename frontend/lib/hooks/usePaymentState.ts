import { useCallback, useMemo } from 'react';
import { Payment, PaymentMethod } from '@/lib/types/payment';
import { useInvoiceStore } from '@/lib/store/invoice.store';
import { usePaymentStore } from '@/lib/store/payment.store';

export type PaymentFormValues = {
  amount: number;
  payment_date: string;
  method: PaymentMethod;
};

export function usePaymentState(invoiceId: string) {
  const invoice = useInvoiceStore((state) => state.getInvoiceById(invoiceId));
  const payments = usePaymentStore((state) => state.getPaymentsByInvoice(invoiceId));
  const addPayment = usePaymentStore((state) => state.addPayment);
  const recordInvoicePayment = useInvoiceStore((state) => state.recordPayment);

  const remaining = useMemo(() => {
    if (!invoice) return 0;
    const total = invoice.total_amount ?? invoice.total ?? invoice.amount ?? 0;
    const paid = invoice.paid_amount ?? 0;
    return Math.max(total - paid, 0);
  }, [invoice]);

  const sortedPayments = useMemo(() => {
    return [...payments].sort(
      (a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime()
    );
  }, [payments]);

  const submitPayment = useCallback(
    (values: PaymentFormValues) => {
      if (!invoice) return;

      const payment: Payment = {
        id: `pay-${Date.now()}`,
        invoice_id: invoice.id,
        customer_id: invoice.customer_id ?? invoice.client,
        amount: values.amount,
        payment_date: values.payment_date,
        method: values.method,
        created_at: new Date().toISOString(),
      };

      addPayment(payment);
      recordInvoicePayment(invoice.id, values.amount);
    },
    [addPayment, invoice, recordInvoicePayment]
  );

  return {
    invoice,
    payments: sortedPayments,
    remaining,
    submitPayment,
  };
}
